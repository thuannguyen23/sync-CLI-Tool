# ECB Backend — Shared Project Rules (Antigravity, Codex & OpenCode)

Stack: Firebase Functions v2 + Express, TypeScript strict, Node 24, Prisma/MySQL. Application root is `functions/`.

## Verification Commands (run from `functions/`)
- Lint & Node check: `yarn --cwd functions lint`
- Typecheck & build: `yarn --cwd functions build`
- Targeted tests: `yarn --cwd functions test <path/to/test.ts>`

## Hard Boundaries (NEVER)
- NEVER run `use:*`, `db:migrate`, `db:seed`, `deploy*`, `serve*`, `secrets:set`, or live banking/crypto provider calls without explicit user authorization.
- NEVER invent `BaseRepository`, `AppException`, `PolicyViolationError`, response-interceptor frameworks, or extra layers merely to match a diagram.
- NEVER expose `.env`, service-account JSON, tokens, passwords, `*IdOnAPI`, card/KYC data, or PII.
- NEVER claim PASS without fresh command output on the current diff; missing specs or checks are `INCONCLUSIVE` / `NOT_RUN`.

## Non-Negotiable Code & Architecture Invariants
- **Sibling & Provenance Check:** Inspect 2–3 nearest implementations in the same bounded context plus callers and tests before adding files/classes. Separate task specs, active ECB rules, legacy debt, and suggestions.
- **Control Flow & Strict TS:** NO `else` / `else if` (use guard clauses + early return/throw). Separate logical steps with blank lines. NO `Partial<T>` (production or tests) and NO `as never`. Use `| undefined` / `| null` instead of `?:` when key must exist.
- **Naming & Imports:** Verb-first functions (`getUserById`), **Object-First** variables (`loanRequestApproved`, NEVER `approvedLoanRequest`), alphabetical enum keys (never renumber error IDs). Use relative paths (no `@/`) and `// Category` import comments sorted A→Z.
- **Financial, Error & TX Safety:** Use `addByDecimal`/`minusByDecimal`/`timesByDecimal`/`divideByDecimal` (`calculationHelper.ts`), `roundByDecimal`, and `datetimeHelper.ts`. Use `ClientErrorFactory`, `ServerErrorFactory`, `ErrorId.type.ts`, and `createResponse.ts`. NEVER invoke remote banking/crypto APIs inside a Prisma `$transaction`. Separate `await` and `return` onto two lines in Services.

## Layer Scope, Compaction Recovery & Skills
- Directory-scoped `functions/src/<layer>/AGENTS.md` files carry exact per-layer constraints across Antigravity, Codex, and OpenCode.
- For multi-step tasks, keep a disk checkpoint in `.agents/work/<TASK-ID>.md` (`.agents/templates/task-record.md`) and re-read it after context compaction.

| Task | Skill (`.agents/skills/`) |
|---|---|
| New API or refactor | `ecb-new-api` (loads exact layer & test blueprints from `references/`) |
| Bug fix / test failure | `ecb-bug-fix` |
| PR, diff, or layer review | `ecb-review` (loads 10 Critical Gates + S1–S13 safety checks) |
| Rebuild diverged branch | `ecb-git-branch-v2` |
