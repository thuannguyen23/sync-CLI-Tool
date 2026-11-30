# Infrastructure and supporting-layer passes

Read [Forbes project scope](project-scope.md), [repository rules](rules-repository.md), and [API rules](rules-external-api.md). This reference makes existing boundary/contract/integrity checks explicit for the verified Forbes structure. It adds no scoring points, mandatory new classes, customer business requirements, or approval workflow.

## Contents

1. Boundary inventory
2. Table, Database and Firestore
3. Delegator and adapter composition
4. Return contracts and mapping directions
5. Supporting boundaries and scoring

## 1. Inventory the complete call chain

For each relevant operation, follow the caller's interface to the concrete wiring, every adapter/delegator branch, storage/provider operation, mapping and Factory, then the return consumer. Include inherited implementations and wrappers; expand generic aliases and overloads. Record exact path + symbol + source ref for each hop.

| Hop | Required evidence |
|---|---|
| Caller / public port | Actual signature, Domain/transport boundary, representation, cardinality, absence and error contract |
| Concrete adapter | Implemented capability, DB-only/API-only/combined role, data/identity source, effects |
| Strategy / Delegator | Selection discriminator, each reachable subtype/provider, fallback and compensation behavior |
| Table / Collection / client | Real query/request, predicates, result shape, connection/atomic handle and failure behavior |
| Mapper / Factory | Source → target, identity owner, validation/construction owner, null/filter behavior |
| Return consumer / transaction owner | How the result is interpreted, real commit point, retry callbacks and external-effect timing |

Use this inventory in both review coverage and the plan's linked infrastructure table. Do not put all lower hops into an unexpanded “repository handles it” remark.

## 2. Table, Database and Firestore

### Table / SQL adapter

- Inspect actual parameterized SQL/query-builder expressions, selected fields, filters, joins, tenant/owner keys, order, pagination and cardinality. A singular method name does not prove uniqueness; inspect database constraints and duplicate handling.
- Verify empty arrays, nullable fields, date/decimal conversion, insert/update/upsert/delete meaning, affected-row handling and rollback behavior for the operation's actual contract. Do not impose batch methods or locks without an invariant requiring them.
- Record whether the Table returns native rows, flattened domain format, a Domain raw envelope or an intermediate. Forbes contains each. Do not double-map or claim Factory validation occurred from a cast or a `// Validate` comment alone.
- Current Tables sometimes invoke repository-side mappers. Report that dependency honestly. Apply the supplied source's placement rules to changed code; do not demand an unrelated wholesale layer relocation or bless the whole legacy arrangement.

### Database / connection owner

- Forbes MySQL paths: follow `MySQLDatabase` instance, `beginTransaction`, bound connection, `execute`, `commit`, `rollback`, release/close. Verify every Table involved uses the intended database/connection, not another pool or newly created database.
- Firestore paths: distinguish transaction, write batch and ordinary writes; confirm the supplied atomic handle reaches the collection. Follow callback retries and reads/writes according to the actual SDK contract when material.
- A shared variable name, two transaction APIs, `Promise.all`, compensation method, or SQL commit inside a Firestore callback does not prove distributed atomicity. Trace the specified recovery behavior across stores/providers. No invented outbox or recovery state absent spec/approved architecture.
- Review real/mock/SSH configuration and connection ownership without displaying secrets or running deployment, migration, backfill or provider commands as a source-inspection shortcut.

## 3. Delegator, strategy factory and combined-source adapters

Delegators in Forbes are infrastructure strategies, selected by issuer or Domain subtype. They may read SQL, hydrate from a provider, map and construct Domain/raw data, or perform provider mutations. They are not pure Coordinators or mappers.

Inspect the public repository and **each reachable delegated implementation**, plus factory/default/unsupported branches. Confirm discriminator validity, subtype/currency/identity matching, provider coverage, absent/unavailable behavior, and caller-facing result contract. Identical interface signatures do not prove identical effects: Cherry transfer creation invokes a provider and attempts cancellation on DB failure; the corresponding Sakura path is DB-only and its rollback is not an inverse provider operation in this snapshot.

An adapter-local `IDelegator` may accept Table/intermediate types without leaking them across a Domain port. Identify the dependency boundary before applying IRP-02. If those types reach Service/UseCase or a Domain port, inspect that actual leak.

`Review - Rule.md` lines 231–258 explicitly permits DB+API data composition for one Domain while retaining both boundaries. Use that scoped responsibility for Forbes hydration; do not declare any DB+API combination intrinsically invalid or silently expand it into cross-domain business workflow. Archive S2's DB-only constraint still matters in its scope. If both incompatible constraints actually govern the same affected module, expose the conflict. Provider mutation/retry/compensation must remain visible regardless of adapter naming.

## 4. Return contracts and mapping directions

### Return matrix: verify the actual port, implementation and caller

| Method responsibility | Contract to verify | Do not infer |
|---|---|---|
| Domain lookup | Domain, or explicit absence union / guaranteed-not-found error | Every missing record returns undefined; every find returns one record |
| Raw lookup | Declared Domain RawDataType, array or explicit optional form | “Raw” means SQL row, Axios response or provider JSON |
| Multi-Domain lookup | Declared first-class collection; identify existing array exceptions against the applicable new-code rule | All legacy plural methods already return a collection |
| Existence / aggregate / key / authentication / storage | Explicit boolean, numeric, scalar or named result with its semantics | Arbitrary primitive/anonymous DTO results are permitted for unrelated domain queries |
| Create / update / upsert | Exact `Promise<Domain>`/`Promise<void>`/named command result; the Forbes generic ports use `Promise<T>` | Every write returns void, or returning Domain proves the DB committed |
| Delete / guarantee | Declared void result or exception; preserve a different verified contract explicitly | Lower-layer affected-row/SDK results are public-port results |
| Provider allocation / legacy port | Actual named envelope and its caller semantics; identify transport/SDK coupling as observed debt/conflict when applicable | Existing `{status,data}`, Express Response or Firestore result leakage is an approved new domain-port template |
| Table / client internal method | Driver row/packet, affected count, transport response, mapped intermediate, optional form | These internal returns authorize the same types across the Domain boundary |

For every selected method record `input → return`, cardinality, null/undefined/empty/throw semantics, error identity and pure/DB-read/DB-write/provider-read/provider-write effects. `unknown`, `any`, assertions, or a generic unresolved type parameter are not a verified semantic contract.

### Mapper taxonomy

| Direction | Intended responsibility and check |
|---|---|
| DB row/document → Props/raw/intermediate | Structural representation conversion; match actual profile and identity shape. Factory/adapter validates and constructs where required. Identify legacy direct-Domain mapping without pretending it is the default. |
| Domain → row/table params | Persistence representation, including field names/nullable values; output is naturally a persistence type, not necessarily Props/Domain. |
| API response → Props | Supplied incremental target: provider representation stays below adapter; ResponseMapper produces Props, adapter owns identity and Factory/raw assembly. Observed raw/null/Domain mapping variants remain explicit legacy/conflict evidence. |
| Domain/Props → API request | Provider request fields, serialization and signing belong to transport adaptation; not governed by response-only output rules. |
| Provider status → domain enum/result | Explicit exhaustive semantics; do not hide eligibility, financial policy, time-based transitions or errors under “just mapping.” |
| HTTP parameters → command input | Field allowlist and request shape; no persistence or business algorithm. |
| Domain → mail/presentation params | Output allowlist, formatting and privacy; actual enqueue/send remains a separate effect. |

Keep mappers free of DB/provider I/O and business workflows. Verify conversion/validation at the actual boundary; do not add fake Mapper/Validate comments to satisfy a checklist. An existing mapper with policy or direct construction is an observation to assess, not an exemption.

## 5. Supporting responsibilities and fixed scoring

Include these as distinct file/layer rows when affected. Reuse the 38-criterion rubric; do not create another score or duplicate a root-cause deduction.

| Responsibility | Inspect | Primary scoring homes, depending on demonstrated defect |
|---|---|---|
| Table / Firestore Collection | Query scope, mapping, cardinality, failure behavior | DBR-01, DBR-02, DBR-03 |
| Database / SQL/Firestore binding | Connection ownership and transaction-bound use | CTR-03, DBR-04; atomicity INT-02 |
| Delegator / adapter factory | Dispatch/reachability and each branch's capability/result contract | DEL-01, DEL-02; provider payload APR-02, effect ordering INT-03, retry APR-04 for distinct demonstrated causes |
| Internal adapter interface | Correct adapter contract; verify whether it actually crosses a Domain boundary | DBR-02/APR-02; IRP-02 only for an actual inward framework leak |
| Request/ParameterMapper and route types | Shape, validation, allowed fields, actual mounts | CTR-02, SEC-03 |
| Authentication / DI factories / ID adapters | Proper composition, ownership, ID uniqueness and transaction participation | CTR-03, SEC-01, DOM-05, INT-02 as applicable |
| Mail / storage / outbound notification | Mapping/privacy, enqueue versus delivery, retries and commit lifetime | SEC-02/SEC-03, APR-03/APR-04, INT-03 |
| Cron / webhook / CLI | Actual trigger, input trust, data scope, orchestration and effects; no fabricated HTTP route | Corresponding UCA/SEC/INT/TST criteria; composition CTR-03 where applicable |
| Shared schema package | Locked ref, exports, local extensions, runtime validation | DOM-01/DOM-05, TST-02 |
| Tests / migrations / operational config | Relevant regression and schema/runtime contracts, observed checks | TST-01 plus the criterion of the demonstrated behavior |

Select **one primary criterion for each root cause**; these alternatives are not multiple mandatory deductions. Extra layer rows provide coverage without changing the 100-point weights. A structurally inventoried but unread affected layer remains PARTIAL/UNKNOWN, not NA or fully reviewed.

Evidence sources: `Review - Rule.md` §§Repository/DB Repository/API Repository, lines 231–321,325–382; repository and API canonical rule cards; [Forbes](profile-forbes.md) snapshot source locators. Technical checks above are derived from those contracts and call chains, not new customer requirements.
