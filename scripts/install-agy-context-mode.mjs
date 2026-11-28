#!/usr/bin/env node
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const pkgName = 'antigravity-plugin-context-mode';
const pkgSpec = `${pkgName}@latest`;

export function validAgyPlugin(prefix) {
  try {
    const pkg = join(prefix, 'node_modules', pkgName);
    const meta = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
    return meta.name === pkgName &&
      typeof meta.version === 'string' &&
      meta.version.trim().length > 0 &&
      existsSync(join(pkg, 'plugin.json')) &&
      existsSync(join(pkg, 'hooks.json')) &&
      existsSync(join(pkg, 'mcp_config.json')) &&
      existsSync(join(pkg, 'server.js')) &&
      existsSync(join(pkg, 'hooks', 'pre-tool-use.js')) &&
      existsSync(join(pkg, 'hooks', 'session-start.js')) &&
      existsSync(join(pkg, 'hooks', 'pre-invocation.js')) &&
      existsSync(join(pkg, 'rules', 'AGENTS.md')) &&
      existsSync(join(pkg, 'skills', 'context-mode', 'SKILL.md'));
  } catch { return false; }
}

function isLegacyV1Install(prefix) {
  try {
    const pkg = join(prefix, 'node_modules', 'context-mode');
    return JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).version === '1.0.169' &&
      existsSync(join(pkg, 'configs', 'antigravity-cli', 'plugin.json'));
  } catch { return false; }
}

function readInstalledVersion(prefix) {
  return JSON.parse(readFileSync(join(prefix, 'node_modules', pkgName, 'package.json'), 'utf8')).version;
}

export function installAgyContextMode(root = homedir(), install = prefix => {
  execFileSync('npm', ['install', '--prefix', prefix, '--no-save', '--no-package-lock', pkgSpec], { stdio: 'inherit', timeout: 300000 });
}, options = {}) {
  const { update = false } = options;
  const parent = join(root, '.local/share/sync-cli-tool');
  const target = join(parent, 'context-mode-agy');
  mkdirSync(parent, { recursive: true, mode: 0o700 });

  const hasTarget = existsSync(target);
  const targetValid = hasTarget && validAgyPlugin(target);
  const targetLegacy = hasTarget && !targetValid && isLegacyV1Install(target);

  if (hasTarget && !targetValid && !targetLegacy) {
    throw new Error(`Existing AGY context-mode installation is incomplete or invalid: ${target}`);
  }
  if (targetValid && !update) {
    console.log(`AGY ${pkgName} ${readInstalledVersion(target)} already installed`);
    return;
  }

  const staged = mkdtempSync(join(parent, '.context-mode-agy-install-'));
  let backup = null;
  try {
    install(staged);
    if (!validAgyPlugin(staged)) throw new Error('Downloaded AGY context-mode installation is incomplete or invalid');
    if (hasTarget) {
      backup = join(parent, `.context-mode-agy-backup-${randomUUID()}`);
      renameSync(target, backup);
    }
    renameSync(staged, target);
    if (backup) {
      rmSync(backup, { recursive: true, force: true });
    }
    const version = readInstalledVersion(target);
    console.log(`${targetLegacy ? 'Migrated' : update && targetValid ? 'Updated' : 'Installed'} AGY ${pkgName} ${version}: ${target}`);
  } catch (error) {
    if (backup && existsSync(backup) && !existsSync(target)) {
      renameSync(backup, target);
    }
    throw error;
  } finally {
    rmSync(staged, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args.some(a => a !== '--update')) throw new Error('Use --update or no arguments');
  installAgyContextMode(undefined, undefined, { update: args.includes('--update') });
}
