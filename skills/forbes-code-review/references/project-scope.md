# Forbes target, evidence and responsibility scope

This bundle serves **Forbes Private Bank backend only**. Use it when the user explicitly selects this skill. It contains its own rules, examples and assets; no other installed skill is needed.

## 1. Confirm the requested project

Identify the repository/archive, source root, revision or file hashes, relevant local instructions, manifest/lockfile and entrypoints. The supplied reference is `forbes_private_bank_functions.zip`, root `functions/`, source `functions/src/`; inspect the actual task source again.

If the supplied target is another backend project, return **SCOPE_MISMATCH** with the selected skill, observed target and evidence. Do not produce a substantive review or implementation table and do not load another project's profile. An operation named `TransferECBAccount` inside Forbes remains a Forbes operation: determine repository identity from the source, not a business noun or provider name. Missing identity evidence is a precise unresolved scope fact, not permission to assume a different project.

Read [Forbes source profile](profile-forbes.md) for the inspected snapshot and [bounded patterns](codebase-patterns.md) for starting points. A different Forbes revision may change paths, signatures or effects; recheck them. Installed Prisma dependencies/schema do not establish operational Prisma use. The inspected runtime SQL family is MySQL2/Squel through Table/MySQLDatabase, with separate Firestore and provider families.

## 2. Source requirements and implementation evidence

The current spec determines required behavior. Applicable supplied rules determine implementation constraints. The actual port, implementation and caller determine existing contracts and whether a method can be reused. Existing code is not approval or a waiver.

Source rule IDs such as `ECBS-*` and `ECB-R*`, and original document titles, are retained solely to preserve the user's rule provenance. They do not select a target repository, add a Prisma layer, or import another project's concrete patterns. Apply the scoped Forbes clauses in `Review - Rule.md` for Table/Database and same-Domain DB/API composition; shared architecture, formatting, identity and integrity obligations remain applicable. Resolve genuinely incompatible material clauses under [authority](authority.md) and [decisions](decisions.md).

For changesets/plans, apply changed-code obligations to the affected responsibility, not every unrelated method in a touched file. Explicit snapshot reviews inspect every existing in-scope responsibility, subject to each clause's scope. In particular, the source's new-method `ManyBy` convention does not by itself require renaming an existing filtered `AllBy` method. Explicitly introduced replacement names or a naming-conformance task make the designated names enforceable. Existing filter/cardinality/return defects remain assessable.

## 3. Discover all actual Forbes roles

| Role | Discovery and contract |
|---|---|
| Controller / entrypoint | `controllers/`, route mounts in `api.ts`, scheduled/CLI/webhook triggers; frequently router modules, not Controller classes |
| UseCase | `useCases/`; `{Domain}{BusinessAction}UseCase`; verify file, export, method and caller interface separately |
| Service | `service/`; Query/Create/Update/Delete/Upsert/Import and specialized roles; classify actual I/O and algorithm ownership |
| Domain / Factory / VO / collection | Real identity, Props/raw shape, construction validation, standalone/base/subtype family and first-class collection behavior |
| Domain or API port | Narrow capability aliases/intersections and expanded generics; internal IDelegator is a different boundary |
| Repository | `repositoryv2/` plus `repository/` legacy; actual MySQL/Firestore/provider adapter rather than an invented technology suffix |
| Table / Database / Collection | SQL/query-builder and MySQLDatabase connection lifetime; distinguish Firestore Collection from Domain collection |
| Delegator / strategy factory | Every reachable issuer/subtype branch, selection, input/output, hydration, effects and compensation |
| Mapper | Explicit DB read/write, API response/request/status, HTTP or mail direction; identify identity/validation owner |
| Supporting boundary | Auth, DI factories/initializers, request/error/response, ID, storage, mail, cron and CLI when reached |

The inspected Forbes snapshot has no named Coordinator family. Do not create one or treat effectful Services/Delegators as pure Coordinators. If the actual task contains a separate pure cross-domain application helper, apply the conditional [application coordination rules](rules-application-coordination.md) to that responsibility under the actual application/Domain rules.

## 4. Locked schemas and honest coverage

Follow material local type/schema reexports through the exact lockfile-resolved `@fpb/domain-types` package, including runtime Joi formats and local extensions. Do not use live HEAD or invent a local duplicate. A missing dependency is material only when its unread behavior affects this task's conclusion/design.

Record structural inventory, full semantic reads, selected-range reads, cross-layer traces and executed checks separately. Hash-identical files may support a bounded repeated observation when equality is explicit; they are not extra independent reads or passing tests. The profile derives from a whole lexical structural scan of 2,321 application TypeScript files with deeper selected chains, including all identified Tables, repository/provider mappers and Delegator files. This is architecture evidence, not semantic/runtime approval of every file.

For whole-project scope enumerate every in-scope file and disclose unread areas. A missing material source or incomplete agreed review scope prevents a compliance conclusion. For a plan, only a material unresolved design/spec/rule fact is a blocker; an unrelated unread file is a disclosed limit.
