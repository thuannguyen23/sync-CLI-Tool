#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { runEcbChecksForFile } from './post-edit-check.mjs';

function getModifiedTsFiles(cwd) {
  try {
    const out = execFileSync('git', ['status', '--porcelain', '-uall'], { cwd, encoding: 'utf8' });
    return out
      .split(/\r?\n/)
      .filter(Boolean)
      .map(line => line.slice(3).trim().split(' -> ').pop())
      .filter(rel => /^functions\/src\/.*\.ts$/.test(rel.replace(/\\/g, '/')))
      .map(rel => join(cwd, rel));
  } catch {
    return [];
  }
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { raw += chunk; });
process.stdin.on('end', () => {
  let payload = {};
  try { payload = JSON.parse(raw || '{}'); } catch { payload = {}; }

  const isCodex = Boolean(payload.session_id || payload.hook_event_name === 'Stop');
  if (payload.continuationActive === true || payload.stop_hook_active === true) {
    process.stdout.write('{}\n');
    return;
  }

  const cwd = payload.cwd || payload.workspacePaths?.[0] || process.cwd();
  const files = getModifiedTsFiles(cwd);
  const failures = [];

  for (const file of files) {
    const issues = runEcbChecksForFile(file);
    if (issues.length > 0) {
      failures.push(`${file}:\n${issues.map(i => `  - ${i}`).join('\n')}`);
    }
  }

  if (failures.length === 0) {
    process.stdout.write('{}\n');
    return;
  }

  const msg = `[ECB Stop Gate] Fix these rule/architecture violations before completing your turn:\n${failures.join('\n')}`;
  if (isCodex) {
    process.stderr.write(msg + '\n');
    process.exit(2);
  }

  process.stdout.write(JSON.stringify({
    decision: 'continue',
    reason: msg,
  }) + '\n');
});
