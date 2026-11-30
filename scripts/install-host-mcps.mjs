#!/usr/bin/env node
import { existsSync,readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,copyFileSync,renameSync,chmodSync,symlinkSync,readdirSync } from 'node:fs';
import { homedir,platform,arch } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash,randomUUID } from 'node:crypto';
import { assertNodeVersion } from './node-version.mjs';

export const hostInstallPlan=(installed,update)=>['github'].filter(name=>update||!installed(name));
export function verifyChecksum(bytes,expected) {
  if(!/^[a-f\d]{64}$/i.test(expected??'')||createHash('sha256').update(bytes).digest('hex')!==expected.toLowerCase())throw new Error('Release checksum mismatch');
}
function run(binary,args,options={}) { return execFileSync(binary,args,{stdio:'pipe',timeout:300000,...options}); }
const has=binary=>{try{run('which',[binary]);return true;}catch{return false;}};
async function download(url) {
  const response=await fetch(url,{signal:AbortSignal.timeout(30000),headers:{'User-Agent':'sync-cli-tool'}});
  if(!response.ok)throw new Error(`Download failed (${response.status})`);
  return Buffer.from(await response.arrayBuffer());
}
export async function installGithub(temp,root,fetchBytes=download) {
  const os={linux:'Linux',darwin:'Darwin'}[platform()],cpu={x64:'x86_64',arm64:'arm64'}[arch()];
  if(!os||!cpu)throw new Error('GitHub MCP installer supports Linux/macOS x64/arm64');
  const release=JSON.parse((await fetchBytes('https://api.github.com/repos/github/github-mcp-server/releases/latest')).toString());
  const name=`github-mcp-server_${os}_${cpu}.tar.gz`,asset=release.assets.find(a=>a.name===name),checksums=release.assets.find(a=>/checksums.*\.txt$/.test(a.name));
  if(!asset||!checksums)throw new Error('GitHub MCP release assets unavailable');
  const bytes=await fetchBytes(asset.browser_download_url),list=(await fetchBytes(checksums.browser_download_url)).toString();
  const entry=list.split('\n').find(l=>l.trim().endsWith(name));verifyChecksum(bytes,entry?.trim().split(/\s+/)[0]);
  const archive=join(temp,'github.tar.gz');writeFileSync(archive,bytes);run('tar',['-xzf',archive,'-C',temp,'github-mcp-server']);
  const bin=join(root,'.local/bin');mkdirSync(bin,{recursive:true});const staged=join(bin,`.github-mcp-server-${randomUUID()}`);copyFileSync(join(temp,'github-mcp-server'),staged);chmodSync(staged,0o755);renameSync(staged,join(bin,'github-mcp-server'));
  console.log(`Installed GitHub MCP ${release.tag_name} (SHA-256 verified)`);
}
export async function installRtk(temp,root,fetchBytes=download) {
  const target={linux:{x64:'x86_64-unknown-linux-musl',arm64:'aarch64-unknown-linux-musl'},darwin:{x64:'x86_64-apple-darwin',arm64:'aarch64-apple-darwin'}}[platform()]?.[arch()];
  if(!target)throw new Error('RTK installer supports Linux/macOS x64/arm64');
  const release=JSON.parse((await fetchBytes('https://api.github.com/repos/rtk-ai/rtk/releases/latest')).toString());
  const name=`rtk-${target}.tar.gz`,asset=release.assets.find(a=>a.name===name),checksums=release.assets.find(a=>a.name==='checksums.txt');
  if(!asset||!checksums)throw new Error('RTK release assets unavailable');
  const bytes=await fetchBytes(asset.browser_download_url),list=(await fetchBytes(checksums.browser_download_url)).toString();
  const entry=list.split('\n').find(l=>l.trim().endsWith(name));verifyChecksum(bytes,entry?.trim().split(/\s+/)[0]);
  const archive=join(temp,'rtk.tar.gz');writeFileSync(archive,bytes);run('tar',['-xzf',archive,'-C',temp,'rtk']);
  const version=run(join(temp,'rtk'),['--version']).toString().trim();
  if(version!==`rtk ${release.tag_name.replace(/^v/,'')}`)throw new Error('RTK downloaded binary version mismatch');
  const bin=join(root,'.local/bin');mkdirSync(bin,{recursive:true});const dest=join(bin,'rtk');
  const staged=join(bin,`.rtk-${randomUUID()}`);copyFileSync(join(temp,'rtk'),staged);chmodSync(staged,0o755);
  if(existsSync(dest))copyFileSync(dest,dest+'.backup-'+randomUUID());
  renameSync(staged,dest);console.log(`Installed RTK ${release.tag_name} (SHA-256 verified)`);
}
export async function installCodegraph(temp,root,fetchBytes=download) {
  const target={linux:{x64:'linux-x64',arm64:'linux-arm64'},darwin:{x64:'darwin-x64',arm64:'darwin-arm64'}}[platform()]?.[arch()];
  if(!target)throw new Error('CodeGraph installer supports Linux/macOS x64/arm64');
  const release=JSON.parse((await fetchBytes('https://api.github.com/repos/colbymchenry/codegraph/releases/latest')).toString());
  const name=`codegraph-${target}.tar.gz`,asset=release.assets.find(a=>a.name===name),checksums=release.assets.find(a=>a.name==='SHA256SUMS');
  if(!asset||!checksums)throw new Error('CodeGraph release assets unavailable');
  const bytes=await fetchBytes(asset.browser_download_url),list=(await fetchBytes(checksums.browser_download_url)).toString();
  const entry=list.split('\n').find(l=>l.trim().endsWith(name));verifyChecksum(bytes,entry?.trim().split(/\s+/)[0]);
  const stagedDir=mkdtempSync(join(temp,'cg-extract-')),archive=join(temp,'codegraph.tar.gz');writeFileSync(archive,bytes);
  run('tar',['-xzf',archive,'-C',stagedDir,'--strip-components=1']);
  const expectedVer=release.tag_name.replace(/^v/,''),binRel=join(stagedDir,'bin','codegraph');
  const actualVer=run(binRel,['--version']).toString().match(/\d+\.\d+\.\d+/)?.[0];
  if(actualVer!==expectedVer)throw new Error('CodeGraph downloaded binary version mismatch');
  const versionsDir=join(root,'.codegraph','versions'),destDir=join(versionsDir,release.tag_name);
  mkdirSync(versionsDir,{recursive:true});
  const tmpDest=join(versionsDir,`.${release.tag_name}-${randomUUID()}`),oldDest=existsSync(destDir)?join(versionsDir,`.old-${randomUUID()}`):null;
  renameSync(stagedDir,tmpDest);
  try{
    if(oldDest)renameSync(destDir,oldDest);
    renameSync(tmpDest,destDir);
    if(oldDest)rmSync(oldDest,{recursive:true,force:true});
  }catch(error){
    if(oldDest&&existsSync(oldDest)&&!existsSync(destDir))renameSync(oldDest,destDir);
    rmSync(tmpDest,{recursive:true,force:true});
    throw error;
  }
  const binDir=join(root,'.local','bin');mkdirSync(binDir,{recursive:true});
  const tmpCur=join(root,'.codegraph',`.current-${randomUUID()}`);symlinkSync(destDir,tmpCur,'dir');renameSync(tmpCur,join(root,'.codegraph','current'));
  const tmpBin=join(binDir,`.codegraph-${randomUUID()}`);symlinkSync(join(destDir,'bin','codegraph'),tmpBin);renameSync(tmpBin,join(binDir,'codegraph'));
  for(const entryName of readdirSync(versionsDir)){
    if(!entryName.startsWith('.')&&entryName!==release.tag_name)rmSync(join(versionsDir,entryName),{recursive:true,force:true});
  }
  console.log(`Installed CodeGraph ${release.tag_name} (SHA-256 verified)`);
}

export async function installHostMcps({update=false,dryRun=false,root=homedir(),rtkOnly=false,codegraphOnly=false}={}) {
  assertNodeVersion();
  const installed=name=>name==='github'&&(existsSync(join(root,'.local/bin/github-mcp-server'))||has('github-mcp-server'));
  const plan=rtkOnly?['rtk']:codegraphOnly?['codegraph']:hostInstallPlan(installed,update);
  if(dryRun){console.log(JSON.stringify({install:plan,update}));return;}
  if(plan.includes('github')&&!has('gh'))throw new Error('GitHub authentication needs gh. Ubuntu: sudo apt install gh; then gh auth login');
  const parent=join(root,'.local/share/sync-cli-tool');mkdirSync(parent,{recursive:true});const temp=mkdtempSync(join(parent,'.install-'));
  try{for(const name of plan){
    if(name==='rtk')await installRtk(temp,root);
    else if(name==='codegraph')await installCodegraph(temp,root);
    else if(name==='github')await installGithub(temp,root);
  }}finally{rmSync(temp,{recursive:true,force:true});}
  if(!plan.length)console.log('Host MCP components already installed; use --update to upgrade them');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  if(args.some(a=>!['--update','--dry-run','--rtk-only','--codegraph-only'].includes(a)))throw new Error('Use --update, --dry-run, --rtk-only or --codegraph-only');
  installHostMcps({update:args.includes('--update'),dryRun:args.includes('--dry-run'),rtkOnly:args.includes('--rtk-only'),codegraphOnly:args.includes('--codegraph-only')}).catch(()=>{console.error('Host MCP installation failed; check Node, gh, network and prerequisites.');process.exitCode=1;});
}
