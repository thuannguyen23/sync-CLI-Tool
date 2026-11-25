#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { runEcbChecksForFile } from './post-edit-check.mjs';

const BLOCKED_COMMANDS = [
  /\b(yarn|npm|pnpm)\s+(run\s+)?(use:(develop|staging|production)|db:(migrate|seed|delByCommand)|deploy(:staging|:production)?|serve(:staging|:production)?|secrets:set)\b/,
  /\bfirebase\s+(deploy|use|functions:config:(set|unset))\b/,
  /\bnpx\s+prisma\s+(db\s+push|migrate)\b/,
];

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { raw += chunk; });
process.stdin.on('end', () => {
  let payload = {};
  try { payload = JSON.parse(raw || '{}'); } catch { payload = {}; }

  const isCodex = Boolean(payload.session_id || payload.hook_event_name === 'PreToolUse');
  const args = payload.toolCall?.args || payload.tool_input || {};
  const cmd = String(args.CommandLine || args.command || '');
  const cwd = payload.cwd || payload.workspacePaths?.[0] || process.cwd();

  for (const rx of BLOCKED_COMMANDS) {
    if (rx.test(cmd)) {
      const reason = `[ECB Safety Gate] Blocked environment/DB/deploy command (${cmd}). Explicit user execution or confirmation is required.`;
      if (isCodex) {
        process.stderr.write(reason + '\n');
        process.exit(2);
      }
      process.stdout.write(JSON.stringify({ decision: 'deny', reason }) + '\n');
      return;
    }
  }

  if (/\bgit\s+commit\b/.test(cmd)) {
    try {
      const out = execFileSync('git', ['diff', '--cached', '--name-only'], { cwd, encoding: 'utf8' });
      const failures = [];
      for (const rel of out.split(/\r?\n/).filter(Boolean)) {
        if (/^functions\/src\/.*\.ts$/.test(rel.replace(/\\/g, '/'))) {
          const issues = runEcbChecksForFile(join(cwd, rel));
          if (issues.length > 0) failures.push(`${rel}: ${issues.join(' | ')}`);
        }
      }
      if (failures.length > 0) {
        const reason = `[ECB Commit Gate] Fix staged ECB violations before committing:\n${failures.join('\n')}`;
        if (isCodex) {
          process.stderr.write(reason + '\n');
          process.exit(2);
        }
        process.stdout.write(JSON.stringify({ decision: 'deny', reason }) + '\n');
        return;
      }
    } catch { /* ignore if not in git repo */ }
  }

  if (isCodex) {
    process.exit(0);
  }
  process.stdout.write(JSON.stringify({ decision: 'allow' }) + '\n');
});
