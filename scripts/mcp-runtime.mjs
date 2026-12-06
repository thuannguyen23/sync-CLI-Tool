import { accessSync, constants, existsSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, dirname, isAbsolute, join } from 'node:path';
import { parseEnv } from 'node:util';

const SYSTEM_BIN_DIRS = new Set(['/usr/local/bin', '/usr/bin', '/bin']);

function isExecutableFile(filePath) {
  try {
    if (!statSync(filePath).isFile()) return false;
    accessSync(filePath, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/** Resolve a command name against a PATH string; preserve already-absolute paths. */
export function resolveBinary(cmd, pathValue = process.env.PATH) {
  if (typeof cmd !== 'string' || !cmd) return null;
  if (isAbsolute(cmd)) return isExecutableFile(cmd) ? cmd : null;
  for (const dir of String(pathValue ?? '').split(delimiter).filter(Boolean)) {
    const candidate = join(dir, cmd);
    if (isExecutableFile(candidate)) return candidate;
  }
  return null;
}

/** Build an MCP runtime PATH that preserves command, requires, Node, and ~/.local/bin dirs. */
export function buildMcpPath(resolvedCmd, requires = [], home = homedir(), currentPath = process.env.PATH) {
  const userDirs = [];
  const sysDirs = [];
  const add = (dir) => {
    if (!dir) return;
    const target = SYSTEM_BIN_DIRS.has(dir) ? sysDirs : userDirs;
    if (!target.includes(dir)) target.push(dir);
  };

  if (typeof resolvedCmd === 'string' && resolvedCmd.includes('/')) {
    add(dirname(resolvedCmd));
  }
  for (const req of requires ?? []) {
    const bin = resolveBinary(req, currentPath);
    if (bin) add(dirname(bin));
  }
  add(dirname(process.execPath));
  if (home) add(join(home, '.local', 'bin'));
  for (const dir of SYSTEM_BIN_DIRS) add(dir);

  return [...userDirs, ...sysDirs].join(delimiter);
}

/** Merge server env with a resolved PATH, preserving any explicit PATH entries first. */
export function mergeMcpEnv(baseEnv = {}, resolvedCmd, requires = [], home = homedir(), currentPath = process.env.PATH) {
  const computed = buildMcpPath(resolvedCmd, requires, home, currentPath);
  const env = { ...baseEnv };
  const merged = [env.PATH, computed]
    .filter(Boolean)
    .flatMap((value) => String(value).split(delimiter).filter(Boolean));
  env.PATH = [...new Set(merged)].join(delimiter);
  return env;
}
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
