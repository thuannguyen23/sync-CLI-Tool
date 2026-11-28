import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parseEnv } from 'node:util';
export function loadSecrets(file) {
  if (!existsSync(file)) return {};
  return Object.fromEntries(Object.entries(parseEnv(readFileSync(file, 'utf8')))
    .map(([key, value]) => [key, value.startsWith('~/') ? join(homedir(), value.slice(2)) : value]));
}

export function enabledMcpServers(secrets) {
  return new Set((secrets.MCP_ENABLED_SERVERS ?? '').split(',').map(name => name.trim()).filter(Boolean));
}

export function isMcpSelected(name, server, enabled) {
  return enabled.has(name) && server?.disabled !== true && !name.startsWith('_') && !name.startsWith('//');
}

export function prepareServer(server,secrets={},environment=process.env) {
  const get=key=>secrets[key]??environment[key];
  const hasValue = value => !['', '""', "''"].includes(String(value ?? '').trim());
  const absent=(server.requiredSecrets??[]).filter(key=>!hasValue(get(key)));
  if(absent.length)return {status:'SKIPPED',detail:`Missing optional credentials: ${absent.join(', ')}`};
  const missing=new Set();
  const walk=value=>{
    if(typeof value==='string')return value.replace(/\$\{([^}]+)\}/g,(_,key)=>{const found=get(key);if(!hasValue(found))missing.add(key);return found===undefined?'':String(found);});
    if(Array.isArray(value))return value.map(walk);
    if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,walk(v)]));
    return value;
  };
  const config=walk(server);
  return missing.size?{status:'UNCONFIGURED',detail:`Missing inputs: ${[...missing].join(', ')}`}:{status:'READY',config};
}
// Provider errors and stderr can contain credentials; never print them.
export const publicError=error=>/timeout|abort/i.test(error?.message??'')?'MCP timeout':'MCP request failed; check server configuration and authentication';
