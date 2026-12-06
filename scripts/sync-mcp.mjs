#!/usr/bin/env node
/**
 * sync-mcp.mjs — Convert ~/.agents/mcp/servers.json to all supported tool formats.
 *
 * Formats:
 *   AGY CLI     → ~/.gemini/config/mcp_config.json   (JSON, mcpServers + $typeName + absolute paths)
 *   OpenCode    → ~/.config/opencode/opencode.json    (JSON, mcp key, merged — preserves other keys)
 *   Codex       → ~/.codex/config.toml                (TOML, via `codex mcp add`)
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, chmodSync } from "node:fs";
import { randomUUID } from 'node:crypto';
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { homedir } from "node:os";

import { backupFile, codexHome, openCodeConfigPath, readConfig } from './config-utils.mjs';
import { enabledMcpServers, isMcpSelected, loadSecrets, mergeMcpEnv, prepareServer, resolveBinary } from './mcp-runtime.mjs';

const HOME = homedir();
const AGENTS_DIR = join(HOME, ".agents");
const SECRETS_FILE = join(AGENTS_DIR, "secrets.env");
const SERVERS_FILE = join(AGENTS_DIR, "mcp/servers.json");

// ─── Colours ────────────────────────────────────────────────────────────────
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const RED = "\x1b[31m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";
const ok = (msg) => console.log(`${GREEN}✅ ${msg}${RESET}`);
const warn = (msg) => console.log(`${YELLOW}⚠️  ${msg}${RESET}`);
const err = (msg) => { process.exitCode = 1; console.error(`${RED}❌ ${msg}${RESET}`); };
const info = (msg) => console.log(`${DIM}   ${msg}${RESET}`);

// ─── Load secrets ────────────────────────────────────────────────────────────
const secrets = loadSecrets(SECRETS_FILE);
const enabled = enabledMcpServers(secrets);

function interpolate(value) {
  if (typeof value !== "string") return value;
  return value.replace(/\$\{([^}]+)\}/g, (_, key) => {
    if (secrets[key] !== undefined) return secrets[key];
    if (process.env[key] !== undefined) return process.env[key];
    warn(`Secret not found: ${key}`);
    return `\${${key}}`;
  });
}

// ─── Read master config ──────────────────────────────────────────────────────
if (!existsSync(SERVERS_FILE)) {
  err(`servers.json not found: ${SERVERS_FILE}`);
  process.exit(1);
}

let servers = {};
const skippedForSecrets = new Set();
try {
  const parsed = JSON.parse(readFileSync(SERVERS_FILE, "utf8"));
  if (
    !parsed ||
    typeof parsed !== "object" ||
    !parsed.servers ||
    typeof parsed.servers !== "object" ||
    Array.isArray(parsed.servers)
  ) {
    err(`servers.json is invalid: Must contain a top-level "servers" object.`);
    process.exit(1);
  }
  servers = parsed.servers;

  if ([...enabled].some(name => !Object.hasOwn(servers, name))) {
    throw new Error('MCP_ENABLED_SERVERS contains a name outside the catalog');
  }
  for (const [name, config] of Object.entries(servers)) {
    if (!isMcpSelected(name, config, enabled)) {
      delete servers[name];
      continue;
    }
    if (!config || typeof config !== 'object' || Array.isArray(config) ||
        !(typeof config.url === 'string' && config.url.trim()) &&
        !(Array.isArray(config.command) && config.command.length &&
          config.command.every(value => typeof value === 'string' && value.length > 0))) {
      err(
        `servers.json is invalid: Server '${name}' must have either a 'url' string or a 'command' array.`,
      );
      process.exit(1);
    }
    if (config.requiredSecrets !== undefined &&
        (!Array.isArray(config.requiredSecrets) || config.requiredSecrets.some(key => typeof key !== 'string'))) {
      throw new Error('Invalid requiredSecrets');
    }
    const prepared = prepareServer(config, secrets);
    if (prepared.status !== 'READY') {
      warn(`MCP '${name}' skipped: ${prepared.detail}`);
      skippedForSecrets.add(name);
      delete servers[name];
    }
  }
} catch (e) {
  err(`Failed to parse servers.json: ${e.message}`);
  process.exit(1);
}

// ─── Resolve binary absolute path ────────────────────────────────────────────
function resolveBin(cmd) {
  return resolveBinary(cmd);
}

function interpolateEnv(serverEnv) {
  if (!serverEnv) return {};
  return Object.fromEntries(
    Object.entries(serverEnv).map(([k, v]) => [k, interpolate(v)]),
  );
}

function checkRequires(serverName, requires = []) {
  const missing = requires.filter((bin) => !resolveBin(bin));
  if (missing.length > 0) {
    warn(
      `MCP '${serverName}' requires: ${missing.join(", ")} — not found in PATH`,
    );
    info(
      `Config will still be written; install the binary to activate this MCP.`,
    );
  }
  return missing.length === 0;
}

// ─── 1. AGY CLI format ───────────────────────────────────────────────────────
// Requires: $typeName field, absolute command path, PATH env variable
function buildAgy() {
  const mcpServers = {};
  for (const [name, server] of Object.entries(servers)) {
    if (server.url) {
      mcpServers[name] = {
        serverUrl: interpolate(server.url),
        url: interpolate(server.url),
        ...(server.headers
          ? {
              headers: Object.fromEntries(
                Object.entries(server.headers).map(([k, v]) => [
                  k,
                  interpolate(v),
                ]),
              ),
            }
          : {}),
      };
      continue;
    }
    checkRequires(name, server.requires);
    const [cmd, ...args] = server.command.map(interpolate);
    const resolvedCmd = resolveBin(cmd) ?? cmd;
    const env = mergeMcpEnv(interpolateEnv(server.env), resolvedCmd, server.requires, HOME);

    mcpServers[name] = {
      $typeName: "exa.cascade_plugins_pb.CascadePluginCommandTemplate",
      command: resolvedCmd,
      args,
      ...(Object.keys(env).length > 0 ? { env } : {}),
    };
  }
  return { mcpServers };
}

// ─── Antigravity IDE user format ────────────────────────────────────────────────────────
// Simple JSON: command (string) + args (array) + env (object)
function buildAgyIdeUser() {
  const mcpServers = {};
  for (const [name, server] of Object.entries(servers)) {
    if (server.url) {
      mcpServers[name] = {
        url: interpolate(server.url),
        ...(server.headers
          ? {
              headers: Object.fromEntries(
                Object.entries(server.headers).map(([k, v]) => [
                  k,
                  interpolate(v),
                ]),
              ),
            }
          : {}),
      };
      continue;
    }
    const [cmd, ...args] = server.command.map(interpolate);
    const resolvedCmd = resolveBin(cmd) ?? cmd;
    const entryArgs =
      name === "codegraph" && !args.includes("${workspaceFolder}")
        ? [...args, "--path", "${workspaceFolder}"]
        : args;
    const env = mergeMcpEnv(interpolateEnv(server.env), resolvedCmd, server.requires, HOME);
    const entry = { command: resolvedCmd, args: entryArgs, ...(Object.keys(env).length > 0 ? { env } : {}) };
    mcpServers[name] = entry;
  }
  return { mcpServers };
}

// ─── 3. OpenCode format (MERGE for v2) ───────────────────────────────────────
// Uses "mcp.servers" key for v2, command is an array, env key is "environment"
// IMPORTANT: Updates the "mcp.servers" key; preserves everything else (provider, plugins, etc.)
function buildOpenCode() {
  const opencodeFile = openCodeConfigPath();
  const existing = readConfig(opencodeFile);
  const model = process.env.SYNC_OPENCODE_MODEL;
  if (model !== undefined && !/^[^\s/]+\/\S+$/.test(model)) {
    throw new Error('SYNC_OPENCODE_MODEL must be provider/model');
  }

  const mcpServers = {};
  for (const [name, server] of Object.entries(servers)) {
    if (server.url) {
      mcpServers[name] = {
        type: "remote",
        url: interpolate(server.url),
        ...(server.headers
          ? {
              headers: Object.fromEntries(
                Object.entries(server.headers).map(([k, v]) => [
                  k,
                  interpolate(v),
                ]),
              ),
            }
          : {}),
        enabled: true,
      };
      continue;
    }
    const [cmd, ...args] = server.command.map((p) => interpolate(p));
    const resolvedCmd = resolveBin(cmd) ?? cmd;
    const entry = {
      type: "local",
      command: [resolvedCmd, ...args],
      enabled: true,
    };
    const environment = mergeMcpEnv(interpolateEnv(server.env), resolvedCmd, server.requires, HOME);
    if (Object.keys(environment).length > 0) {
      entry.environment = environment;
    }
    mcpServers[name] = entry;
  }

  // Global plugins/*.ts files are discovered automatically by OpenCode V2.
  // Remove only the obsolete explicit RTK file entry; retain other plugins.
  const plugins = [...new Set([...(existing.plugins ?? []), ...(existing.plugin ?? [])])].filter(p =>
    !(typeof p === 'string' && p.includes('plugins/rtk.ts')));

  // Ensure global AGENTS.md is registered in instructions array
  const agentsMdPath = join(HOME, ".config/opencode/AGENTS.md");
  let instructions = existing.instructions ?? [];
  if (!instructions.includes(agentsMdPath)) {
    instructions = [agentsMdPath, ...instructions];
  }

  const existingServers = existing.mcp?.servers ?? existing.mcp ?? {};
  delete existingServers.servers;

  const mcp = {
    ...(existing.mcp?.servers ? Object.fromEntries(Object.entries(existing.mcp).filter(([key]) => key !== 'servers')) : {}),
    servers: {
      ...existingServers,
      ...mcpServers,
    },
  };

  // OpenCode v2 concatenates the legacy and native arrays when resolving config.
  const { plugin: legacyPlugin, ...preserved } = existing;
  return {
    ...preserved,
    ...(model !== undefined ? { model } : {}),
    $schema: "https://opencode.ai/v2/config.json",
    instructions,
    plugins,
    mcp,
  };
}

// ─── 4. Codex — use `codex mcp add` (writes correctly to config.toml) ────────
// global-mcp.toml is NOT read by Codex; config.toml is the correct file.
// The `codex mcp add` CLI handles all TOML merging safely.
async function syncCodex() {
  const run = (args, opts = {}) =>
    execFileSync("codex", args, {
      encoding: "utf8",
      stdio: "pipe",
      ...opts,
      env: { ...process.env, ...secrets, ...opts.env },
    });

  // Upsert the declared servers only. Unmanaged servers are never removed.
  const configFile = join(codexHome(), 'config.toml');
  backupIfNeeded(configFile);

  // Add each server fresh
  for (const [name, server] of Object.entries(servers)) {
    if (server.url) {
      const resolvedUrl = interpolate(server.url);
      const cliArgs = ["mcp", "add", name, "--url", resolvedUrl];
      try {
        run(cliArgs);
        ok(`Codex    (mcp add ${name})`);
      } catch (e) {
        throw new Error(`Codex add failed for ${name}`);
      }
      continue;
    }
    const [cmd, ...args] = server.command.map(interpolate);
    // Resolve absolute path — Codex runs sandboxed and may not have ~/.local/bin in PATH
    const resolvedCmd = resolveBin(cmd) ?? cmd;
    const cliArgs = ["mcp", "add", name];
    const replacements = [];
    const envEntries = mergeMcpEnv(interpolateEnv(server.env), resolvedCmd, server.requires, HOME);
    for (const [k, v] of Object.entries(envEntries)) {
      if (k === "PATH" && !server.env?.PATH) {
        cliArgs.push("--env", `PATH=${v}`);
        continue;
      }
      const marker = `sync-cli-env-${randomUUID()}`;
      replacements.push([marker, v]);
      cliArgs.push("--env", `${k}=${marker}`);
    }
    cliArgs.push("--");
    cliArgs.push(resolvedCmd, ...args);
    try {
      run(cliArgs);
      if (replacements.length) {
        let config = readFileSync(configFile, 'utf8');
        for (const [marker, value] of replacements) config = config.replaceAll(JSON.stringify(marker), JSON.stringify(value));
        writeFileSync(configFile, config, { mode: 0o600 });
        chmodSync(configFile, 0o600);
      }
      ok(`Codex    (mcp add ${name})`);
    } catch (e) {
      throw new Error(`Codex add failed for ${name}`);
    }
  }

  // Inject http_headers for remote servers into ~/.codex/config.toml
  const codexConfigFile = join(codexHome(), 'config.toml');
  if (existsSync(codexConfigFile)) {
    let tomlContent = readFileSync(codexConfigFile, "utf8");
    let modified = false;

    for (const [name, server] of Object.entries(servers)) {
      if (
        !server.url ||
        !server.headers ||
        Object.keys(server.headers).length === 0
      )
        continue;

      const headerEntries = Object.entries(server.headers)
        .map(
          ([k, v]) =>
            `${JSON.stringify(k)} = ${JSON.stringify(interpolate(v))}`,
        )
        .join(", ");

      const sectionHeader = `[mcp_servers.${name}]`;
      const sectionIdx = tomlContent.indexOf(sectionHeader);
      if (sectionIdx === -1) continue;

      const nextSectionIdx = tomlContent.indexOf(
        "\n[",
        sectionIdx + sectionHeader.length,
      );
      const sectionEnd =
        nextSectionIdx === -1 ? tomlContent.length : nextSectionIdx;

      let sectionBody = tomlContent.slice(sectionIdx, sectionEnd);
      sectionBody = sectionBody
        .split("\n")
        .filter(
          (l) =>
            !l.trim().startsWith("bearer_token_env_var") &&
            !l.trim().startsWith("http_headers"),
        )
        .join("\n");

      const insertLine = `http_headers = { ${headerEntries} }`;
      sectionBody = sectionBody.replace(
        new RegExp(
          `(\\[mcp_servers\\.${name}\\][\\s\\S]*?url\\s*=\\s*"[^"]*")`,
        ),
        (_match, prefix) => `${prefix}\n${insertLine}`,
      );

      tomlContent =
        tomlContent.slice(0, sectionIdx) +
        sectionBody +
        tomlContent.slice(sectionEnd);
      modified = true;
    }

    if (modified) {
      backupIfNeeded(codexConfigFile);
      writeFileSync(codexConfigFile, tomlContent, "utf8");
      ok(`Codex    (injected http_headers into config.toml)`);
    }
  }
}

// ─── Write helpers ────────────────────────────────────────────────────────────
function backupIfNeeded(file) {
  backupFile(file);
}

function writeJson(file, data, label) {
  mkdirSync(dirname(file), { recursive: true });
  backupIfNeeded(file);
  writeFileSync(file, JSON.stringify(data, null, 2) + "\n", { encoding: 'utf8', mode: 0o600 });
  chmodSync(file, 0o600);
  ok(`${label} → ${file} (backed up to .bak)`);
}

// ─── Main ─────────────────────────────────────────────────────────────────────
(async () => {
  // Refuse to report a clean sync when an old registration may still contain
  // a credential that was just removed. Preserve personal entries verbatim.
  if (skippedForSecrets.size) {
    const paths = [];
    if (!process.env.SKIP_AGY) for (const b of ['config','antigravity-cli','antigravity-ide','antigravity']) paths.push(['json',join(HOME,'.gemini',b,'mcp_config.json')]);
    if (!process.env.SKIP_AGY) paths.push(['json',join(HOME,'.config/Antigravity IDE/User/mcp.json')]);
    if (!process.env.SKIP_OPENCODE) paths.push(['opencode',openCodeConfigPath()]);
    if (!process.env.SKIP_CODEX) paths.push(['codex',join(codexHome(),'config.toml')]);
    for (const [type,file] of paths) {
      if (!existsSync(file)) continue;
      let names;
      if (type === 'codex') names = [...readFileSync(file,'utf8').matchAll(/^\s*\[mcp_servers\.(?:"([^"]+)"|([^\].\s]+))\]/gm)].map(m => m[1] ?? m[2]);
      else { const d=readConfig(file); names=type==='opencode' ? [...Object.keys(d.mcp ?? {}), ...Object.keys(d.mcp?.servers ?? {})] : Object.keys(d.mcpServers ?? d.servers ?? {}); }
      const stale=names.filter(name=>skippedForSecrets.has(name));
      if (stale.length) { err(`Existing optional MCP (${stale.join(', ')}) has no configured secret; preserved without changes in ${file}`); return; }
    }
  }
  const hasServers = Object.keys(servers).length > 0;
  const syncOpenCodeModel = !process.env.SKIP_OPENCODE && process.env.SYNC_OPENCODE_MODEL !== undefined;
  if (!hasServers && !syncOpenCodeModel) {
    info('No MCP servers eligible for sync. Select servers in secrets.env with MCP_ENABLED_SERVERS.');
    return;
  }
  console.log("\n🔌 Syncing MCP configs from servers.json...\n");

  const agyFileGlobal = join(HOME, ".gemini/config/mcp_config.json");
  const agyFileCli = join(HOME, ".gemini/antigravity-cli/mcp_config.json");
  const agyFileIde = join(HOME, ".gemini/antigravity-ide/mcp_config.json");
  const agyFileApp = join(HOME, ".gemini/antigravity/mcp_config.json");
  const agyIdeUserMcpFile = join(HOME, ".config/Antigravity IDE/User/mcp.json");
  // Resolve the selected OpenCode file inside its own error boundary.


  if (hasServers && !process.env.SKIP_AGY) {
    try {
      const agyData = buildAgy();
      const targets = [agyFileGlobal, agyFileCli, agyFileIde, agyFileApp];
      if (existsSync(dirname(agyIdeUserMcpFile))) targets.push(agyIdeUserMcpFile);
      // Parse every destination before changing any AGY configuration.
      const merged = targets.map(file => {
        const existing = readConfig(file);
        return { ...existing, mcpServers: { ...existing.mcpServers, ...(file === agyIdeUserMcpFile ? buildAgyIdeUser().mcpServers : agyData.mcpServers) } };
      });
      targets.forEach((file, index) => writeJson(file, merged[index], 'AGY'));
    } catch (e) {
      err(`AGY: ${e.message}`);
    }
  } else {
    info("AGY       → skipped (user opted out)");
  }

  if ((hasServers || syncOpenCodeModel) && !process.env.SKIP_OPENCODE) {
    try {
      writeJson(openCodeConfigPath(), buildOpenCode(), "OpenCode ");
    } catch (e) {
      err(`OpenCode: ${e.message}`);
    }
  } else {
    info("OpenCode  → skipped (user opted out)");
  }

  if (hasServers && !process.env.SKIP_CODEX) {
    try {
      await syncCodex();
    } catch (e) {
      err(`Codex: ${e.message}`);
    }
  } else {
    info("Codex     → skipped (user opted out)");
  }

  console.log(process.exitCode ? "\nMCP sync failed; inspect the errors above.\n" : "\n✨ MCP sync complete.\n");
})();
