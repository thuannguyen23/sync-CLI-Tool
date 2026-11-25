#!/usr/bin/env node
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

export function checkEcbPatterns(filePath, content) {
  const normalized = filePath.replace(/\\/g, '/');
  if (!/functions\/src\/.*\.ts$/.test(normalized)) return [];

  const isTest = /(\/__tests__\/|\.test\.ts$|\.spec\.ts$)/.test(normalized);
  const violations = [];
  const lines = content.split(/\r?\n/);

  const isDomainOrValue = /functions\/src\/(domain|value)\//.test(normalized);
  const isUseCase = /functions\/src\/useCase\//.test(normalized);
  const isService = /functions\/src\/service\//.test(normalized);
  const isController = /functions\/src\/controller\//.test(normalized);

  lines.forEach((line, idx) => {
    const n = idx + 1;
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;

    if (/\belse\b/.test(line) && !isTest) {
      violations.push(`${n}: Avoid 'else' / 'else if' (use guard clauses and early returns).`);
    }
    if (/\bPartial\s*</.test(line)) {
      violations.push(`${n}: Forbidden 'Partial<T>' (use explicit props/types or factories).`);
    }
    if (/\bas\s+never\b/.test(line)) {
      violations.push(`${n}: Forbidden 'as never' type assertion.`);
    }
    if (/from\s+["']@\//.test(line)) {
      violations.push(`${n}: Forbidden '@/' path alias (use relative imports).`);
    }
    if (!isTest && /\bthrow\s+new\s+Error\s*\(/.test(line)) {
      violations.push(`${n}: Use ClientErrorFactory or ServerErrorFactory instead of raw 'throw new Error(...)'.`);
    }

    if (!isTest && isDomainOrValue) {
      if (!/Factory\.ts$/.test(normalized) && /^\s*(public|private|protected)?\s*static\b/.test(line)) {
        violations.push(`${n}: Forbidden 'static' member in DomainObject/Collection (allowed only in *Factory.ts).`);
      }
      if (/^\s*import\b.*from\s+["'](express|@prisma\/client|firebase-admin|axios)["']/.test(line) ||
          /^\s*import\b.*from\s+["'][^"']*\/(controller|middleware|cron|repository|infrastructure)\//.test(line)) {
        violations.push(`${n}: Domain/ValueObject must not import Express, Prisma, Firebase, Axios, Controller, or Repository.`);
      }
    }

    if (!isTest && isUseCase) {
      if (/^\s*import\b.*from\s+["'][^"']*\/(controller|middleware|cron|repository)\//.test(line) ||
          /^\s*import\b.*Factory\b/.test(line)) {
        violations.push(`${n}: UseCase must orchestrate Services/Coordinators, not import Controller, Repository, or Factory directly.`);
      }
    }

    if (!isTest && isService) {
      if (/\breturn\s+await\b/.test(line)) {
        violations.push(`${n}: Separate 'await' and 'return' onto two lines in Service methods.`);
      }
      if (/^\s*import\b.*from\s+["']@prisma\/client["']/.test(line) ||
          /^\s*import\b.*from\s+["'][^"']*\/(controller|middleware|cron|repository)\//.test(line)) {
        violations.push(`${n}: Service must depend on domain IRepository interfaces, not PrismaClient, Controller, or concrete Repository.`);
      }
    }

    if (!isTest && isController) {
      if (/^\s*import\b.*from\s+["'][^"']*\/service\//.test(line)) {
        violations.push(`${n}: Controller must invoke UseCase, not bypass it to Service.`);
      }
      if (/^\s*import\b.*(calculationHelper|currencyHelper)/.test(line)) {
        violations.push(`${n}: Move financial/calculation helpers out of Controller into Domain/Coordinator/UseCase.`);
      }
      if (/\bJSON\.parse\s*\(/.test(line)) {
        violations.push(`${n}: Avoid raw JSON.parse in Controller (validate via DomainObject/Factory/Joi).`);
      }
    }
  });

  if (!isTest) {
    const importLines = lines.filter(l => /^\s*import\s+/.test(l));
    const hasCategoryComment = lines.some(l => /^\s*\/\/\s+(External|Express|Prisma|Error|Helper|Middleware|Response|Type|Constant|Format|UseCase|Service|IRepository|Mapper|Repository|API|Mail|DomainObject)\b/.test(l));
    if (importLines.length >= 2 && !hasCategoryComment) {
      violations.push(`1: Missing ECB import category comments (// Error, // Helper, // Type, // Service, // DomainObject, etc.).`);
    }

    if (isController && /\bnew\s+PrismaClient\s*\(/.test(content) && !/\$disconnect\s*\(/.test(content)) {
      violations.push(`1: Controller creates PrismaClient without calling 'await prisma.$disconnect()' in finally.`);
    }
  }

  return violations;
}

export function runEcbChecksForFile(target) {
  const normalized = target.replace(/\\/g, '/');
  if (!/functions\/src\/.*\.ts$/.test(normalized) || !existsSync(target)) return [];
  const violations = checkEcbPatterns(target, readFileSync(target, 'utf8'));
  const fnRoot = normalized.split('/functions/')[0] + '/functions';
  const eslintBin = join(fnRoot, 'node_modules', '.bin', 'eslint');
  if (existsSync(eslintBin)) {
    try {
      execFileSync(eslintBin, ['--max-warnings=0', target], { cwd: fnRoot, stdio: 'pipe', encoding: 'utf8' });
    } catch (err) {
      violations.push(`ESLint failed: ${(err.stdout || err.stderr || err.message).trim()}`);
    }
  }
  return violations;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(import.meta.filename)) {
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => { raw += chunk; });
  process.stdin.on('end', () => {
    let payload = {};
    try { payload = JSON.parse(raw || '{}'); } catch { payload = {}; }

    const args = payload.toolCall?.args || payload.tool_input || {};
    const target = String(args.Path || args.TargetFile || args.path || args.file_path || '');
    const issues = runEcbChecksForFile(target);

    if (issues.length > 0) {
      process.stderr.write(`[ECB Guard Violation] ${target}:\n${issues.map(v => `  - ${v}`).join('\n')}\n`);
      process.exit(1);
    }

    process.stdout.write('{}\n');
  });
}
