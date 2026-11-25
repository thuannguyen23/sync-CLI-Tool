#!/usr/bin/env node
/**
 * Cross-host ECB config linker & uninstaller (Antigravity, Codex, OpenCode).
 * Usage:
 *   ./Company/ECB/install-ecb.mjs /path/to/europe_chartered_bank_backend
 *   ./Company/ECB/install-ecb.mjs --undo /path/to/europe_chartered_bank_backend
 */
import {
  chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync,
  readlinkSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const PACK_DIR = import.meta.dirname;
const BACKUP_DIR_NAME = '.agents-ecb-backup';
const EXCLUDE_START = '# >>> Company/ECB managed (local-only)';
const EXCLUDE_END = '# <<< Company/ECB managed';

const LEGACY_AGENTS_ITEMS = [
  'START.md', 'workflow.md', 'workflows', 'rules', 'agents',
  'skills/bug-fix', 'skills/new-api', 'skills/review-code',
  'skills/review-layer', 'skills/ecb-workflow', 'skills/ecb-review-code',
  'skills/git-branch-v2',
];

function usage() {
  console.error('Usage: install-ecb.mjs [--undo] <path-to-ecb-project>');
  process.exit(1);
}

function lstatSafe(p) {
  try { return lstatSync(p); } catch { return null; }
}

function isOwnedLink(dest, expectedSrc) {
  const stat = lstatSafe(dest);
  if (!stat?.isSymbolicLink()) return false;
  try {
    const rawTarget = readlinkSync(dest);
    const resolvedTarget = resolve(dirname(dest), rawTarget);
    if (resolvedTarget === resolve(expectedSrc)) return true;
    return realpathSync(resolvedTarget) === realpathSync(expectedSrc);
  } catch {
    return false;
  }
}

function removeEmptyParentDirs(dir, stopAt) {
  let cur = resolve(dir);
  const root = resolve(stopAt);
  while (cur.startsWith(root) && cur !== root) {
    try {
      if (readdirSync(cur).length === 0) {
        rmSync(cur, { recursive: true, force: true });
        cur = dirname(cur);
      } else {
        break;
      }
    } catch {
      break;
    }
  }
}

function backupEntry(targetRoot, relPath, manifest) {
  const fullPath = join(targetRoot, relPath);
  const stat = lstatSafe(fullPath);
  if (!stat) return;

  const backupRoot = join(targetRoot, BACKUP_DIR_NAME);
  const backupDest = join(backupRoot, 'files', relPath);
  if (lstatSafe(backupDest)) {
    throw new Error(`Refusing to overwrite existing backup at ${backupDest}`);
  }
  mkdirSync(dirname(backupDest), { recursive: true, mode: 0o700 });
  renameSync(fullPath, backupDest);
  manifest.backedUp.push(relPath);
}

function linkEntry(targetRoot, relDest, srcAbs, manifest, createdSymlinks) {
  const dest = join(targetRoot, relDest);
  if (isOwnedLink(dest, srcAbs)) {
    return 'unchanged';
  }
  if (lstatSafe(dest)) {
    backupEntry(targetRoot, relDest, manifest);
  }
  mkdirSync(dirname(dest), { recursive: true });
  symlinkSync(srcAbs, dest);
  createdSymlinks.push(relDest);
  return 'linked';
}

function updateGitExclude(targetRoot, entries, removeOnly = false) {
  const gitDir = join(targetRoot, '.git');
  const excludeFile = join(gitDir, 'info', 'exclude');
  if (!existsSync(gitDir)) return;

  let content = existsSync(excludeFile) ? readFileSync(excludeFile, 'utf8') : '';
  while (true) {
    const startIdx = content.indexOf(EXCLUDE_START);
    if (startIdx === -1) break;
    const endIdx = content.indexOf(EXCLUDE_END, startIdx);
    const cutTo = endIdx === -1 ? content.length : endIdx + EXCLUDE_END.length;
    const before = content.slice(0, startIdx).replace(/\n+$/, '');
    const after = content.slice(cutTo).replace(/^\n+/, '');
    content = before && after ? `${before}\n${after}` : (before || after);
  }
  if (content.length > 0 && !content.endsWith('\n')) content += '\n';

  if (!removeOnly && entries.length > 0) {
    content += [EXCLUDE_START, ...entries, EXCLUDE_END].join('\n') + '\n';
  }

  mkdirSync(dirname(excludeFile), { recursive: true });
  writeFileSync(excludeFile, content);
}

function buildLinkSpec(targetRoot) {
  const specs = [
    ['AGENTS.md', join(PACK_DIR, 'AGENTS.md')],
    ['.agents/hooks.json', join(PACK_DIR, '.agents/hooks.json')],
    ['.agents/hooks', join(PACK_DIR, '.agents/hooks')],
    ['.agents/templates', join(PACK_DIR, '.agents/templates')],
    ['.agents/eslint-architecture.cjs', join(PACK_DIR, 'guardrails/eslint-architecture.cjs')],
    ['.codex/hooks.json', join(PACK_DIR, 'guardrails/codex-hooks.json')],
    ['.opencode/plugins/ecb-guard.ts', join(PACK_DIR, '.opencode/plugins/ecb-guard.ts')],
  ];

  const skillsSrc = join(PACK_DIR, '.agents/skills');
  for (const dirent of readdirSync(skillsSrc, { withFileTypes: true })) {
    if (dirent.isDirectory() && existsSync(join(skillsSrc, dirent.name, 'SKILL.md'))) {
      specs.push([`.agents/skills/${dirent.name}`, join(skillsSrc, dirent.name)]);
    }
  }

  const layerMappings = [
    ['functions/src/domain', 'domain.AGENTS.md'],
    ['functions/src/value', 'value.AGENTS.md'],
    ['functions/src/useCase', 'useCase.AGENTS.md'],
    ['functions/src/service', 'service.AGENTS.md'],
    ['functions/src/repository', 'repository.AGENTS.md'],
    ['functions/src/api', 'repository.AGENTS.md'],
    ['functions/src/controller', 'controller.AGENTS.md'],
    ['functions/rest', 'controller.AGENTS.md'],
  ];
  for (const [relDir, fileName] of layerMappings) {
    if (existsSync(join(targetRoot, relDir))) {
      specs.push([`${relDir}/AGENTS.md`, join(PACK_DIR, 'layer-agents', fileName)]);
    }
  }

  return specs;
}

export function installEcb(targetPath) {
  const targetRoot = resolve(targetPath);
  if (!existsSync(targetRoot) || !existsSync(join(targetRoot, 'functions'))) {
    throw new Error(`Target must be an ECB repository containing functions/: ${targetRoot}`);
  }

  const backupRoot = join(targetRoot, BACKUP_DIR_NAME);
  const manifestPath = join(backupRoot, 'manifest.json');
  const manifest = existsSync(manifestPath)
    ? JSON.parse(readFileSync(manifestPath, 'utf8'))
    : { version: 1, packDir: PACK_DIR, backedUp: [], managedLinks: [] };

  // Back up legacy conflicting ECB .agents items while preserving .agents/work
  for (const rel of LEGACY_AGENTS_ITEMS) {
    const p = join(targetRoot, '.agents', rel);
    const stat = lstatSafe(p);
    if (stat && !stat.isSymbolicLink()) {
      backupEntry(targetRoot, join('.agents', rel), manifest);
    }
  }

  mkdirSync(join(targetRoot, '.agents/work'), { recursive: true });

  const created = [];
  const specs = buildLinkSpec(targetRoot);
  for (const [relDest, srcAbs] of specs) {
    linkEntry(targetRoot, relDest, srcAbs, manifest, created);
  }

  // OpenCode project skills symlink -> ../.agents/skills
  const ocSkillsDest = join(targetRoot, '.opencode/skills');
  const ocSkillsTarget = join(targetRoot, '.agents/skills');
  if (!isOwnedLink(ocSkillsDest, ocSkillsTarget)) {
    if (lstatSafe(ocSkillsDest)) {
      backupEntry(targetRoot, '.opencode/skills', manifest);
    }
    mkdirSync(dirname(ocSkillsDest), { recursive: true });
    symlinkSync('../.agents/skills', ocSkillsDest);
    created.push('.opencode/skills');
  }

  const allManaged = Array.from(new Set([...manifest.managedLinks, ...specs.map(s => s[0]), '.opencode/skills']));
  manifest.managedLinks = allManaged;

  if (manifest.backedUp.length > 0 || allManaged.length > 0) {
    mkdirSync(backupRoot, { recursive: true, mode: 0o700 });
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
    chmodSync(manifestPath, 0o600);
  }

  updateGitExclude(targetRoot, [
    ...allManaged,
    '.agents/work/',
    `${BACKUP_DIR_NAME}/`,
  ], false);

  return { targetRoot, linked: specs.length + 1, newlyCreated: created.length, backedUp: manifest.backedUp.length };
}

export function undoEcb(targetPath) {
  const targetRoot = resolve(targetPath);
  const backupRoot = join(targetRoot, BACKUP_DIR_NAME);
  const manifestPath = join(backupRoot, 'manifest.json');
  const manifest = existsSync(manifestPath)
    ? JSON.parse(readFileSync(manifestPath, 'utf8'))
    : { backedUp: [], managedLinks: [] };

  const specs = new Map(buildLinkSpec(targetRoot));
  const candidateLinks = new Set([...manifest.managedLinks, ...specs.keys(), '.opencode/skills']);

  let removed = 0;
  for (const relDest of candidateLinks) {
    const dest = join(targetRoot, relDest);
    const stat = lstatSafe(dest);
    if (!stat?.isSymbolicLink()) continue;

    let owned = false;
    if (relDest === '.opencode/skills') {
      owned = readlinkSync(dest) === '../.agents/skills';
    } else if (specs.has(relDest)) {
      owned = isOwnedLink(dest, specs.get(relDest));
    } else {
      try {
        owned = realpathSync(dest).startsWith(realpathSync(PACK_DIR));
      } catch {
        owned = readlinkSync(dest).startsWith(PACK_DIR);
      }
    }

    if (owned) {
      rmSync(dest, { force: true });
      removed++;
      removeEmptyParentDirs(dirname(dest), targetRoot);
    }
  }

  // Restore backed up entries (deepest paths restored safely)
  let restored = 0;
  const toRestore = [...(manifest.backedUp || [])].sort((a, b) => a.length - b.length);
  for (const relPath of toRestore) {
    const backupSrc = join(backupRoot, 'files', relPath);
    const origDest = join(targetRoot, relPath);
    if (lstatSafe(backupSrc) && !lstatSafe(origDest)) {
      mkdirSync(dirname(origDest), { recursive: true });
      renameSync(backupSrc, origDest);
      restored++;
    }
  }

  // Clean up empty .agents/work if created with nothing inside, and remove backup dir
  const workDir = join(targetRoot, '.agents/work');
  if (existsSync(workDir)) {
    try {
      if (readdirSync(workDir).length === 0) rmSync(workDir, { recursive: true, force: true });
    } catch { /* ignore */ }
  }
  removeEmptyParentDirs(join(targetRoot, '.agents'), targetRoot);
  if (existsSync(backupRoot)) {
    rmSync(backupRoot, { recursive: true, force: true });
  }

  updateGitExclude(targetRoot, [], true);
  return { targetRoot, removed, restored };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(import.meta.filename)) {
  const args = process.argv.slice(2);
  const undo = args.includes('--undo') || args.includes('--uninstall');
  const targets = args.filter(a => !a.startsWith('-'));
  if (targets.length !== 1) usage();

  if (undo) {
    const res = undoEcb(targets[0]);
    console.log(`✅ Undid ECB config in ${res.targetRoot}: removed ${res.removed} managed links, restored ${res.restored} backed-up items.`);
  } else {
    const res = installEcb(targets[0]);
    console.log(`✅ Linked ECB cross-agent pack into ${res.targetRoot}: ${res.linked} entries (${res.newlyCreated} new, ${res.backedUp} backed up).`);
    console.log(`   To undo later: ${relative(process.cwd(), import.meta.filename)} --undo ${res.targetRoot}`);
  }
}
