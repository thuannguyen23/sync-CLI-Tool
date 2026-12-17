# Forbes rules: Repository ports, persistence and mapping

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-A10` — Keep repository ports segregated and documented
- `ECBS-E1` — Name and place DB adapters and mappers precisely
- `ECBS-E5` — Mark mapping and validation where they occur
- `ECBS-E2` — Preserve query cardinality and write contracts
- `ECBS-E3` — Bind every repository to the intended client
- `ECBS-E4` — Repository translates and persists; Domain decides
- `S2` — Keep DB and provider responsibilities explicit
- `ECB-R074` — Keep upsert meaning consistent across layers
- `ECB-R075` — Specify batch and empty-input behavior
- `ECB-R076` — Keep absence distinct from failure
- `ECB-R077` — Preserve schema lifecycle and history

<!-- rule:ECBS-A10 -->
## ECBS-A10 — Keep repository ports segregated and documented

**Applies when:** A Domain repository interface or capability group is defined, changed or inspected in scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R067`; `ECB-R073`.

**Requirement:**

The Domain repository interface file declares method capabilities, Service-specific capability groups, then the combined default repository interface. Preserve the five-line JSDoc `Methods`, `Service`, `Repository` blocks and Query/Create/Update/Delete method-group comments for applicable capabilities. A Service injects its narrow interface, not the full repository merely for convenience. Ports contain Domain names/types; no Prisma.TransactionClient, Prisma filters or provider HTTP payloads. The domain .mdc also requires the IDomainObjectRepository base contract, while the archive illustrates intersected capability types. Verify and preserve the actual base capabilities instead of inventing a syntactic extends clause for a nonexistent type; resolve a material contract difference.

```ts
/**
 *
 * Methods
 *
 */
// Query
export type IAccountFindById = {
  findById: (id: string) => Promise<Account | undefined>;
};
// Update
export type IAccountUpdate = {
  update: (account: Account) => Promise<void>;
};
/**
 *
 * Service
 *
 */
export type IAccountQueryRepository = IAccountFindById;
export type IAccountUpdateRepository = IAccountUpdate;
/**
 *
 * Repository
 *
 */
type IAccountRepository = IAccountQueryRepository & IAccountUpdateRepository;
export default IAccountRepository;
```

**Schematic before:** one Domain interface leaking SQL driver fields and a connection handle. **After:** the domain capability contract above. Add Create/Delete groups only when those capabilities exist; this is not authority to invent unused endpoints.

**Session clarification (user-confirmed coding conventions, 2026-12-17):**

Before declaring a new capability signature, inspect existing generic interfaces such as IFindRawAll/IFindRawById and reuse them when exported and semantically compatible. These names are discovery examples, not instructions to invent missing exports or change established absence/return contracts.

**Evidence:** Actual base/capabilities, narrow consumer interfaces, framework-independent signatures and exact Methods/Service/Repository JSDoc.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A10; `ECB_PROJECT_RULEBOOK.md`, ECB-R067, lines 1957–1984; `ECB_PROJECT_RULEBOOK.md`, ECB-R073, lines 2148–2178.
<!-- endrule:ECBS-A10 -->

<!-- rule:ECBS-E1 -->
## ECBS-E1 — Name and place DB adapters and mappers precisely

**Applies when:** A DB adapter or DB read/write Mapper is in scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-05-db`; `ECB-R069`.

**Requirement:**

Use the [Forbes project scope](project-scope.md). Preserve verified `{DomainName}MySQL` and the corresponding Table/Database responsibilities; Firestore and specialized adapters retain their actual names. For the Forbes Table/Database architecture, place DB-to-Domain mapping in the Repository-side `mapper` directory and name the Mapper `{DomainObjectName}{DBInfrastructureName}Mapper`, for example `CryptoCurrencyTradeFeeRateMySQLMapper`. Table/Database own DB access; the Mapper owns structural conversion. Determine exact path, case, export and implemented capability from the task source. Do not introduce Prisma because it appears in a dependency manifest. Original Prisma-specific file names in source documents are technology-scoped provenance, not the Forbes template.

Mapper has no DB/provider I/O, workflow, error-selection business policy or persistence. Its output follows the conversion direction: DB row → Props/raw/intermediate and Domain → persistence parameters are different operations. See [infrastructure passes](infrastructure-boundaries.md). Naming describes the role and technology, not a mandate that every concrete class ends in Repository.

The archive's Mapper import-placement prose disagrees with its displayed Prisma → Type → Mapper → IRepository → DomainObject list. Keep deterministic actual grouping and resolve the affected convention rather than calling both orders mandatory.

**Session clarification (user-confirmed coding conventions, 2026-12-17):**

Do not put record-existence guards, authorization, context-dependent error selection or repeated full-object validation into a structural Mapper. Retain necessary boundary conversion/type checks; establish missing-record behavior in the existing Repository/QueryService owner and construction invariants in the appropriate Factory. Multiple validation passes need distinct responsibilities, not identical checks copied into every layer. Keep Table methods focused on SQL access; place contextual existence/eligibility decisions in the established Repository/Service owner. Reuse a compatible selectAll instead of adding an Admin-only twin with no distinct SQL contract. Do not add catch-and-rethrow/log-and-rethrow blocks without a meaningful translation, recovery or resource boundary; use the existing error mechanism and preserve the cause.

**Evidence:** Actual runtime storage family, class/path/case, mapper conversion direction and absence of mapper I/O or workflow.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E1; `repository-layer.mdc`, required-files/implementation-pattern, lines 22–30; `Review - Rule.md`, lines 284–292; `ECB_PROJECT_RULEBOOK.md`, ECB-R069, lines 2015–2051.
<!-- endrule:ECBS-E1 -->

<!-- rule:ECBS-E5 -->
## ECBS-E5 — Mark mapping and validation where they occur

**Applies when:** Repository queries map/validate data or offer raw and Domain variants for the same criteria.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R070`.

**Requirement:**

For affected raw/domain query methods that map a row and validate it, preserve inline `// Mapper` before `Mapper.rowToProps(row)` and `// Validate` before `Factory.validate(id, props)`. Raw queries return the declared domain raw shape without constructing an Entity merely to serialize it again. Domain queries wrap the same mapped/validated data through Factory.

```ts
// Schematic Forbes MySQL shape; not claimed as an existing method.
// A Table may already return mapped raw data.
const raw = await this.accountsTable.selectById(id);
if (!raw) return undefined; // only if this port permits ordinary absence

// Validate
AccountFactory.validate(raw.id, raw.props);
return raw;
```

Inspect the actual Table/Repository mapping call and put `// Mapper` where conversion occurs; put `// Validate` where the applicable Factory validation occurs. Do not double-map a Table result that is already raw/flattened/intermediate. This schematic validation signature is not a claim that every Forbes Factory accepts two arguments: verify identity and Props ownership in the actual Factory. Raw queries do not construct an Entity merely to serialize it. Outbound DB mappers return persistence parameters; provider ResponseMapper has its separate incremental Props-only rule `OB-05-api`. Legacy direct-Domain mapping is an observation to assess, not a blanket new-code exemption. Never add fake comment blocks where operations do not occur.

When both `findRaw...` and `find...` exist for the same criteria, define `findRaw...` first as the primitive operation. Have `find...` reuse that method and convert its result through the Factory into the DomainObject or first-class collection. Do not implement the infrastructure query twice. Preserve the same criteria, identity, absence/error behavior, validation and bound transaction client; do not add a second fetch merely to construct the Domain. This rule does not require inventing an unused raw counterpart for every query.

**Session clarification (user-confirmed coding conventions, 2026-12-17):**

When list and detail return the same item contract, reuse the verified per-item mapping/construction path so detail cannot silently retain an older parent-only shape. A private createRawData method is one established pattern to inspect, not a mandatory new wrapper. Preserve nullable nested values, validation, masking, ownership and identity; compare list items with matching details. Batch related-record lookup when supported instead of introducing a fetch per row. Do not hydrate a full Entity solely to validate a smaller read projection; preserve necessary VO invariants where the contract actually uses VOs.

For Repository `*MySQL.ts` collection-to-result mapping under this session's coding convention, prefer reduce over introducing map. Keep this preference scoped to repository result construction; it does not ban map in Tables, helpers, provider adapters or unrelated existing code. Do not replace native Prisma filtering/batch queries with in-memory reductions, and do not perform broad mechanical rewrites outside the authorized diff.

**Evidence:** Mapper/Validate locations, declared raw identity/Props and same-criteria find-to-findRaw delegation with one infrastructure query implementation.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E5; `Review - Rule.md`, lines 263–279; `ECB_PROJECT_RULEBOOK.md`, ECB-R070, lines 2052–2077.
<!-- endrule:ECBS-E5 -->

<!-- rule:ECBS-E2 -->
## ECBS-E2 — Preserve query cardinality and write contracts

**Applies when:** A repository/Service query or persistence port declares input, result, cardinality or criteria.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R071`; `ECB-R072`; `GANO-R09`; `GANO-R18`.

**Requirement:**

Use this matrix for repository and Service queries; absence semantics remain an explicit part of each singular contract.

| Method | Declared result |
|---|---|
| `findAll` | First-class Domain collection; unfiltered |
| `findRawAll` | Domain RawDataType array; unfiltered |
| `findBy...` | One DomainObject, with explicit absence contract |
| `findRawBy...` | One Domain RawDataType, with explicit absence contract |
| `findManyBy...` | First-class collection matching criteria |
| `findRawManyBy...` | Domain RawDataType array matching criteria |

Do not replace the collection with `Entity[]`, use a scalar/anonymous business DTO under a misleading find name, or add redundant `Objects/Collection/Array/List` suffixes. Apply the incremental naming scope below. Existing filtering/cardinality/return defects remain fully assessable. Domain RawDataType means the declared Domain representation, commonly `{ id, props }` but also e.g. Forbes `{ accountNumber, props }`, not provider JSON or a DB row. A guarantee is not a find query. Explicit aggregate, existence, identifier and specialized command capabilities fall outside this six-row find matrix; verify their declared semantics and applicable naming rules.

Check every in-scope query's actual result contract: single Domain/raw with explicit absence or guaranteed-not-found semantics; multiple Domains as a first-class collection, raw results as arrays. Persisted input is the declared Domain, not an HTTP DTO.

**Incremental query naming:** `Review - Rule.md:379–382` explicitly recognizes existing `findAllBy...` / `findRawAllBy...` as filtered legacy queries and requires `findManyBy...` / `findRawManyBy...` for new methods. Use `find[Raw][Many|All][By...]` for introduced or expressly renamed queries: All unfiltered, Many filtered. An explicit naming-conformance task also brings its designated names into scope. In an ordinary snapshot review, record a pre-existing filtered `AllBy` name as legacy naming; do not report a violation solely under this new-method clause or invent a mandatory breaking rename. A change to another responsibility in the same file does not trigger it. If newness/conformance scope is material and cannot be established, mark that naming sub-check UNKNOWN. This narrow source-defined scope does not exempt existing wrong filtering, cardinality, return shape, identity, leakage or other applicable behavior from strict snapshot review. See DEC-QUERY-NAMING in [decisions](decisions.md).

Resolve the actual port generic, implementation and caller: **the supplied Forbes generic `ICreate<T>`, `IUpdate<T>` and `IUpsert<T>` return `Promise<T>`; deletes return `Promise<void>`**. Specialized commands and Service execute methods can differ between Forbes operation families. Do not rewrite them to a universal void or Domain default. Explicit existence booleans, numeric aggregates, identifiers, optional results and named command outcomes require their own semantic contracts; they do not permit arbitrary business DTOs. Separate public-port results from Table/driver/client returns and separately assess legacy transport/SDK exposure. A returned input Domain does not prove refreshed state or transaction commit. See the profile source locators and [observed infrastructure contracts](infrastructure-boundaries.md).

ByFields supports equality fields only; IN/relations/aggregate/locking need explicit domain-named methods, e.g. `findManyByIds`. Put `PrimaryKeys`/`FindManyFields` domain criteria in the Domain `.type.ts`; do not expose Prisma where-input types or `any`. A multi-domain provider repository uses explicit Domain in the method name only for that allowed adapter scope.

**Evidence:** Expanded signature, implementation and caller; matrix row, actual absence/error contract, criteria types and source-defined naming scope.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E2; `Review - Rule.md`, lines 263–279,363–382; `ECB_PROJECT_RULEBOOK.md`, ECB-R071, lines 2078–2116; `ECB_PROJECT_RULEBOOK.md`, ECB-R072, lines 2117–2147; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R09, lines 187–201; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R17, lines 297–311; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R18, lines 312–329.
<!-- endrule:ECBS-E2 -->

<!-- rule:ECBS-E3 -->
## ECBS-E3 — Bind every repository to the intended client

**Applies when:** A repository is constructed with or uses a persistence client/transaction handle.

**Source status:** Constructor binding is explicitly accepted by S8; framework-independent inward ports follow the dependency architecture.

**Aliases:** None.

**Requirement:**

Forbes MySQL repositories/Tables must share the intended injected `MySQLDatabase` and its bound connection; trace begin/execute/commit/rollback/close. Firestore adapters must use their intended transaction or batch handle. Being transaction-capable does not prove a particular call is transactional.

Domain ports remain framework-independent. Do not require UseCase to pass driver/Firestore handles through each Service method. Multiple stores and providers have separate commit/retry lifetimes; shared names or parallel promises do not establish atomicity. See [infrastructure passes](infrastructure-boundaries.md).

**Source distinction:** the historical E3 optional ORM transaction parameter and S8 constructor binding describe transaction support alternatives. For Forbes, verify actual constructor-bound MySQLDatabase/Firestore ownership without importing an ORM signature into Domain ports. Resolve a genuinely incompatible established port before changing it.

**Schematic correction:** Controller/composition owner constructs repositories with the same intended database object, injects narrow capabilities, and traces the actual begin/commit/rollback lifetime; UseCase executes the business contract without a concrete connection parameter.

**Evidence:** Constructor/wiring plus every relevant read/write call proving intended handle use and no global fallback.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E3; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S8; `ECB_PROJECT_RULEBOOK.md`, ECB-R023, lines 660–690.
<!-- endrule:ECBS-E3 -->

<!-- rule:ECBS-E4 -->
## ECBS-E4 — Repository translates and persists; Domain decides

**Applies when:** A repository adapts storage to the Domain boundary.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-05-general`; `ECB-R068`; `GANO-R08`.

**Requirement:**

Repository owns DB-specific queries/persistence and infrastructure adaptation. No eligibility, allocation, fee formula, state-machine business policy or mail orchestration. Structural row-to-Props conversion belongs in Mapper; Factory constructs the Domain boundary. Error/absence handling is permitted when it expresses the port/infrastructure contract.

Overview training assigns SQL to Infrastructure. Forbes has Table/Database helpers and some legacy direct-storage paths; do not treat those generations as interchangeable. Workbook Review_Check_List row25 explicitly marks complex SQL placement as nonblocking debt. Do not turn that placement discrepancy into automatic failure without an applicable confirmed module contract; the no-business-logic boundary remains explicit.

**Evidence:** Full affected methods, delegated infrastructure and mapper boundaries; no business eligibility, formulas or workflow.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E4; `Review - Rule.md`, lines 236–292; `Improvement_document_v1.xlsx`, Review_Check_List!C25:E25; `ECB_PROJECT_RULEBOOK.md`, ECB-R068, lines 1985–2014; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R08, lines 174–186.
<!-- endrule:ECBS-E4 -->

<!-- rule:S2 -->
## S2 — Keep DB and provider responsibilities explicit

**Applies when:** A DB adapter uses or may use a provider, or a same-Domain combined-source repository is in scope.

**Source status:** Boundary is explicit; mixed-source exception requires source applicability resolution.

**Aliases:** None.

**Requirement:**

A DB-only adapter must not hide provider/business workflow I/O. Archive S2 forbids external API I/O in its DB-adapter scope. `Review - Rule.md` explicitly permits combining DB and API data for one Domain while retaining both adapter boundaries; the Forbes profile contains this distinct hydration/aggregation role. Do not raise a blanket violation solely because it reads both sources. Identify the actual port, identity, provider and composition responsibility first; a same-Domain composition allowance does not authorize cross-domain workflow, hidden financial mutation or unsafe retry/commit ordering.

Forbes Delegators are infrastructure strategies, not pure Coordinators or mappers; trace all reachable branches, including provider mutations and compensation. If contradictory restrictions actually govern the same affected responsibility, retain CFX-24 as material UNKNOWN/blocker. Existing mixed code alone neither resolves that conflict nor grants an exception.

**Evidence:** Applicable composition contract, returned Domain/identity, all provider branches/effects and any genuinely contradictory source scope.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S2; `Review - Rule.md`, lines 236–258.
<!-- endrule:S2 -->

<!-- rule:ECB-R074 -->
## ECB-R074 — Keep upsert meaning consistent across layers

**Applies when:** An operation declares or implements upsert semantics.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `GANO-R17`.

**Requirement:**

Interface, Service, Repository and UseCase agree whether the operation creates, updates or performs upsert. Do not implement an upsert as unconditional create or disguise materially different effects under a generic CRUD method. Verify concurrent uniqueness and the domain lifecycle.

**Evidence:** Interface-to-caller agreement, actual create/update behavior, concurrent uniqueness and lifecycle.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R074, lines 2179–2208; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R17, lines 297–311.
<!-- endrule:ECB-R074 -->

<!-- rule:ECB-R075 -->
## ECB-R075 — Specify batch and empty-input behavior

**Applies when:** A repository persists multiple records or accepts a collection of IDs.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Use an appropriate batch operation for a true batch update; avoid per-item DB calls where a safe batch exists. Explicitly guard/define empty ID input so it cannot become an unfiltered update or invalid query. Preserve per-item business invariants before batching; do not trade correctness for a superficially shorter query.

For multi-record creation, make the persistence unit explicit in the Repository method name, for example `multipleInsert` or `createMultiple`. Verify the actual local contract and callers; this is not authority for an unrelated bulk rename of legacy APIs.

**Evidence:** Explicit persistence unit/name, safe batch strategy, empty-input behavior and preserved per-item invariants.

**Sources:** `Review - Rule.md`, UseCase, lines 126–130; `ECB_PROJECT_RULEBOOK.md`, ECB-R075, lines 2209–2237.
<!-- endrule:ECB-R075 -->

<!-- rule:ECB-R076 -->
## ECB-R076 — Keep absence distinct from failure

**Applies when:** A repository or provider adapter handles missing data or failed access.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

A normal missing record returns the port's declared undefined/empty collection or explicitly guaranteed-not-found error. Malformed DB/provider data, connection failures and unexpected exceptions are not ordinary absence. Do not swallow them into undefined/[]/zero. A provider 404 is absence only under the specific endpoint contract. The repository .mdc requires database errors to be converted to domain-specific errors; preserve their actual cause and port contract rather than translating every failure into not-found.

Trace the concrete error boundary through the adapter, inherited helpers and relevant callers. Identify the database condition, resulting project/domain-specific error, and preservation of cause; a generic catch/rethrow is not proof of meaningful translation. `Review - Rule.md:516–519` explicitly allows a wrapper with error-translation responsibility, so it does **not** contradict the MDC conversion duty or ban useful catches. Do not invent an authority blocker merely because both rules exist. If the required translation is demonstrably missing, report it; if the material owner/contract is unread or genuinely disputed, record that specific UNKNOWN. Never infer compliance from the absence of a catch or mandate a mechanical wrapper in every method.

**Evidence:** Normal-absence contract, failure branches, concrete error-translation owner and preserved cause through callers/inherited helpers.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R076, lines 2238–2266; `ECB_PROJECT_RULEBOOK.md`, ECB-R084, lines 2485–2518; `ECB_PROJECT_RULEBOOK.md`, ECB-R095, lines 2812–2839; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R30, lines 502–518; `repository-layer.mdc`, repository-error-handling, lines 34–36; `Review - Rule.md`, method extraction, lines 516–519.
<!-- endrule:ECB-R076 -->

<!-- rule:ECB-R077 -->
## ECB-R077 — Preserve schema lifecycle and history

**Applies when:** Changing or auditing persistence schema, stricter validation or retained history.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Add only fields/relations justified by the business source. Check actual cardinality, nullability, base/provider subtype, unique keys and state lifecycle. Migrations and stricter Factory validation must handle existing records and preserve movement/history needed for audit. A spec update is not permission to delete behavior/data without caller and migration evidence.

**Evidence:** Requirement-linked fields/cardinality/lifecycle, existing-record compatibility and caller/migration/history impact.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R077, lines 2267–2304; `Improvement_document_v1.xlsx`, Review_Check_List!C31:E31.
<!-- endrule:ECB-R077 -->
