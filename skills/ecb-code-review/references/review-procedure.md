# Review by feature cluster and layer

## Contents

1. Scope and intake
2. Coverage inventory
3. Layer passes
4. Findings and checks
5. Completion

## 1. Scope and intake

Read the request, relevant supplied specs, applicable project instructions and full changed-file inventory. Record base/head. For a PR, retrieve all paginated changed-file entries and necessary full files, not only truncated hunks. Preserve unrelated local work.

Verify ECB identity and select its root using project-scope.md; return SCOPE_MISMATCH before substantive review/scoring for a different backend. Record actual runtime mechanisms and dependency refs. Use snapshot mode for a ZIP without VCS/diff unless a changed-file manifest is provided. Never infer changed files from timestamps. Use snippet mode for partial code and avoid whole-PR readiness claims.

Extract requirements RQ-01, RQ-02, etc. with exact locators and observable outcomes. These are report-local keys, not official task IDs. Identify authorization, money, retries, state transitions, concurrency and provider contracts as applicable.

## 2. Coverage inventory

Trace each affected endpoint/job/webhook through its calls. Find reusable methods using repository search and close siblings. Follow changed signatures into their callers and consumers.

| Cluster | Layer | Exact file | Symbols | Changed/context | Rules | Read depth | Review state |
|---|---|---|---|---|---|---|---|
| Feature | Actual responsibility | verified path | actual symbol | Changed/context/snapshot | applicable IDs | STRUCTURE_ONLY / FULL_READ / SELECTED_RANGES; traced/checked separately | REVIEWED / PARTIAL / UNAVAILABLE |

List EVERY in-scope file. Directory-level entries do not count as file coverage. Include routing, DTO/validator, UseCase/Outputs, Coordinator, Services, Domain/Factory/Props/Format/Collection, ports, DB/API adapters/mappers, Prisma bootstrap/Firestore Collection and adapter-selection branches, request/mail mappers, auth/ID/mail/storage adapters, entrypoint wiring, schema/migration/config and tests when affected. Do not require a file for a layer the feature does not need.

Record locked shared-schema source coverage and local overrides when material. Do not claim a file fully reviewed from an inventory/hash/search; disclose unreviewed in-scope files and their effect on completeness.

Review coupled files as a cluster (e.g. domain + factory + format + mapper), retaining per-file rows. Record downstream consumers of shared-contract changes.

## 3. Layer passes

For each applicable layer:
1. Read its rule reference, exceptions and conflicts.
2. Inspect every mapped file and record PASS / FAIL / NA / UNKNOWN with evidence.
3. Check ownership, input/output and error contracts against adjacent layers.
4. Identify current-code patterns and counterexamples for the exact responsibility.
5. Close a file row only when all applicable checks are accounted for.

Trace request validation → principal/ownership → preparation → domain invariant/state change → persistence → commit → external effects → response, including failure/replay/cancellation branches. Trace the full transaction callback, actual ECB Prisma/Firestore handles, each provider branch and return consumer; await/Promise.all alone does not commit. Apply infrastructure-boundaries.md and distinguish lower infrastructure return values from the Domain-port result.

Independent reviewers may handle bounded clusters at the same ref using the same rule pack. Consolidate evidence, never average scores. Serial passes are valid.

## 4. Findings and checks

Each finding supplies demonstrated condition, rule or CODE_DEFECT, location, trigger/impact, severity, primary scoring criterion, smallest compliant correction, and an example when useful.

P0: immediate critical compromise/data destruction. P1: material security/money correctness, unrecoverable external effect or essential broken behavior. P2: proven correctness/architecture violation. P3: precise convention/documentation violation. Strictness does not justify escalating cosmetic findings; any failed criterion prevents PASS.

Missing tests and tests not run are distinct. Missing evidence does not prove failure. Run useful existing checks appropriate to access/scope; avoid deployment, shared-data changes and live provider calls. A read-only review does not create project code/tests. Record exact command/ref/outcome and limitations.

## 5. Completion

Use the output contract and fixed scorer. Account for every scoped file, support every failure, justify every exemption and disclose every unreviewed dependency. Tie the result to scope/ref. Material unresolved spec/rule/source questions prevent a final score; complete the useful review and state what would finish it.
