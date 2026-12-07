# Output tables and field contract

## Contents

1. Project mismatch, blockers and readiness
2. Endpoint map
3. Main REST API table
4. Remarks contract
5. Infrastructure and contract trace
6. File manifest
7. Trace and test mapping

## 1. SCOPE_MISMATCH, BLOCKED and READY

First verify that the implementation target is ECB under project-scope.md. For an explicitly different backend return `Readiness: SCOPE_MISMATCH`, selected skill, supplied target and identity evidence. Stop before substantive planning, implementation tables or a change manifest. Do not reroute to a different skill.

If any material blocker remains, produce only the blocker-oriented result from spec-triage.md, plus observational evidence if useful. Do not emit the proposed implementation table for the agreed feature scope.

If ready, lead with READY, inspected source locators, target repository/ref/snapshot and resolved decisions. READY means ready for the user's review of the plan; it does not mean implementation, tests or deployment are complete.

## 2. Endpoint map

| Endpoint / trigger | Spec source | Controller + route method | Validator / params / response types | Auth / ownership | Transaction and provider boundary | Change |
|---|---|---|---|---|---|---|

Use full repository-relative exact paths. For a job/webhook-only spec, identify the real trigger and use N/A for HTTP-only columns. Do not invent an HTTP endpoint.

## 3. Main REST API table

| Step | HTTP | Endpoint | Status | No | UseCase ID | UseCase | params | UseCase method | Service / Coordinator | Service method | IRepository | Repository / API adapter | Change | Exact path(s) | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|

The sheet's original sequence is preserved in these core fields: HTTP, Endpoint, Status, No, UseCase ID, UseCase, params, UseCase method, Service, Service method, IRepository, Repository, Remarks. The extensions are Step, Change and Exact path(s).

| Field | Required meaning |
|---|---|
| Step | Local stable step key (e.g. S01); show dependencies/phases here or in Remarks |
| HTTP / Endpoint | Exact spec method/path; no invention from example or class name |
| Status | PLANNED for proposed behavior; use IMPLEMENTED only for behavior actually verified in the target code and label source-only verification |
| No | Spec UseCase ordinal if supplied; otherwise a clearly local planning ordinal |
| UseCase ID | Copy official source ID exactly; otherwise NOT_ASSIGNED, never an invented BE number |
| UseCase | Real reused/modified class or explicitly proposed new class |
| params | Exact type and relevant fields; identify new type when proposed; resolve outputs in method inventory/Remarks |
| UseCase method | Actual action or executeAction; distinguish preparation from persistence |
| Service / Coordinator | Owner of this operation; do not insert an unnecessary Coordinator |
| Service method | Existing verified signature or a proposed new/modified signature |
| IRepository | Exact narrow port and method; use — with reason for pure domain operation |
| Repository / API adapter | Concrete implementation and method when used; preserve actual path/type conventions |
| Change | Method action REUSE / MODIFY / NEW, and file action if different |
| Exact path(s) | Primary implementation owner(s), with affected UseCase/port/adapter paths available via the manifest; never only an unexpanded file key |
| Remarks | Requirement + pattern location/ref + rule + reason + contract/dependency/effect details |

Use one row per meaningful service/coordinator operation, including guards and dependencies. Avoid burying multiple operations in one prose cell. Include Domain/Factory behavior and intended output even for a pure service row with no repository.

For readability, repeated endpoint/UseCase cells may be visually grouped in Markdown, but every Step must remain unambiguous. In CSV/spreadsheet exports repeat identifiers on each row; do not use blank merged-cell meaning as data. Do not change the provided source Sheet without explicit editing authorization.

## 4. Remarks contract

Every nontrivial implementation row includes these labels:

```text
Spec: RQ-02 @ source §section/range.
Pattern: path/to/File.ts#Class.method:Lx-Ly @ ref; bounded responsibility used.
Rule: exact bundled/source rule IDs.
Why: why the inputs, domain meaning and layer boundary match this operation.
Contract: key input → output/error; pure/read/write/provider effect.
Depends: step(s), ordering and commit boundary when relevant.
```

No vague “follow current pattern” or “as existing code.” Do not invent line numbers: use a verified symbol plus ref when lines cannot be obtained. For new files, cite the existing template method/file and label the new target path as proposed. If the example has legacy violations, state which part is excluded and the compliant replacement required.

A provider or concurrency decision must cite its spec/contract evidence. Do not silently add outbox, retries, polling, idempotency keys or new states solely because those are common techniques.

## 5. Linked infrastructure and contract trace

Keep the main table at 16 columns. For each affected persistence/provider path add this table, linked by its main Step. A simple direct adapter path can use one row; split each lower hop and provider/subtype branch when their contracts/effects differ. Pure domain-only scope may mark this table N/A with evidence.

| Trace / Step | Role / provider branch | Exact path + export.method | Input → return / absence / error | Calls / data source | Mapper / identity / validation owner | Effects + DB handle / commit boundary | Change | Pattern + rule + why |
|---|---|---|---|---|---|---|---|---|

Cover the public port, concrete ECB repository, actual adapter-selection interface/factory if present, Prisma/Firestore Collection or provider client, relevant request/response/status mapper, and Factory/raw assembly. Include actual downstream return consumption and any shared-schema package ref. No unexpanded wildcard directories or file-key-only paths. Label existing versus proposed methods and file actions just as in the main table.

A private ORM/SDK/client operation may return native rows, snapshots or affected counts while the public repository returns Domain/RawData/void/another declared capability result. Record both; do not copy private results into the Domain port. Capture external reads versus writes and compensation separately. Different provider/adapter branches may have different effects.

Main Remarks still contain all six labels and link the relevant trace IDs; this companion table does not replace Pattern/Rule/Why in the main row. The exact implementation paths must also appear in the manifest. When blocked, withhold this proposed trace along with the main implementation table and manifest; observational current-code inventory is still allowed.

## 6. File-change manifest

| File | Layer | Exists at target ref? | File action | Symbols / exact change | Related Step / RQ | Pattern + rule + rationale |
|---|---|---|---|---|---|---|

List full, case-sensitive repository-relative paths. REUSE means inspected but unchanged. MODIFY means existing file changes. NEW means proposed path with an observed parent/naming convention. DELETE requires spec justification and affected-consumer analysis; never introduce unrelated deletions.

Cover every required layer/supporting file. Link actual interfaces, domain types, mapper/format directions, actual Prisma/Firestore Collection and adapter-selection interfaces/factories, shared-schema package files, supporting adapters, constructor wiring and tests where affected. Do not hide necessary changes in “etc.” or wildcard directories. Do not claim a NEW proposed file already exists.

## 7. Trace and verification

| Requirement | Source | Endpoint/Step | Implementation files | Planned verification / expected result |
|---|---|---|---|---|

Include relevant happy paths, validation/auth failures, not-found/invariant behavior, transaction rollback/commit, concurrent/replayed calls and provider outcomes as specified. Distinguish a code-inspection claim from a test planned for later. Missing behavior decisions belong in blockers, not “test TBD.”

## 8. Complete rule coverage

Include a full rule ledger/appendix with one PASS/FAIL/NA/UNKNOWN row for every canonical ID, exact design/source evidence and specific exemption or unresolved reason. Follow coverage-protocol.md and validate with rule_gate.py. A layer summary alone is insufficient. READY requires every applicable design clause satisfied; no score or acceptance threshold applies. Do not call planned verification PASSED.
