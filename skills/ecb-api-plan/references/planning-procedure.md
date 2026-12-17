# Spec to implementation table

## Contents

1. Inputs
2. Repository investigation
3. Contract and reuse inventory
4. Rule check and readiness
5. Table construction and self-review

## 1. Inputs

Record the requested feature cluster and every provided spec. Read linked documents when accessible, preserving task IDs, endpoints, DTO fields, state names and acceptance criteria. Use local project attachments directly when provided. An inaccessible private document is an access blocker when its contents are necessary.

Use requirement keys RQ-01 etc. only as local trace IDs. Distinguish customer requirements from suggested improvements. Do not turn incidental comments or a different product's example into binding behavior.

Fix the target repository and ref. Do not assume develop is the desired implementation branch merely because it is the default. A user-supplied snapshot is valid; record its identity and limits. If target ambiguity changes method availability or architecture, ask after investigating available context.

## 2. Repository investigation

Verify ECB identity with project-scope.md before planning; a different backend returns SCOPE_MISMATCH without an implementation table. Read applicable instructions, package/lock/tsconfig conventions and actual entrypoints; resolve multiple ECB source roots. Then inspect the affected routes, UseCases, services, domain contracts, repositories and tests. Search before proposing new names. Favor a few exact relevant siblings over a superficial survey.

For each close pattern, record the responsibility it demonstrates, exact file/symbol/lines/ref, relevant rule and any known noncompliant parts. “Same folder” or “similar feature” is not a sufficient reason. Do not classify a whole file as approved based on one good method.

A bounded pattern may be useful even if another part of that file is legacy. Do not copy the violating part. If a new architectural abstraction needs an exception and no source authorizes it, expose the decision as a blocker.

## 3. Contract and reuse inventory

| Capability needed | Existing symbol + exact signature | Input/output/error semantics | Path + ref | Evidence and limits | Decision |
|---|---|---|---|---|---|
| Derived from RQ | Verified symbol or no suitable symbol found | Actual types/domain meaning | Exact existing location | Why it fits or differs | REUSE / MODIFY / NEW |

REUSE means no implementation change to that method. MODIFY means an existing method/file must change; inspect all affected callers. NEW means the method/file is proposed and does not yet exist. A NEW method inside an existing file requires MODIFY for that file in the file manifest. Use separate method and file actions where needed.

Verify permissions, null/undefined/not-found behavior, domain RawDataType versus provider payload, currency/rounding, ordering, errors, sync/async behavior, and side effects before reusing a method. A signature match alone is insufficient.

For a new method, propose the minimal signature/types dictated by the spec and the existing layer boundary. Follow a verified file/naming pattern. Do not invent domain entities to make a table look complete.

## 4. Rule check and readiness

Read every canonical rule card in full and follow [complete coverage](coverage-protocol.md); do not select only familiar layers. Initialize one ledger row per canonical rule. Assess all applicable clauses against the proposed design. Every proven violation must be corrected before READY. Missing optional Specs/ADR/BDD/C4 artifacts are not blockers; use ordinary task/spec locators. Read [contract context](contract-context.md) for adopted-versus-proposed limits.

Check the prospective entrypoint → UseCase → optional Coordinator → Service → domain/port → concrete adapter trace. Follow actual ECB Prisma/Firestore Collection, adapter-selection branches, API client/request/response mapping and shared-schema dependencies using infrastructure-boundaries.md. Do not invent missing intermediate layers or mistake effectful adapters for pure Coordinators.

- Keep request transport validation/auth/response/DI at the established boundary.
- Prepare domain objects through the applicable services and domain behaviors.
- Execute persistence through service/port contracts; keep infrastructure types where permitted.
- Prove actual transaction ownership/commit boundary and provider effect ordering.
- Check whether the spec defines enough to decide failure, pending/unknown, retry, concurrency and monetary behavior when applicable.
- Apply relevant exact formatting/naming rules to the affected responsibility, including command phase comments and changed constructor contracts when applicable. A symbol-only rename does not authorize normalizing unrelated methods, imports, comments or wiring merely because the file becomes modified. Still trace every affected consumer and any material behavior exposed by the change.
- Resolve applicable rule conflicts with cited source scope/explicit decision, not silent precedence.

Use the blocker table if material facts remain unresolved. Do not generate a full implementation plan with “[TBD]” inserted for an unresolved requirement.

## 5. Table construction and self-review

Write tables from the spec and verified inventory, not from generic architecture prose. Keep the 16-column main table; show execution dependencies and use local Step keys to link a per-hop infrastructure/contract table. Record return, absence, identity, validation, connection and effect boundaries explicitly; a generic repository cell is insufficient for a mixed-source path. A ready plan need not create every layer.

Ensure the manifest enumerates controller route/format/types, UseCase/Outputs, coordinator when needed, services, domain/Factory/Format/Collection, narrow interfaces, Prisma/Firestore/API adapters, all affected mapper directions, Prisma bootstrap/Firestore Collection and adapter-selection interfaces/factories, auth/ID/mail/storage boundaries, runtime wiring, shared-package schemas, schema/migration/config and tests ONLY where affected. Explain why a layer is unchanged or inapplicable.

Specify tests and acceptance evidence as planned checks, not executed results. Follow the actual testing pattern and commands discovered in the project. Do not prescribe global test rewrites or missing tools as requirements.

During self-review, if a table row reveals an unresolved material fact, return BLOCKED output. Once READY is justified, deliver the table without another approval gate.

## Complete rule ledger

Attach the full rule ledger/appendix to the ready plan and run rule_gate.py validate before claiming READY. PASS describes a supported design, not executed implementation. Record planned checks as PLANNED, with their expected result and responsibility. If a relevant rule or requirement remains unresolved, return BLOCKED; do not omit its row. No points or weighted rubric apply.

## Integration-aware scope

Record the target branch/base and the exact contracts/dependency revisions inspected. When work is stacked on another branch, account for the base's current data shapes and existing generic capabilities before proposing new files or methods. Plan regression checks for automatically merged callers, mocks and list/detail parity where applicable. Planned checks are not executed evidence and do not authorize merge, rebase, commit or push.
