#!/usr/bin/env node
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { raw += chunk; });
process.stdin.on('end', () => {
  let payload = {};
  try { payload = JSON.parse(raw || '{}'); } catch { payload = {}; }

  const event = payload.hookEventName || 'SessionStart';
  const cwd = payload.cwd || payload.workspacePaths?.[0] || process.cwd();
  const invNum = Number(payload.invocationNum || 1);

  // Discover active task checkpoints in .agents/work/*.md
  let activeTasks = [];
  const workDir = join(cwd, '.agents', 'work');
  if (existsSync(workDir)) {
    try {
      activeTasks = readdirSync(workDir)
        .filter(name => name.endsWith('.md') && !name.startsWith('.'))
        .slice(0, 3);
    } catch { /* ignore unreadable work dir */ }
  }

  // Inject on SessionStart, first invocation of a turn/after compaction, or every 8 model invocations
  const shouldInject =
    event === 'SessionStart' ||
    invNum === 1 ||
    invNum % 8 === 0;

  if (!shouldInject) {
    process.stdout.write('{}\n');
    return;
  }

  const taskHint = activeTasks.length > 0
    ? ` Active .agents/work checkpoints: ${activeTasks.join(', ')} (re-read before resuming).`
    : '';
  const msg =
    `[ECB Guard] NO else/else-if, NO Partial<T>, NO as never, Object-First vars (nounFirst), ` +
    `decimal helpers for money, NO remote API inside Prisma $transaction, separate await/return in Service. ` +
    `Follow functions/src/<layer>/AGENTS.md and ecb-new-api/references/.${taskHint}`;

  process.stdout.write(JSON.stringify({
    injectSteps: [{ systemMessage: { systemMessage: msg } }],
  }) + '\n');
});
