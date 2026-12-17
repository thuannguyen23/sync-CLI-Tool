# Review by feature and layer

## 1. Establish the exact scope

Read the request, relevant supplied specs and applicable project instructions. Verify ECB identity, actual source root, base/head or snapshot, runtime families and locked schema dependencies using project-scope.md. Return SCOPE_MISMATCH for an explicitly different target. Inspect accessible identity evidence before asking a missing-scope question.

For a PR, retrieve every paginated changed-file entry and necessary full files; truncated hunks are insufficient. A ZIP without a diff is a snapshot, not evidence of changed files. Do not infer change history from timestamps. Preserve unrelated user work. Keep snippet-only conclusions bounded.

Extract local requirements RQ-01 etc. with source locators and observable outcomes. Preserve accepted versus draft status and official identifiers exactly. Source format does not determine authority.

## 2. Read all rules and inventory every affected file

Follow coverage-protocol.md before drawing a conclusion. Read **every canonical rule card**, including source/conflict notes, and initialize the complete ledger. For each rule determine its actual applicability after reading, not from a layer-name guess.

| Cluster | Actual layer | Exact file + symbols | Changed/context/snapshot | Applicable rules | Read depth / trace | State |
|---|---|---|---|---|---|---|
| Feature | Verified responsibility | Exact source path | Proven scope role | Canonical IDs | FULL_READ / PARTIAL / UNAVAILABLE; tracing separately | REVIEWED / PARTIAL / UNAVAILABLE |

List every in-scope file individually, including necessary unchanged callers/contracts, tests and supporting boundaries. A directory, hash or search result is not semantic review. Trace changed signatures into all material consumers. Do not manufacture unused layers or files.

## 3. Perform distinct layer and boundary passes

Review each feature through Controller/entrypoint, UseCase, actual coordination/strategy, Service, Domain/Factory/collection/VO, port, Repository, mapper and lower infrastructure as present. Keep Prisma/Firestore handles, pure Coordinators, adapter-selection and provider branches visible. Use infrastructure-boundaries.md and critical-checks.md as navigation back to canonical cards.

Trace validation → principal/ownership → queries/preparation → invariants/state transitions → persistence → actual commit → provider effects → response, including failures/replay/cancellation. Expand generics, inherited implementations, all reachable provider/environment branches, schema reexports, real connection/transaction handles and downstream return consumers. Classify I/O by actual effect, not method suffix.

For each card, assess all applicable clauses across every mapped file. One failed clause makes FAIL; an unresolved material clause makes UNKNOWN unless another clause already fails. Justify NA with scope evidence. A passing representative method cannot certify another unread implementation.

Independent agents may cover disjoint feature clusters using the same ref and complete rule inventory. Consolidate their exact evidence and fill one ledger; do not substitute a vote or averaged result for missing coverage.

## 4. Findings and verification

Record one finding per demonstrated root cause with every violated canonical rule, exact source/line/symbol, condition, impact, origin and smallest compliant correction. Preserve all affected locations. Separate introduced, exposed/relied-upon legacy, unrelated legacy and undetermined origin. Use examples only when they clarify the fix; label schematic code.

Severity expresses impact: P0 immediate critical compromise/data loss; P1 material security/money/essential-behavior failure; P2 other proven correctness/architecture violation; P3 precise convention/documentation violation. **Any proven applicable violation prevents COMPLIANT, including P3.** Do not inflate severity to make a rule matter.

Run appropriate existing targeted checks when necessary and feasible. Record actual command/ref/output. Missing tests, unrun tests, failed tests, irrelevant tests and planned tests are different. Read-only review does not authorize application changes, shared-data mutation, deployment or live provider actions. Inspect source without executing runtime entrypoints as a shortcut.

## 5. Complete and report

Fill every canonical rule row, requirement row, file row and necessary check. Validate the ledger using rule_gate.py; repair invalid structure and disclose all semantic/evidence limitations. Report NON_COMPLIANT for any proven violation even if other work remains; otherwise INCONCLUSIVE for material unknowns/incomplete scope; COMPLIANT only after complete evidence. No numeric grade or percentage is used.

Follow output-format.md. Keep the full ledger available; a layer summary alone is incomplete. Missing optional Specs/ADR/BDD/C4 artifacts do not prevent a scoped conclusion. Production/merge approval is outside the review result.

## Merge and working-tree scope

Record the verified base/head and included index/working-tree changes. During a merge, inspect both the manually resolved conflicts and automatically merged code, including changed callers, dependency revisions, mocks and endpoint examples. No remaining conflict markers proves only syntactic resolution. Compare against the intended base, preserve unrelated edits, and recheck contracts such as list/detail projections after integration. This procedure does not authorize merge, rebase, commit or push.
