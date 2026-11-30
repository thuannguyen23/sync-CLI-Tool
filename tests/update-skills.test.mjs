import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { hashSkillDirectory, updateTrackedSkills } from '../scripts/update-skills.mjs';

function writeSkill(dir, content, extra = {}) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'SKILL.md'), content, 'utf8');
  for (const [rel, val] of Object.entries(extra)) {
    mkdirSync(join(dir, rel, '..'), { recursive: true });
    writeFileSync(join(dir, rel), val, 'utf8');
  }
}

test('updateTrackedSkills reports updates in checkOnly mode without modifying skills or lockfile', t => {
  const root = mkdtempSync(join(tmpdir(), 'skills-check-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeSkill(join(root, 'skills/alpha'), 'old-alpha\n', { 'old-file.md': 'remove-me\n' });
  writeSkill(join(root, 'skills/custom-only'), 'keep-custom\n');
  const lockBefore = JSON.stringify({
    version: 3,
    skills: {
      alpha: {
        source: 'example/repo',
        sourceUrl: 'https://example.invalid/repo.git',
        skillPath: 'skills/alpha/SKILL.md',
        skillFolderHash: 'stale',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      retired: {
        source: 'example/repo',
        sourceUrl: 'https://example.invalid/repo.git',
        skillPath: 'skills/retired/SKILL.md',
      },
    },
  }, null, 2) + '\n';
  writeFileSync(join(root, '.skill-lock.json'), lockBefore);

  const results = updateTrackedSkills({
    rootDir: root,
    checkOnly: true,
    cloneRepo: (_url, dest, paths) => {
      assert.deepEqual(paths, ['skills/alpha']);
      writeSkill(join(dest, 'skills/alpha'), 'new-alpha\n');
    },
  });

  assert.deepEqual(results, [{ name: 'alpha', source: 'example/repo', status: 'UPDATE_AVAILABLE' }]);
  assert.equal(readFileSync(join(root, 'skills/alpha/SKILL.md'), 'utf8'), 'old-alpha\n');
  assert.equal(existsSync(join(root, 'skills/alpha/old-file.md')), true);
  assert.equal(readFileSync(join(root, '.skill-lock.json'), 'utf8'), lockBefore);
});

test('updateTrackedSkills atomically updates changed skills, drops removed upstream files, and preserves symlinks', t => {
  const root = mkdtempSync(join(tmpdir(), 'skills-update-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeSkill(join(root, 'skills/alpha'), 'old-alpha\n', { 'obsolete.md': 'drop\n' });
  writeSkill(join(root, 'skills/beta'), 'same-beta\n');
  const symlinkTarget = join(root, 'external-skill');
  writeSkill(symlinkTarget, 'linked\n');
  symlinkSync(symlinkTarget, join(root, 'skills/linked'));

  writeFileSync(join(root, '.skill-lock.json'), JSON.stringify({
    version: 3,
    skills: {
      alpha: { source: 'example/repo', sourceUrl: 'https://example.invalid/repo.git', skillPath: 'skills/alpha/SKILL.md' },
      beta: { source: 'example/repo', sourceUrl: 'https://example.invalid/repo.git', skillPath: 'skills/beta/SKILL.md' },
      linked: { source: 'example/repo', sourceUrl: 'https://example.invalid/repo.git', skillPath: 'skills/linked/SKILL.md' },
    },
  }));

  let clonedTo;
  const results = updateTrackedSkills({
    rootDir: root,
    now: () => '2026-11-29T00:00:00.000Z',
    cloneRepo: (_url, dest) => {
      clonedTo = dest;
      writeSkill(join(dest, 'skills/alpha'), 'new-alpha\n', { 'references/new.md': 'added\n' });
      writeSkill(join(dest, 'skills/beta'), 'same-beta\n');
      writeSkill(join(dest, 'skills/linked'), 'changed-linked\n');
    },
  });

  assert.equal(results.find(r => r.name === 'alpha')?.status, 'UPDATED');
  assert.equal(results.find(r => r.name === 'beta')?.status, 'CURRENT');
  assert.equal(results.find(r => r.name === 'linked')?.status, 'UNVERIFIED');
  assert.equal(readFileSync(join(root, 'skills/alpha/SKILL.md'), 'utf8'), 'new-alpha\n');
  assert.equal(readFileSync(join(root, 'skills/alpha/references/new.md'), 'utf8'), 'added\n');
  assert.equal(existsSync(join(root, 'skills/alpha/obsolete.md')), false);
  assert.equal(readFileSync(join(symlinkTarget, 'SKILL.md'), 'utf8'), 'linked\n');
  assert.equal(existsSync(clonedTo), false);

  const lockAfter = JSON.parse(readFileSync(join(root, '.skill-lock.json'), 'utf8'));
  assert.equal(lockAfter.skills.alpha.skillFolderHash, hashSkillDirectory(join(root, 'skills/alpha')));
  assert.equal(lockAfter.skills.alpha.updatedAt, '2026-11-29T00:00:00.000Z');
});
