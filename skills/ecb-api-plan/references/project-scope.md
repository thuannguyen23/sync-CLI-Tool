# ECB scope and source selection

This bundle supports **Europe Chartered Bank backend only**. Use it when the user explicitly selects its skill name. All rules, examples and templates needed by this skill live in this directory; never load a different project's skill or profile to complete an ECB task.

## Contents

1. Project identity and mismatch
2. Source variants
3. Rule applicability
4. Actual ECB responsibilities
5. Shared schemas and evidence depth

## 1. Verify project identity first

Check the user's designated target, archive/repository identity, package metadata, entrypoints and source paths. An ECB adapter calling an external banking/provider system does not change the target project. A provider name, source-document title, or an example spreadsheet is not project identity.

If the supplied implementation target is a different backend, return **SCOPE_MISMATCH** with the selected skill, supplied target and exact evidence. For review, do not score or perform a substantive review. For planning, do not produce an implementation table or change manifest. State the needed scope correction and stop; do not switch profiles or invoke another skill automatically. An explicit user selection does not transform a different project's source into ECB source.

If project identity is missing, inspect accessible context first. Ask only for the smallest missing identity when it prevents the requested work. Once ECB is established, proceed without an extra permission gate.

## 2. Keep ECB source variants separate

Record repository, archive SHA or commit, root inside the archive, source root, package/lockfile, relevant instructions, actual persistence/provider capabilities and entrypoints. Read [ECB evidence](profile-ecb.md), then reopen the affected task files.

The supplied `europe_chartered_bank_backend.zip` contains two different roots: `functions/` and `europe_chartered_bank_backend/functions/`. Their all-file comparison contains 2,873 identical files, 300 different common files, 186 outer-only and five nested-only files. Do not synthesize a hybrid method set or choose by timestamp, package version or folder position.

During an audit, compare both roots separately when both are in scope. For a plan, unresolved root choice is a blocker when it changes the required contracts or paths. A task that explicitly selects one root needs no repeated confirmation.

## 3. Apply the requirement to the right responsibility

Separate the task's required behavior, applicable engineering clause, and observed implementation. Current code proves paths, types and effects; it does not waive an applicable rule. Record a pattern as observed, bounded reusable responsibility, or counterexample/conflict.

Apply Prisma-specific requirements to a Prisma adapter and provider ResponseMapper rules to that mapping direction. Source documents containing other-project examples contribute only a demonstrably applicable common rule; they are not ECB method/path templates or automatic architecture exceptions. Preserve exact source IDs for traceability without importing foreign architecture.

For a changeset/plan, apply changed-code obligations to the affected responsibility, not unrelated methods in a touched file. A rename still requires every relevant contract, caller and test double to agree. A full snapshot review assesses existing in-scope behavior subject to each clause's explicit applicability. In particular, the source's new-method `Many` clause is not a wholesale legacy `AllBy` rename mandate; existing behavioral defects remain assessable. See [decisions](decisions.md), especially DEC-QUERY-NAMING and DEC-ERROR-TRANSLATION.

If genuinely incompatible requirements govern a material decision, expose both locators under [authority](authority.md). Resolve source-scope differences before declaring a blocker or deduction.

## 4. Discover actual ECB layers and names

| Responsibility | ECB discovery rule |
|---|---|
| Controller / entrypoint | `controller/`, route mounts in `api.ts`, or the real cron/webhook/CLI trigger. Many controllers export router modules, not a Controller class. |
| UseCase | `useCase/`; `{Domain}{BusinessAction}UseCase`, named Parameters/Outputs and verified caller interface. Query-only work needs no artificial execute phase. |
| Coordinator | Pure cross-object responsibility where justified; observed in `service/` and `useCase/`. Check exact outputs and existing introduction rules. |
| Service | `service/`; Query/Create/Update/Delete/Upsert and verified specialized families. Inspect I/O and domain algorithm ownership, not suffix alone. |
| Domain / Factory / collection / VO | Exact identity, Props/raw shape, construction schema, existing base/subtype/standalone family and behavior. Do not invent a universal superclass, getter or unused repository. |
| Domain port | Expand generic/alias/intersection capabilities and caller-facing IService/IUseCase contracts. Framework handles remain below business ports. |
| DB adapter / Mapper | Existing `repository/` paths, usually `*MySQLPrisma` plus source-specific mapper; retain verified Firestore/specialized adapters. Do not add an unobserved intermediate storage layer. |
| API adapter / client | Follow actual provider port, private client, selection factory, response/request conversion and every reachable provider branch. |
| Supporting infrastructure | Prisma bootstrap/client, Firestore Collection, auth, ID/mail/storage, request/response/error, DI factory/container and locked shared schemas when reached. |

Use the nearest compliant sibling in the selected ECB tree. Verify exact path, case, exported symbol and method independently. A similarly named method with different provider/state/permission coverage is not REUSE.

## 5. Follow shared schemas and report reading depth

Local `@ecb/domain-types` imports may reexport runtime Joi formats as well as types. Follow package exports to the exact lockfile-resolved commit when schema behavior matters; inspect local overrides/extensions. Do not substitute package HEAD or duplicate a shared definition locally without a design reason. Unavailable material contracts are UNKNOWN/blockers; unrelated unread dependency files are disclosed limits, not automatic blockers.

Record STRUCTURE_ONLY, FULL_READ, SELECTED_RANGES, cross-layer tracing and executed checks separately. Search, import inventory, byte equality and reading a test are not semantic completion or a passing test. Enumerate every in-scope file and disclose omissions.

The bundled ECB profile draws on structural inventory of 5,379 TypeScript files across the two source roots and bounded deep reads, including all identified Coordinator instances by direct read or byte equality. It is discovery evidence, not whole-code runtime approval. Recheck actual source for every task.
