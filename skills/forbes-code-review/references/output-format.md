# Review output contract

Answer in the user's language. Use tables for parallel detail and show each affected feature/layer cluster.

## 1. Verdict and score

```text
Verdict: PASS / NEEDS_CHANGES / FAIL / INCONCLUSIVE
Wrong project: SCOPE_MISMATCH; stop before the scoring ledger
Scope: repository + base/head or snapshot + feature
Score: N/100 (final) OR INCONCLUSIVE — assessed-criteria interval L–U/100
Evidence: verified P points, exempt N points, unknown U points
Coverage: X/Y in-scope files semantically reviewed; structural-only/range-only files and missing dependencies disclosed
Profile: Forbes + archive root + persistence/provider families + locked schema refs
```

The partial interval is NOT a whole-PR score. A proven blocker can yield FAIL while the numeric assessment remains INCONCLUSIVE.

## 2. Layer summary

| Layer / group | Files reviewed / in scope | Verified | Exempt | Lost | Unknown | Result |
|---|---|---:|---:|---:|---:|---|
| Every fixed group | actual counts | | | | | PASS / FAIL / NA / UNKNOWN |

Keep Controller, UseCase, Service, Domain, IRepository, Repository/Table/Database, Delegator and API Repository identifiable. Show cross-cutting groups separately. Show explicit Table/Database/Firestore Collection subrows under the DBRepository group and selection/branch-contract rows under the Delegator group; retain mapping-direction and supporting-layer coverage when present. Do not merge their missing evidence into a generic Repository PASS or invent new score weights.

## 3. File coverage

| Feature cluster | Layer | Exact file + symbol | Changed/context/snapshot | Read depth / trace | Rules checked | Status / finding IDs |
|---|---|---|---|---|---|---|

For nontrivial persistence/provider paths also show the actual chain:

| Operation / branch | Public port contract | Adapter / Delegator | Table / Collection / client | Mapper → Factory / identity | Result / absence | Effects / transaction owner | Exact source locators |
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
