import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, realpathSync, symlinkSync, lstatSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

test('sync-skills discovers skills in an isolated home', (t) => {
  const home = mkdtempSync(join(tmpdir(), 'skill-discovery-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const script = new URL('../scripts/sync-skills.mjs', import.meta.url).href;
  const code = `import { syncSkills } from ${JSON.stringify(script)}; console.log(JSON.stringify(syncSkills()));`;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: new URL('..', import.meta.url).pathname,
    env: { ...process.env, HOME: home, CODEX_HOME: join(home, 'codex-profile') },
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  const synced = JSON.parse(result.stdout.trim().split('\n').at(-1));
  assert.ok(synced.synced >= 15);
  assert.ok(synced.skills.includes('sureforge'));
  assert.ok(synced.skills.includes('brainstorming'));
});

test('package.json sync script includes sync-skills.mjs', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(pkg.scripts.sync, /sync-skills\.mjs/);
});

test('sync-skills also populates an active CODEX_HOME without replacing system skills', (t) => {
  const fixture = mkdtempSync(join(tmpdir(), 'active-codex-skills-'));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  const testHome = join(fixture, 'home');
  const activeCodexHome = join(fixture, 'codex account');
  const systemSkill = join(activeCodexHome, 'skills', '.system', 'sentinel.md');
  mkdirSync(join(activeCodexHome, 'skills', '.system'), { recursive: true });
  writeFileSync(systemSkill, 'preserve system skills\n');

  const result = spawnSync(process.execPath, [
    new URL('../scripts/sync-skills.mjs', import.meta.url).pathname,
  ], {
    cwd: new URL('..', import.meta.url).pathname,
    env: { ...process.env, HOME: testHome, CODEX_HOME: activeCodexHome },
    encoding: 'utf8',
  });

  assert.equal(result.status, 0, result.stderr || result.stdout);
  const projectSkill = realpathSync(new URL('../skills/brainstorming', import.meta.url));
  const activeSkill = join(activeCodexHome, 'skills', 'brainstorming');
  assert.ok(existsSync(join(activeSkill, 'SKILL.md')), 'active Codex profile must receive the skill');
  assert.equal(realpathSync(activeSkill), projectSkill);
  assert.equal(realpathSync(join(testHome, '.codex', 'skills', 'brainstorming')), projectSkill);
  assert.equal(readFileSync(systemSkill, 'utf8'), 'preserve system skills\n');
});

test('sync-skills keeps Codex/OpenCode ctx-* skills out of AGY and cleans stale AGY links', (t) => {
  const home = mkdtempSync(join(tmpdir(), 'agy-skill-filter-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const repoRoot = new URL('..', import.meta.url).pathname;
  const agySkills = join(home, '.gemini/config/skills');
  mkdirSync(agySkills, { recursive: true });
  symlinkSync(join(repoRoot, 'skills/ctx-doctor'), join(agySkills, 'ctx-doctor'));

  const result = spawnSync(process.execPath, [join(repoRoot, 'scripts/sync-skills.mjs')], {
    cwd: repoRoot,
    env: { ...process.env, HOME: home, CODEX_HOME: join(home, '.codex') },
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.throws(() => lstatSync(join(agySkills, 'ctx-doctor')), { code: 'ENOENT' });
  assert.equal(existsSync(join(agySkills, 'ctx-stats')), false);
  assert.equal(existsSync(join(agySkills, 'ctx-upgrade')), false);
  assert.ok(existsSync(join(agySkills, 'brainstorming/SKILL.md')));
  assert.ok(existsSync(join(home, '.codex/skills/ctx-doctor/SKILL.md')));
  assert.ok(existsSync(join(home, '.config/opencode/skills/ctx-doctor/SKILL.md')));
});

