#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { codexHome, openCodeConfigPath, readConfig } from './config-utils.mjs';
import { enabledMcpServers,isMcpSelected,loadSecrets,prepareServer,publicError } from './mcp-runtime.mjs';
const args=process.argv.slice(2),json=args.includes('--json'),mysql=args.includes('--mysql');
const opencode=args.includes('--opencode');
const HOSTS=['agy','agy-cli','agy-ide','agy-app','opencode','codex'];
let timeout=opencode?60000:8000,selected,model,host;
for(let i=0;i<args.length;i++) {
  if(args[i]==='--timeout-ms')timeout=Number(args[++i]);
  else if(args[i]==='--server')selected=args[++i];
  else if(args[i]==='--host'){host=args[++i];if(!HOSTS.includes(host))throw new Error(`Unknown host: ${host}`);}
  else if(args[i]==='--model'){model=args[++i];if(!model||!/^[^\s/]+\/\S+$/.test(model))throw new Error('model must be provider/model');}
  else if(!['--json','--mysql','--opencode'].includes(args[i]))throw new Error(`Unknown health option: ${args[i]}`);
}
if(!Number.isInteger(timeout)||timeout<50||timeout>60000)throw new Error('timeout-ms must be between 50 and 60000');
if(opencode&&(selected||mysql||host)||model&&!opencode)throw new Error('Use --opencode separately from MCP checks; --model requires --opencode');

// This check is opt-in: it calls the selected model and creates an archived
// session. A private server allows timeout/retry cleanup without interrupting
// any of the user's other OpenCode sessions. No raw model output is printed.
function checkOpenCode() {
  const marker='SYNC_CLI_OPENCODE_RUNTIME_OK',command=`printf ${marker}`;
  const prompt=`Read-only runtime check. Do not edit files or change configuration. Run exactly this shell command: ${command}. Then reply with exactly ${marker}. Do not inspect repository files or call other services.`;
  const argv=['run','--standalone','--archived','--auto','--format','json','--title','sync-cli runtime check',...(model?['--model',model]:[]),prompt];
  return new Promise(resolve=>{
    const started=Date.now();let child,buffer='',bytes=0,tool=false,answer=false,sessionID,done=false,timer;
    const signal=s=>{try{if(process.platform!=='win32')process.kill(-child.pid,s);else child.kill(s);}catch{}};
    function finish(detail) {
      if(done)return;done=true;clearTimeout(timer);
      if(child?.pid){signal('SIGTERM');const kill=setTimeout(()=>signal('SIGKILL'),150);kill.unref();}
      resolve({name:'opencode-runtime',status:detail?'ERROR':'PASS',model:model||'(configured default)',sessionID,elapsedMs:Date.now()-started,
        detail:detail||'Model executed the shell marker and returned the expected answer'});
    }
    function event(line) {
      if(!line.trim())return;
      let e;try{e=JSON.parse(line);}catch{finish('Invalid OpenCode JSON output');return;}
      if(!e||typeof e!=='object'||Array.isArray(e)){finish('Invalid OpenCode event');return;}
      if(e.sessionID){if(sessionID&&sessionID!==e.sessionID){finish('Inconsistent OpenCode session');return;}sessionID=e.sessionID;}
      if(e.type==='retry'||e.type==='error'){finish('OpenCode provider or runtime request failed; check model and provider');return;}
      const p=e.part;
      if(p?.type==='tool'&&p.tool==='shell'){
        const s=p.state;
        if(s?.status==='error'){finish('OpenCode shell tool failed');return;}
        if(s?.status==='completed'&&s.input?.command===command&&typeof s.output==='string'&&s.output.trim()===marker&&
          (s.metadata?.metadata?.exit??s.metadata?.exit)===0)tool=true;
      }
      if(e.type==='text'&&p?.text?.trim()===marker)answer=true;
    }
    try{child=spawn('opencode',argv,{stdio:['ignore','pipe','pipe'],detached:process.platform!=='win32'});}
    catch{finish('Could not start OpenCode');return;}
    timer=setTimeout(()=>finish('OpenCode runtime check timed out'),timeout);
    child.on('error',()=>finish('Could not start OpenCode; check that the CLI is installed'));
    child.stderr.on('data',()=>{});
    child.stdout.on('data',chunk=>{
      if(done)return;bytes+=chunk.length;if(bytes>2*1024*1024){finish('OpenCode output exceeds limit');return;}
      buffer+=chunk;const lines=buffer.split('\n');buffer=lines.pop();for(const line of lines){if(done)break;event(line);}
    });
    child.on('close',code=>{
      if(done)return;if(buffer.trim())event(buffer);if(done)return;
      finish(code===0&&tool&&answer?null:'OpenCode did not complete both the shell marker and final answer');
    });
  });
}

function rpcResult(message) {
  if(message?.jsonrpc!=='2.0'||Object.hasOwn(message,'method')||!Object.hasOwn(message,'result')||Object.hasOwn(message,'error'))throw new Error('Invalid MCP JSON-RPC response');
  return message.result;
}

function stdioTransport(config, hostMode = false) {
  const [cmd,...args]=config.command;
  const baseEnv = hostMode ? { ...process.env, PATH: '/usr/local/bin:/usr/bin:/bin' } : process.env;
  const child=spawn(cmd,args,{env:{...baseEnv,...config.env},stdio:['pipe','pipe','pipe'],detached:process.platform!=='win32'});
  let buffer='',failure;const pending=new Map();
  function fail(error){failure=error;for(const p of pending.values()){clearTimeout(p.timer);p.reject(error);}pending.clear();}
  child.on('error',fail);child.on('exit',()=>fail(new Error('MCP exited')));child.stdin.on('error',fail);child.stderr.on('data',()=>{});
  child.stdout.on('data',chunk=>{
    buffer+=chunk;if(buffer.length>2*1024*1024){fail(new Error('MCP exceeds limit'));return;}
    const lines=buffer.split('\n');buffer=lines.pop();
    for(const line of lines){if(!line.trim())continue;try{const m=JSON.parse(line),p=pending.get(m.id);if(!p)continue;const result=rpcResult(m);pending.delete(m.id);clearTimeout(p.timer);p.resolve(result);}catch{fail(new Error('Invalid MCP JSON'));}}
  });
  return {
    async send(m){if(failure)throw failure;if(m.id===undefined){child.stdin.write(JSON.stringify(m)+'\n');return;}return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(m.id);reject(new Error('MCP timeout'));},timeout);pending.set(m.id,{resolve,reject,timer});child.stdin.write(JSON.stringify(m)+'\n');});},
    async close(){child.stdin.end();const signal=s=>{try{if(process.platform!=='win32')process.kill(-child.pid,s);else child.kill(s);}catch{}};signal('SIGTERM');await new Promise(r=>setTimeout(r,60));signal('SIGKILL');fail(new Error('MCP closed'));}
  };
}
function httpTransport(config) {
  let session,version;
  return {
    async send(m){
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
      try{
        const response=await fetch(config.url,{method:'POST',redirect:'error',signal:controller.signal,headers:{...config.headers,'Content-Type':'application/json',Accept:'application/json, text/event-stream',...(session?{'Mcp-Session-Id':session}:{}),...(version?{'MCP-Protocol-Version':version}:{})},body:JSON.stringify(m)});
        if(!response.ok)throw new Error(`HTTP ${response.status}`);session=response.headers.get('mcp-session-id')??session;
        if(m.id===undefined){await response.body?.cancel();return;}
        let result;
        if(response.headers.get('content-type')?.includes('text/event-stream')){
          const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='';
          try{outer:while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});buffer=buffer.replace(/\r\n/g,'\n');if(buffer.length>2*1024*1024)throw new Error('MCP exceeds limit');const events=buffer.split('\n\n');buffer=events.pop();for(const event of events){const data=event.split('\n').filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trimStart()).join('\n');if(!data)continue;const msg=JSON.parse(data);if(msg.id===m.id){result=msg;break outer;}}}}finally{await reader.cancel();}
        }else{const body=await response.text();if(body.length>2*1024*1024)throw new Error('MCP exceeds limit');result=JSON.parse(body);}
        if(!result||result.id!==m.id)throw new Error('Invalid HTTP MCP response');const data=rpcResult(result);if(m.method==='initialize')version=data?.protocolVersion;return data;
      }finally{clearTimeout(timer);}
    },
    async close(){
      if(!session)return;
      try{
        const response=await fetch(config.url,{method:'DELETE',redirect:'error',signal:AbortSignal.timeout(Math.min(timeout,1000)),headers:{...config.headers,'Mcp-Session-Id':session,...(version?{'MCP-Protocol-Version':version}:{})}});
        await response.body?.cancel();
      }catch{/* Session termination is best-effort; some servers do not implement DELETE. */}
    }
  };
}
function parseCodexServers(file) {
  if(!existsSync(file))return {};
  const entries={};let current=null,inEnv=false;
  for(const raw of readFileSync(file,'utf8').split('\n')){
    const line=raw.trim();if(!line||line.startsWith('#'))continue;
    const h=line.match(/^\[mcp_servers\.(?:"([^"]+)"|([^\].\s]+))(\.env)?\]$/);
    if(h){current=h[1]??h[2];inEnv=Boolean(h[3]);entries[current]||={env:{}};continue;}
    if(line.startsWith('[')){current=null;inEnv=false;continue;}
    if(!current)continue;
    const eq=line.indexOf('=');if(eq<0)continue;
    const key=line.slice(0,eq).trim(),rawVal=line.slice(eq+1).trim();
    let val;try{val=JSON.parse(rawVal);}catch{continue;}
    if(inEnv)entries[current].env[key]=String(val);
    else if(key==='command')entries[current].command=val;
    else if(key==='args'&&Array.isArray(val))entries[current].args=val;
    else if(key==='url')entries[current].url=val;
  }
  return entries;
}
function loadHostEntry(targetHost,name) {
  const home=homedir();
  const agyMap={agy:'config','agy-cli':'antigravity-cli','agy-ide':'antigravity-ide','agy-app':'antigravity'};
  if(agyMap[targetHost]){
    const file=join(home,'.gemini',agyMap[targetHost],'mcp_config.json');
    if(!existsSync(file))return null;
    const entry=readConfig(file).mcpServers?.[name];
    if(!entry)return null;
    if(entry.url||entry.serverUrl)return {url:entry.url??entry.serverUrl,headers:entry.headers};
    return {command:[entry.command,...(entry.args||[])],env:entry.env||{}};
  }
  if(targetHost==='opencode'){
    const file=openCodeConfigPath();if(!existsSync(file))return null;
    const cfg=readConfig(file),entry=(cfg.mcp?.servers??cfg.mcp)?.[name];
    if(!entry)return null;
    if(entry.url)return {url:entry.url,headers:entry.headers};
    return {command:entry.command,env:entry.environment||{}};
  }
  if(targetHost==='codex'){
    const entry=parseCodexServers(join(codexHome(),'config.toml'))[name];
    if(!entry)return null;
    if(entry.url)return {url:entry.url};
    return {command:[entry.command,...(entry.args||[])],env:entry.env||{}};
  }
  return null;
}
async function check(name,server,secrets){
  const ready=prepareServer(server,secrets);if(ready.status!=='READY')return {name,status:ready.status,detail:ready.detail};
  let config=ready.config;
  if(host){
    config=loadHostEntry(host,name);
    if(!config)return {name,status:'ERROR',detail:`Server not registered in ${host} configuration`};
  }
  if(config.transport==='sse')return {name,status:'UNVERIFIED',detail:'Legacy SSE transport requires a compatible client; not tested'};
  let transport;
  try{
    transport=config.url?httpTransport(config):stdioTransport(config,Boolean(host));let id=0;
    const call=(method,params)=>transport.send({jsonrpc:'2.0',id:++id,method,...(params?{params}:{})});
    const init=await call('initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'sync-cli-health',version:'1'}});
    if(!init?.serverInfo||!init?.capabilities?.tools||!['2024-11-05','2025-03-26','2025-06-18','2025-11-25'].includes(init.protocolVersion))throw new Error('Invalid MCP initialize');
    await transport.send({jsonrpc:'2.0',method:'notifications/initialized'});
    const tools=[],cursors=new Set();let cursor;
    do{const listed=await call('tools/list',cursor?{cursor}:undefined);if(!Array.isArray(listed?.tools)||listed.tools.some(t=>typeof t.name!=='string'))throw new Error('Invalid tools/list');tools.push(...listed.tools.map(t=>t.name));cursor=listed.nextCursor;if(cursor&&(cursors.has(cursor)||cursors.size>=100))throw new Error('Invalid tool pagination');if(cursor)cursors.add(cursor);}while(cursor);
    if(mysql&&name.startsWith('mysql')){if(!tools.includes('get_schema_info'))throw new Error('Missing schema tool');const result=await call('tools/call',{name:'get_schema_info',arguments:{}});if(!result||result.isError)throw new Error('MySQL tool failed');}
    return {name,status:'PASS',version:init.serverInfo.version,tools,mysqlCall:mysql&&name.startsWith('mysql')};
  }catch(error){return {name,status:'ERROR',detail:publicError(error)};}finally{await transport?.close();}
}
if(opencode){
  const result=await checkOpenCode();
  if(json)console.log(JSON.stringify({results:[result]}));
  else console.log(`[${result.status}] ${result.name}: ${result.detail}`);
  if(result.status!=='PASS')process.exitCode=1;
}else try{
  const root=join(homedir(),'.agents'),{servers}=JSON.parse(readFileSync(join(root,'mcp/servers.json'),'utf8'));
  if(selected&&!Object.hasOwn(servers,selected))throw new Error('Unknown server');
  const secrets=loadSecrets(join(root,'secrets.env')),results=[],entries=Object.entries(servers).filter(([name])=>!selected||name===selected);
  const enabled = enabledMcpServers(secrets);
  // Keep startup concurrency bounded: servers may be large Node/Python processes.
  for(let i=0;i<entries.length;i+=2) {
    results.push(...await Promise.all(entries.slice(i,i+2).map(([name, server]) =>
      isMcpSelected(name, server, enabled)
        ? check(name, server, secrets)
        : { name, status: 'SKIPPED', detail: 'Not enabled for MCP_ENABLED_SERVERS in secrets.env' })));
  }
  if(json)console.log(JSON.stringify({results}));else for(const r of results)console.log(`[${r.status}] ${r.name}: ${r.status==='PASS'?`${r.tools.length} tools; MCP initialize and tools/list passed${r.mysqlCall?'; schema call passed':''}`:r.detail}`);
  if(results.some(r=>!['PASS','SKIPPED'].includes(r.status)))process.exitCode=1;
}catch{console.error('Health check could not read configuration or select the requested server');process.exitCode=1;}
