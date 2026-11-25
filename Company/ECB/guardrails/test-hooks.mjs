#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkEcbPatterns } from '../.agents/hooks/post-edit-check.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const packRoot = join(__dirname, '..');
const hooksDir = join(packRoot, '.agents', 'hooks');

// 1. Static pattern guard catches Domain, UseCase, Service, Controller violations
const badDomain = `
import { BankAccount } from "../../domain/bank/BankAccount";
import { PrismaClient } from "@prisma/client";
export class Loan {
  public static badHelper() {}
  check(x: Partial<Loan>) {
    if (x) { return 1; } else { return 2; }
  }
}
`;
const badDomainHits = checkEcbPatterns('functions/src/domain/loan/Loan.ts', badDomain);
assert.ok(badDomainHits.some(m => m.includes("Avoid 'else'")));
assert.ok(badDomainHits.some(m => m.includes("Partial<T>")));
assert.ok(badDomainHits.some(m => m.includes("'static' member")));
assert.ok(badDomainHits.some(m => m.includes('Domain/ValueObject must not import')));
assert.ok(badDomainHits.some(m => m.includes('import category comments')));

const badUseCase = `
// Repository
import LoanMySQLPrisma from "../../repository/loan/LoanMySQLPrisma";
// DomainObject
import LoanFactory from "../../domain/loan/LoanFactory";
export class LoanUseCase {}
`;
const badUseCaseHits = checkEcbPatterns('functions/src/useCase/loan/LoanUseCase.ts', badUseCase);
assert.ok(badUseCaseHits.some(m => m.includes('UseCase must orchestrate Services')));

const badService = `
// DomainObject
import { Loan } from "../../domain/loan/Loan";
// IRepository
import ILoanRepo from "../../domain/loan/ILoanRepo";
export class LoanService {
  async findById(id: string) {
    return await this.repo.findById(id);
  }
  cast(x: unknown) { return x as never; }
}
`;
const badServiceHits = checkEcbPatterns('functions/src/service/loan/LoanService.ts', badService);
assert.ok(badServiceHits.some(m => m.includes("Separate 'await' and 'return'")));
assert.ok(badServiceHits.some(m => m.includes('as never')));

const badController = `
// Service
import LoanService from "../../service/loan/LoanService";
// Prisma
import { PrismaClient } from "@prisma/client";
export function route() {
  const prisma = new PrismaClient();
  return JSON.parse("{}");
}
`;
const badCtrlHits = checkEcbPatterns('functions/src/controller/loan/loanController.ts', badController);
assert.ok(badCtrlHits.some(m => m.includes('Controller must invoke UseCase')));
assert.ok(badCtrlHits.some(m => m.includes('JSON.parse')));
assert.ok(badCtrlHits.some(m => m.includes('$disconnect')));

// 2. Clean ECB code passes with 0 violations
const cleanDomain = `
// External Libraries
import Joi from "joi";

// DomainObject
import DomainObject from "../DomainObject";

export class Loan extends DomainObject<LoanProps> {
  public isPending = () => this.props.status === "pending";
}
`;
assert.deepEqual(checkEcbPatterns('functions/src/domain/loan/Loan.ts', cleanDomain), []);

// 3. Session/compaction hook outputs valid Antigravity injectSteps JSON
const sessionRes = spawnSync(process.execPath, [join(hooksDir, 'session-and-compaction.mjs')], {
  input: JSON.stringify({ hookEventName: 'PreInvocation', invocationNum: 1, cwd: packRoot }),
  encoding: 'utf8',
});
assert.equal(sessionRes.status, 0, sessionRes.stderr);
const sessionOut = JSON.parse(sessionRes.stdout);
assert.ok(sessionOut.injectSteps?.[0]?.systemMessage?.systemMessage?.includes('[ECB Guard]'));

// 4. Pre-command gate blocks destructive deploy/db commands for AGY & Codex
const cmdBlockAgy = spawnSync(process.execPath, [join(hooksDir, 'pre-command-gate.mjs')], {
  input: JSON.stringify({ toolCall: { args: { CommandLine: 'yarn deploy:production' } } }),
  encoding: 'utf8',
});
assert.equal(cmdBlockAgy.status, 0);
assert.equal(JSON.parse(cmdBlockAgy.stdout).decision, 'deny');

const cmdBlockCodex = spawnSync(process.execPath, [join(hooksDir, 'pre-command-gate.mjs')], {
  input: JSON.stringify({ session_id: 's1', hook_event_name: 'PreToolUse', tool_input: { command: 'yarn db:migrate' } }),
  encoding: 'utf8',
});
assert.equal(cmdBlockCodex.status, 2);

// 5. Stop gate blocks Antigravity & Codex when modified functions/src/*.ts has violations
const tmpRepo = mkdtempSync(join(tmpdir(), 'ecb-stop-gate-'));
try {
  execFileSync('git', ['init'], { cwd: tmpRepo, stdio: 'pipe' });
  mkdirSync(join(tmpRepo, 'functions/src/service/loan'), { recursive: true });
  writeFileSync(join(tmpRepo, 'functions/src/service/loan/BadService.ts'), badService);

  const agyStop = spawnSync(process.execPath, [join(hooksDir, 'stop-gate.mjs')], {
    input: JSON.stringify({ cwd: tmpRepo, continuationActive: false }),
    encoding: 'utf8',
  });
  assert.equal(agyStop.status, 0);
  const agyStopOut = JSON.parse(agyStop.stdout);
  assert.equal(agyStopOut.decision, 'continue');
  assert.match(agyStopOut.reason, /\[ECB Stop Gate\]/);

  const codexStop = spawnSync(process.execPath, [join(hooksDir, 'stop-gate.mjs')], {
    input: JSON.stringify({ session_id: 's1', hook_event_name: 'Stop', cwd: tmpRepo, stop_hook_active: false }),
    encoding: 'utf8',
  });
  assert.equal(codexStop.status, 2);
  assert.match(codexStop.stderr, /\[ECB Stop Gate\]/);
} finally {
  rmSync(tmpRepo, { recursive: true, force: true });
}

// 6. Cross-agent symlink installer + idempotency + OpenCode plugin + clean --undo
const tmpInstall = mkdtempSync(join(tmpdir(), 'ecb-install-'));
try {
  execFileSync('git', ['init'], { cwd: tmpInstall, stdio: 'pipe' });
  for (const dir of ['functions/src/domain', 'functions/src/controller', 'functions/src/service', 'functions/rest', '.agents/rules', '.agents/work']) {
    mkdirSync(join(tmpInstall, dir), { recursive: true });
  }
  writeFileSync(join(tmpInstall, 'AGENTS.md'), 'original agents md\n');
  writeFileSync(join(tmpInstall, '.agents/rules/legacy.md'), 'old rule\n');
  writeFileSync(join(tmpInstall, '.agents/work/ECB-101.md'), 'active task\n');

  // Install twice (idempotency check)
  for (let i = 0; i < 2; i++) {
    const instRes = spawnSync('bash', [join(packRoot, 'install-ecb.sh'), tmpInstall], { encoding: 'utf8' });
    assert.equal(instRes.status, 0, instRes.stderr);
  }

  assert.equal(realpathSync(join(tmpInstall, 'AGENTS.md')), realpathSync(join(packRoot, 'AGENTS.md')));
  assert.ok(lstatSync(join(tmpInstall, '.agents/hooks.json')).isSymbolicLink());
  assert.ok(lstatSync(join(tmpInstall, '.codex/hooks.json')).isSymbolicLink());
  assert.ok(lstatSync(join(tmpInstall, '.opencode/plugins/ecb-guard.ts')).isSymbolicLink());
  assert.ok(lstatSync(join(tmpInstall, '.opencode/skills')).isSymbolicLink());
  assert.ok(lstatSync(join(tmpInstall, 'functions/src/domain/AGENTS.md')).isSymbolicLink());
  assert.ok(lstatSync(join(tmpInstall, 'functions/src/controller/AGENTS.md')).isSymbolicLink());
  assert.ok(lstatSync(join(tmpInstall, 'functions/rest/AGENTS.md')).isSymbolicLink());
  assert.equal(existsSync(join(tmpInstall, '.agents/rules/legacy.md')), false);
  assert.equal(readFileSync(join(tmpInstall, '.agents/work/ECB-101.md'), 'utf8'), 'active task\n');

  // Verify git status stays completely clean (local .git/info/exclude hides installed files)
  const gitStatusDuring = execFileSync('git', ['status', '--porcelain'], { cwd: tmpInstall, encoding: 'utf8' });
  assert.equal(gitStatusDuring.trim(), '');

  // OpenCode plugin blocks dangerous command and catches ECB violation in modified TS file
  const ocMod = await import(join(tmpInstall, '.opencode/plugins/ecb-guard.ts'));
  const serverHooks = await ocMod.default.server({ directory: tmpInstall });
  await assert.rejects(
    () => serverHooks['tool.execute.before']({ tool: 'bash' }, { args: { command: 'yarn deploy:production' } }),
    /Blocked environment\/DB\/deploy command/
  );
  const badTs = join(tmpInstall, 'functions/src/service/BadService.ts');
  writeFileSync(badTs, badService);
  await assert.rejects(
    () => serverHooks['tool.execute.after']({ tool: 'write' }, { args: { filePath: badTs } }),
    /ECB Guard Violation/
  );
  const goodTs = join(tmpInstall, 'functions/src/domain/GoodLoan.ts');
  writeFileSync(goodTs, cleanDomain);
  await serverHooks['tool.execute.after']({ tool: 'write' }, { args: { filePath: goodTs } });
  rmSync(badTs);
  rmSync(goodTs);

  // Undo restores original AGENTS.md + legacy rule, preserves .agents/work, removes managed symlinks & exclude block
  const undoRes = spawnSync('bash', [join(packRoot, 'install-ecb.sh'), '--undo', tmpInstall], { encoding: 'utf8' });
  assert.equal(undoRes.status, 0, undoRes.stderr);
  assert.equal(readFileSync(join(tmpInstall, 'AGENTS.md'), 'utf8'), 'original agents md\n');
  assert.equal(readFileSync(join(tmpInstall, '.agents/rules/legacy.md'), 'utf8'), 'old rule\n');
  assert.equal(readFileSync(join(tmpInstall, '.agents/work/ECB-101.md'), 'utf8'), 'active task\n');
  assert.equal(existsSync(join(tmpInstall, '.codex')), false);
  assert.equal(existsSync(join(tmpInstall, '.opencode')), false);
  assert.equal(existsSync(join(tmpInstall, 'functions/src/domain/AGENTS.md')), false);
  assert.equal(existsSync(join(tmpInstall, '.agents-ecb-backup')), false);
  assert.doesNotMatch(readFileSync(join(tmpInstall, '.git/info/exclude'), 'utf8'), /Company\/ECB/);
} finally {
  rmSync(tmpInstall, { recursive: true, force: true });
}

console.log('All Company/ECB cross-agent (AGY + Codex + OpenCode) hook, plugin, link & undo checks PASSED.');
