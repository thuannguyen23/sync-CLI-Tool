#!/usr/bin/env node

import {
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  realpathSync,
  statSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, isAbsolute, join, resolve } from 'node:path';
import { enabledMcpServers, isMcpSelected, loadSecrets, prepareServer, resolveBinary } from './mcp-runtime.mjs';
import { openCodeConfigPath, readConfig } from './config-utils.mjs';
import { agentPaths } from './agent-paths.mjs';

const home = homedir();
const agentsDir = join(home, '.agents');
const codexDir = resolve(process.env.CODEX_HOME || join(home, '.codex'));
const results = [];

function report(status, subject, detail) {
  results.push({ status, subject, detail });
}

function readObject(path, subject) {
  if (!existsSync(path)) {
    report('UNVERIFIED', subject, `File not found: ${path}`);
    return null;
  }

  try {
    const value = JSON.parse(readFileSync(path, 'utf8'));
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('Expected an object');
    }
    return value;
  } catch {
    report('ERROR', subject, `Cannot read a valid JSON object: ${path}`);
    return null;
  }
}

function inspectMcp() {
  const path = join(agentsDir, 'mcp', 'servers.json');
  const config = readObject(path, 'MCP catalog');
  if (!config) return;

  const servers = config.servers;
  if (!servers || typeof servers !== 'object' || Array.isArray(servers)) {
    report('ERROR', 'MCP catalog', 'Expected a servers object');
    return;
  }

  const secrets = loadSecrets(join(agentsDir, 'secrets.env'));
  const enabled = enabledMcpServers(secrets);
  if ([...enabled].some(name => !Object.hasOwn(servers, name))) {
    report('ERROR', 'MCP catalog', 'MCP_ENABLED_SERVERS contains a name outside the catalog');
  }
  for (const [name, server] of Object.entries(servers)) {
    if (!isMcpSelected(name, server, enabled)) {
      report('SKIPPED', `MCP ${name}`, 'Not enabled for MCP_ENABLED_SERVERS in secrets.env');
      continue;
    }
    if (!server || typeof server !== 'object' || Array.isArray(server)) {
      report('ERROR', `MCP ${name}`, 'Server configuration must be an object');
      continue;
    }

    const prepared = prepareServer(server, secrets);
    if (prepared.status !== 'READY') {
      report(prepared.status, `MCP ${name}`, prepared.detail);
      continue;
    }

    if (typeof server.url === 'string' && server.url.trim()) {
      if (server.url.includes('${')) {
        report('UNVERIFIED', `MCP ${name}`, 'URL contains a placeholder; connection not tested');
        continue;
      }

      try {
        const url = new URL(server.url);
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid protocol');
        report('UNVERIFIED', `MCP ${name}`, 'HTTP URL is valid; connection not tested');
      } catch {
        report('ERROR', `MCP ${name}`, 'Invalid HTTP URL');
      }
      continue;
    }

    if (
      Array.isArray(server.command) &&
      server.command.length > 0 &&
      server.command.every(value => typeof value === 'string' && value.length > 0)
    ) {
      report('UNVERIFIED', `MCP ${name}`, 'Command is configured; server not started');
    } else {
      report('ERROR', `MCP ${name}`, 'Expected an HTTP URL or a non-empty command array');
    }
  }

  inspectHostMcps(servers, secrets, enabled);
}

function parseCodexTomlMcp(source) {
  const entries = {};
  let current = null;
  let inEnv = false;
  for (const rawLine of source.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const header = line.match(/^\[mcp_servers\.(?:"([^"]+)"|([^\].\s]+))(\.env)?\]$/);
    if (header) {
      current = header[1] ?? header[2];
      inEnv = Boolean(header[3]);
      entries[current] ||= {};
      continue;
    }
    if (line.startsWith('[')) {
      current = null;
      inEnv = false;
      continue;
    }
    if (!current) continue;
    const kv = line.match(/^(command|PATH)\s*=\s*"((?:\\.|[^"\\])*)"/);
    if (!kv) continue;
    try {
      const value = JSON.parse(`"${kv[2]}"`);
      if (!inEnv && kv[1] === 'command') entries[current].command = value;
      else if (inEnv && kv[1] === 'PATH') entries[current].PATH = value;
    } catch { /* ignore unparseable scalar */ }
  }
  return entries;
}

function inspectHostMcps(servers, secrets, enabled) {
  const isReadyStdio = (name) => {
    const server = servers[name];
    return Boolean(
      server &&
      isMcpSelected(name, server, enabled) &&
      Array.isArray(server.command) &&
      prepareServer(server, secrets).status === 'READY',
    );
  };

  const inspectEntries = (hostLabel, entries, getCommand, getPath) => {
    for (const [name, entry] of Object.entries(entries || {})) {
      if (!isReadyStdio(name)) continue;
      const cmd = getCommand(entry);
      const pathEnv = getPath(entry) ?? process.env.PATH;
      if (typeof cmd !== 'string' || !cmd.trim()) {
        report('ERROR', `${hostLabel} MCP ${name}`, 'Missing command in host configuration');
        continue;
      }
      if (!resolveBinary(cmd, pathEnv)) {
        report('ERROR', `${hostLabel} MCP ${name}`, `Command not found in configured PATH: ${cmd}`);
      }
      for (const req of servers[name].requires ?? []) {
        if (!resolveBinary(req, pathEnv)) {
          report('ERROR', `${hostLabel} MCP ${name}`, `Required binary '${req}' not found in configured PATH`);
        }
      }
    }
  };

  const agyTargets = [
    ['AGY Global', join(home, '.gemini', 'config', 'mcp_config.json')],
    ['AGY CLI', join(home, '.gemini', 'antigravity-cli', 'mcp_config.json')],
    ['AGY IDE', join(home, '.gemini', 'antigravity-ide', 'mcp_config.json')],
    ['AGY App', join(home, '.gemini', 'antigravity', 'mcp_config.json')],
    ['AGY IDE User', join(home, '.config', 'Antigravity IDE', 'User', 'mcp.json')],
  ];
  const presentAgy = agyTargets.filter(([, file]) => existsSync(file));
  if (presentAgy.length > 0 && !existsSync(agyTargets[0][1])) {
    report('ERROR', 'AGY Global MCP config', `Missing ${agyTargets[0][1]} (required by agy CLI/ACP) while other AGY MCP configs exist`);
  }
  for (const [label, file] of presentAgy) {
    const cfg = readObject(file, `${label} MCP config`);
    if (cfg) inspectEntries(label, cfg.mcpServers, (e) => e?.command, (e) => e?.env?.PATH);
  }

  try {
    const ocFile = openCodeConfigPath();
    if (existsSync(ocFile)) {
      const oc = readConfig(ocFile);
      inspectEntries('OpenCode', oc.mcp?.servers ?? oc.mcp, (e) => e?.command?.[0], (e) => e?.environment?.PATH);
    }
  } catch { /* reported by inspectOpenCode */ }

  const codexFile = join(codexDir, 'config.toml');
  if (existsSync(codexFile)) {
    const entries = parseCodexTomlMcp(readFileSync(codexFile, 'utf8'));
    inspectEntries('Codex', entries, (e) => e?.command, (e) => e?.PATH);
  }
}

function inspectRules() {
  const source = join(agentsDir, 'rules');
  if (!existsSync(source)) {
    report('UNVERIFIED', 'Shared instructions', 'Canonical rules directory not found');
    return;
  }
  const targets = agentPaths(home, codexDir).map(({ name, directory }) => [
    directory === codexDir ? 'Codex active' : name, directory,
  ]);
  for (const file of ['AGENTS.md']) {
    const canonical = join(source, file);
    if (!existsSync(canonical)) {
      report('ERROR', 'Shared instructions', `Missing canonical ${file}`);
      continue;
    }
    for (const [name, dir] of targets) {
      const subject = `Instructions ${name}/${file}`;
      if (!existsSync(dir)) { report('SKIPPED', subject, 'Client directory not present'); continue; }
      try {
        const matches = readFileSync(join(dir, file)).equals(readFileSync(canonical));
        report(matches ? 'OK' : 'ERROR', subject, matches
          ? 'Matches canonical content; model loading not tested'
          : 'Differs from canonical content');
      } catch (error) {
        report('ERROR', subject, error.code === 'ENOENT' ? 'Instruction file missing' : 'Cannot read instruction file');
      }
    }
  }
  if (existsSync(join(codexDir, 'AGENTS.override.md')) &&
      readFileSync(join(codexDir, 'AGENTS.override.md'), 'utf8').trim()) {
    report('UNVERIFIED', 'Codex instructions', 'AGENTS.override.md can replace the shared global policy');
  }
  for (const legacy of [
    join(home, '.gemini', 'GEMINI.md'),
    join(home, '.gemini', 'antigravity', 'GEMINI.md'),
  ]) {
    if (existsSync(legacy) && readFileSync(legacy, 'utf8').startsWith('# context-mode — MANDATORY routing rules')) {
      report('UNVERIFIED', 'AGY instructions', `Additional context-mode rule remains (${legacy}); check for conflicting routing`);
    }
  }
}

function inspectSkills() {
  const source = join(agentsDir, 'skills');
  if (!existsSync(source)) {
    report('UNVERIFIED', 'Skills', `Source directory not found: ${source}`);
    return;
  }

  let skills;
  try {
    skills = readdirSync(source, { withFileTypes: true })
      .filter(entry => entry.isDirectory() && existsSync(join(source, entry.name, 'SKILL.md')))
      .map(entry => entry.name);
  } catch {
    report('ERROR', 'Skills', `Cannot read source directory: ${source}`);
    return;
  }

  const contextModeV2Skills = new Set(['ctx-doctor', 'ctx-stats', 'ctx-upgrade']);
  const targets = agentPaths(home, codexDir).map(({ agent, name, directory }) => [agent, name, join(directory, 'skills')]);
  const visited = new Set();
  for (const [agent, name, target] of targets) {
    if (visited.has(target) || !existsSync(target)) continue;
    visited.add(target);

    for (const skill of skills) {
      if (agent === 'AGY' && contextModeV2Skills.has(skill)) continue;
      const destination = join(target, skill);
      const subject = `Skill ${name}/${skill}`;

      try {
        const stat = lstatSync(destination);
        if (!stat.isSymbolicLink()) {
          report('UNVERIFIED', subject, 'An unmanaged entry occupies this path');
        } else if (!existsSync(destination)) {
          report('ERROR', subject, 'Broken symlink');
        } else if (realpathSync(destination) !== realpathSync(join(source, skill))) {
          report('UNVERIFIED', subject, 'Symlink points to a different source');
        } else {
          report('OK', subject, 'Symlink points to the configured skill');
        }
      } catch (error) {
        if (error.code === 'ENOENT') {
          report('UNVERIFIED', subject, 'Skill is not linked in this directory');
        } else {
          report('ERROR', subject, 'Cannot inspect skill path');
        }
      }
    }
  }

  if (visited.size === 0) {
    report('UNVERIFIED', 'Skills', 'No supported skill target directory found');
  }
}

function commandsIn(value) {
  if (Array.isArray(value)) return value.flatMap(commandsIn);
  if (!value || typeof value !== 'object') return [];

  return Object.entries(value).flatMap(([key, child]) =>
    key === 'command' && typeof child === 'string' ? [child] : commandsIn(child),
  );
}

function inspectCodexRtk(hooks) {
  const subject = 'Codex RTK';
  let found = false;
  for (const [event, groups] of Object.entries(hooks || {})) {
    if (!Array.isArray(groups)) continue;
    for (const group of groups) {
      if (!Array.isArray(group?.hooks)) continue;
      for (const hook of group.hooks) {
        if (typeof hook?.command !== 'string') continue;
        const native = hook.command.match(/^(?:'([^']+)'|"([^"$`\\]+)"|([^\s'"$`\\;|&<>]+))\s+hook\s+codex$/);
        if (!native && !hook.command.includes('rtk_pre_tool_use.py')) continue;
        found = true;
        if (event !== 'PreToolUse') {
          report('ERROR', subject, 'RTK hook must use PreToolUse');
          continue;
        }
        if (hook.type !== undefined && hook.type !== 'command') {
          report('ERROR', subject, 'RTK hook must have command type');
          continue;
        }
        try {
          if (group.matcher !== undefined &&
              (typeof group.matcher !== 'string' || !new RegExp(group.matcher).test('Bash'))) {
            report('ERROR', subject, 'RTK matcher does not match Bash');
            continue;
          }
        } catch {
          report('ERROR', subject, 'RTK matcher is invalid');
          continue;
        }
        if (native) {
          const binary = native[1] ?? native[2] ?? native[3];
          if (!isAbsolute(binary)) report('UNVERIFIED', subject, 'Native RTK uses PATH; binary and execution not tested');
          else if (!existsSync(binary) || !statSync(binary).isFile()) report('ERROR', subject, 'Native RTK binary does not exist');
          else report('UNVERIFIED', subject, 'Native RTK event, matcher and binary checked; execution not tested');
          continue;
        }
        // Parse only a direct python3 invocation; never evaluate shell syntax.
        const match = hook.command.match(/^python3\s+(?:'([^']+)'|"([^"$`\\]+)"|([^\s'"$`\\;|&<>]+))\s*$/);
        const scriptPath = match && (match[1] ?? match[2] ?? match[3]);
        if (!scriptPath || !isAbsolute(scriptPath) || basename(scriptPath) !== 'rtk_pre_tool_use.py') {
          report('UNVERIFIED', subject, 'RTK command path cannot be checked statically; execution not tested');
          continue;
        }
        try {
          if (!statSync(scriptPath).isFile()) {
            report('ERROR', subject, 'RTK script is not a regular file');
            continue;
          }
        } catch (error) {
          report('ERROR', subject, error.code === 'ENOENT'
            ? 'RTK script does not exist' : 'Cannot inspect RTK script');
          continue;
        }
        report('UNVERIFIED', subject, 'RTK event, matcher and script file checked; execution not tested');
      }
    }
  }
  if (!found) report('UNVERIFIED', subject, 'Hook command not found');
}

function inspectHooks() {
  const targets = [
    ['Codex', join(codexDir, 'hooks.json'), 'rtk_pre_tool_use.py'],
  ];

  for (const [name, path, rtkIdentifier] of targets) {
    if (!existsSync(path)) continue;
    const config = readObject(path, `${name} hooks`);
    if (!config) continue;

    if (name === 'Codex') inspectCodexRtk(config.hooks);
    const commands = commandsIn(config.hooks);
    for (const [label, identifier] of [
      ['RTK', rtkIdentifier],
      ['context-mode', 'context-mode hook'],
    ]) {
      if (name === 'Codex' && label === 'RTK') continue;
      const found = commands.some(command => command.includes(identifier) ||
        (label === 'context-mode' && /context-mode.*[\/]hook\.mjs\b/.test(command)));
      report(
        'UNVERIFIED',
        `${name} ${label}`,
        found ? 'Hook command is configured; execution not tested' : 'Hook command not found',
      );
    }
  }

  const agyPlugin = join(home, '.gemini/config/plugins/context-mode');
  if (existsSync(join(agyPlugin, 'plugin.json'))) {
    const plugin = readObject(join(agyPlugin, 'plugin.json'), 'Antigravity context-mode manifest');
    const hooks = readObject(join(agyPlugin, 'hooks.json'), 'Antigravity context-mode hooks');
    const mcp = readObject(join(agyPlugin, 'mcp_config.json'), 'Antigravity context-mode MCP');
    if (plugin && hooks && mcp) {
      report('UNVERIFIED', 'Antigravity context-mode', 'Plugin manifest, hooks and MCP checked statically; execution not tested');
    }
  }
  report('UNVERIFIED', 'Antigravity hooks', 'Plugin configuration and actual hook execution require a separate runtime check');
}

function inspectOpenCode() {
  try {
    const file = openCodeConfigPath();
    if (!existsSync(file)) return;
    const config = readConfig(file);
    const plugins = [...(config.plugins || []), ...(config.plugin || [])];
    const duplicate = new Set(plugins.map(p => JSON.stringify(p))).size !== plugins.length;
    report(duplicate ? 'ERROR' : 'OK', 'OpenCode plugins', duplicate
      ? 'Duplicate plugin entries across plugin/plugins; normalize after context-mode setup'
      : 'No duplicate plugin entries');
    report('UNVERIFIED', 'OpenCode model', 'Execution not tested. Run npm run health -- --opencode (explicit model call)');
  } catch {
    report('ERROR', 'OpenCode config', 'Cannot read an unambiguous valid configuration');
  }
}

inspectMcp();
inspectRules();
inspectSkills();
inspectHooks();
inspectOpenCode();

for (const { status, subject, detail } of results) {
  console.log(`[${status}] ${subject}: ${detail}`);
}

if (results.some(result => result.status === 'ERROR')) {
  process.exitCode = 1;
}
