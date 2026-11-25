---
name: ecb-bug-fix
description: >-
  ECB Backend defect diagnosis and minimal repair workflow. Use when fixing a
  bug, failing test, or review comment in europe_chartered_bank_backend.
---

# ECB Bug Fix Workflow

Keep the repair minimal and strictly scoped to the defect—do not refactor unrelated layers or rewrite existing patterns.

## Steps
1. **Reproduce & Trace:** Capture the exact error or failing test. Trace the real execution path (`Controller -> UseCase -> Service -> DomainObject -> Repository`) and inspect callers/consumers.
2. **Isolate Root Cause:** Identify whether the fault is a domain invariant, transaction boundary, decimal/date precision bug, error-factory contract, or remote provider mismatch. Consult `ecb-new-api/references/` only for the affected layer/risk.
3. **Minimal Repair (TDD):** Add or update a focused regression test and observe it fail for the bug reason (not a compile/setup error), then apply the smallest compatible fix.
4. **Verify:** Run from `functions/`:
   - `yarn lint`
   - `yarn build`
   - Targeted `yarn test <affected-test.ts>` (inspect test setup first so no live provider/DB runs passively).
5. **Report:** State root cause, changed files, exact commands/results, and any unverified runtime paths (`NOT_RUN`/`INCONCLUSIVE`).
