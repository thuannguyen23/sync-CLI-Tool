#!/usr/bin/env node
/**
 * update-skills.mjs — Check and update upstream GitHub-sourced skills tracked in .skill-lock.json.
 * Only updates skills that currently exist with SKILL.md under skills/<name>/; local/custom skills
 * without a lockfile entry and intentionally retired skills without SKILL.md are left untouched.
 */
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import {
  cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync,
  readdirSync, readFileSync, renameSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function hashSkillDirectory(dir) {
  if (!existsSync(dir)) return null;
  const files = [];
  function walk(current, prefix) {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      const full = join(current, entry.name);
      if (entry.isDirectory()) walk(full, rel);
      else if (entry.isFile()) files.push([rel, full]);
    }
  }
  walk(dir, '');
  files.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const hash = createHash('sha1');
  for (const [rel, full] of files) {
    const data = readFileSync(full);
    hash.update(`${rel}\0${data.length}\0`);
    hash.update(data);
  }
  return hash.digest('hex');
}

export function collectTrackedSkills(rootDir) {
  const lockPath = join(rootDir, '.skill-lock.json');
  const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
  const tracked = [];
  for (const [name, meta] of Object.entries(lock.skills || {})) {
    const localDir = join(rootDir, 'skills', name);
    if (!existsSync(join(localDir, 'SKILL.md'))) continue;
    if (!meta?.sourceUrl || !meta?.skillPath) continue;
    const upstreamRelDir = dirname(meta.skillPath);
    if (!upstreamRelDir || upstreamRelDir === '.') continue;
    tracked.push({
      name,
      source: meta.source || meta.sourceUrl,
      sourceUrl: meta.sourceUrl,
      upstreamRelDir,
      localDir,
    });
  }
  return { lockPath, lock, tracked };
}

function defaultCloneRepo(sourceUrl, destDir, paths = []) {
  if (paths.length > 0 && /^https?:\/\//.test(sourceUrl)) {
    execFileSync('git', ['clone', '--depth', '1', '--filter=blob:none', '--sparse', '--quiet', sourceUrl, destDir], {
      stdio: 'pipe',
      timeout: 120_000,
    });
    execFileSync('git', ['-C', destDir, 'sparse-checkout', 'set', '--no-cone', ...paths], {
      stdio: 'pipe',
      timeout: 120_000,
    });
    return;
  }
  execFileSync('git', ['clone', '--depth', '1', '--quiet', sourceUrl, destDir], {
    stdio: 'pipe',
    timeout: 120_000,
  });
}

function replaceSkillAtomically(stagedSource, targetDir) {
  const parent = dirname(targetDir);
  const staging = join(parent, `.${randomUUID()}-skill-update`);
  const backup = join(parent, `.${randomUUID()}-skill-backup`);
  cpSync(stagedSource, staging, { recursive: true });
  let backedUp = false;
  try {
    if (existsSync(targetDir)) {
      renameSync(targetDir, backup);
      backedUp = true;
    }
    renameSync(staging, targetDir);
    if (backedUp) rmSync(backup, { recursive: true, force: true });
  } catch (error) {
    if (backedUp && existsSync(backup) && !existsSync(targetDir)) {
      renameSync(backup, targetDir);
    }
    throw error;
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

export function updateTrackedSkills({
  rootDir = resolve(import.meta.dirname, '..'),
  checkOnly = false,
  cloneRepo = defaultCloneRepo,
  now = () => new Date().toISOString(),
} = {}) {
  const { lockPath, lock, tracked } = collectTrackedSkills(rootDir);
  const bySource = new Map();
  for (const item of tracked) {
    if (!bySource.has(item.sourceUrl)) bySource.set(item.sourceUrl, []);
    bySource.get(item.sourceUrl).push(item);
  }

  const tempRoot = mkdtempSync(join(tmpdir(), 'sync-skills-update-'));
  const results = [];
  let lockChanged = false;

  try {
    for (const [sourceUrl, items] of bySource.entries()) {
      const repoDir = join(tempRoot, randomUUID());
      mkdirSync(repoDir, { recursive: true });
      cloneRepo(sourceUrl, repoDir, items.map(i => i.upstreamRelDir));

      for (const item of items) {
        const upstreamDir = resolve(repoDir, item.upstreamRelDir);
        const relCheck = resolve(repoDir);
        if (!upstreamDir.startsWith(relCheck + '/') || !existsSync(join(upstreamDir, 'SKILL.md'))) {
          results.push({ name: item.name, source: item.source, status: 'UNVERIFIED', detail: 'Upstream skill directory missing' });
          continue;
        }
        const localHash = hashSkillDirectory(item.localDir);
        const upstreamHash = hashSkillDirectory(upstreamDir);
        if (localHash === upstreamHash) {
          results.push({ name: item.name, source: item.source, status: 'CURRENT' });
          continue;
        }
        if (checkOnly) {
          results.push({ name: item.name, source: item.source, status: 'UPDATE_AVAILABLE' });
          continue;
        }
        const stat = lstatSync(item.localDir);
        if (stat.isSymbolicLink()) {
          results.push({ name: item.name, source: item.source, status: 'UNVERIFIED', detail: 'Refusing to overwrite symlinked skill directory' });
          continue;
        }
        replaceSkillAtomically(upstreamDir, item.localDir);
        lock.skills[item.name].skillFolderHash = upstreamHash;
        lock.skills[item.name].updatedAt = now();
        lockChanged = true;
        results.push({ name: item.name, source: item.source, status: 'UPDATED' });
      }
    }
    if (lockChanged && !checkOnly) {
      writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n', 'utf8');
    }
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }

  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const checkOnly = args.includes('--check') || args.includes('--dry-run');
  const json = args.includes('--json');
  const results = updateTrackedSkills({ checkOnly });
  if (json) console.log(JSON.stringify({ results }));
  else for (const r of results) console.log(`[${r.status}] ${r.name} (${r.source})${r.detail ? `: ${r.detail}` : ''}`);
  if (results.some(r => r.status === 'UNVERIFIED')) process.exitCode = 1;
}
