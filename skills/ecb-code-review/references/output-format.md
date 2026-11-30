# Review output contract

Answer in the user's language. Use tables for parallel detail and show each affected feature/layer cluster.

## 0. Project mismatch

For an explicitly different implementation target, return `Scope status: SCOPE_MISMATCH`, the selected skill, supplied project and exact identity evidence. State the scope correction needed. Do not continue review, invoke the scorer or output a numeric assessment.

## 1. Verdict and score

```text
Verdict: PASS / NEEDS_CHANGES / FAIL / INCONCLUSIVE
Scope: repository + base/head or snapshot + feature
Score: N/100 (final) OR INCONCLUSIVE — assessed-criteria interval L–U/100
Evidence: verified P points, exempt N points, unknown U points
Coverage: X/Y in-scope files semantically reviewed; structural-only/range-only files and missing dependencies disclosed
Profile: ECB + selected archive root + persistence/provider families + locked schema refs
```

The partial interval is NOT a whole-PR score. A proven blocker can yield FAIL while the numeric assessment remains INCONCLUSIVE.

## 2. Layer summary

| Layer / group | Files reviewed / in scope | Verified | Exempt | Lost | Unknown | Result |
|---|---|---:|---:|---:|---:|---|
| Every fixed group | actual counts | | | | | PASS / FAIL / NA / UNKNOWN |

Keep Controller, UseCase, Coordinator, Service, Domain, IRepository, DB Repository and API Repository identifiable. Show cross-cutting groups separately. Within existing score groups show actual Prisma/Firestore Collection, adapter-selection, mapping-direction and supporting-layer coverage when present in the selected ECB source. Do not merge their missing evidence into a generic Repository PASS or invent new score weights.

## 3. File coverage

| Feature cluster | Layer | Exact file + symbol | Changed/context/snapshot | Read depth / trace | Rules checked | Status / finding IDs |
|---|---|---|---|---|---|---|

For nontrivial persistence/provider paths also show the actual chain:

| Operation / branch | Public port contract | Concrete ECB adapter | Prisma / Firestore Collection / client | Mapper → Factory / identity | Result / absence | Effects / transaction owner | Exact source locators |
|---|---|---|---|---|---|---|---|

Keep each provider branch visible. Distinguish observed existing contracts from normative findings; no full-file approval from a valid isolated method.

## 4. Findings by feature and layer

| ID | Severity | Path:lines / symbol | Rule + source | Demonstrated violation and impact | Required correction | Criterion / deduction |
|---|---|---|---|---|---|---|

Give before/after TypeScript examples for nontrivial layer/contract corrections, labeled schematic if not verified code. Show one deduction per criterion; further findings say “included in criterion deduction.”

## 5. Spec and verification coverage

| Requirement | Source locator | Path(s) / behavior | Evidence | Status |
|---|---|---|---|---|

| Check | Exact command or inspected evidence | Ref | Outcome | Limit |
|---|---|---|---|---|
| Actual check | actual command only | head | PASSED / FAILED / NOT_RUN / UNAVAILABLE | what remains unknown |

## 6. Blockers / questions

| ID | Type | Missing/conflicting fact | Evidence | Effect on result | Exact question |
|---|---|---|---|---|---|

Finish with concrete remediation in the relevant layer. Merge, deploy and external messages require separate authorization. A review does not guarantee production correctness.
