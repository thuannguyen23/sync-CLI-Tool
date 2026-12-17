# Infrastructure and supporting-layer passes

Read [Forbes project scope](project-scope.md), [repository rules](rules-repository.md), and [API rules](rules-external-api.md). This reference makes existing boundary/contract/integrity checks explicit for the verified Forbes structure. It adds no mandatory new classes, customer business requirements, or approval workflow.

## Contents

1. Boundary inventory
2. Table, Database and Firestore
3. Delegator and adapter composition
4. Return contracts and mapping directions
5. Canonical rule routing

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

An adapter-local `IDelegator` may accept Table/intermediate types without leaking them across a Domain port. Identify the dependency boundary before applying the inward-dependency rule S1. If those types reach Service/UseCase or a Domain port, inspect that actual leak.

`Review - Rule.md` lines 231–258 explicitly permits DB+API data composition for one Domain while retaining both boundaries. Use that scoped responsibility for Forbes hydration; do not declare any DB+API combination intrinsically invalid or silently expand it into cross-domain business workflow. Archive S2's DB-only constraint still matters in its scope. If both incompatible constraints actually govern the same affected module, expose the conflict. Provider mutation/retry/compensation must remain visible regardless of adapter naming.

### Provider integration architecture choices

Use this decision aid with the existing architecture, API and repository rules; it adds no mandatory class family or rule exception. Inspect the closest actual implementations first, then explain any necessary divergence. Lack of an identical sibling is not by itself a defect, and an existing example is not automatic approval.

| Change established by the requirement | Candidate scope to investigate |
|---|---|
| Host, credentials, provider account, endpoint or representation changes while the caller-facing meaning stays the same | Existing client/adapter or composition seam; preserve application and Domain contracts where they still satisfy the requirement |
| Multiple implementations must satisfy one contract, with selection by request or configuration | Consider an adapter-local interface with composition, factory, strategy or router; compare with a simpler existing seam before adding wrappers |
| Eligibility, customer entitlement, profit formula, settlement-period policy or workflow changes | Inspect the responsible Domain, Service and UseCase; do not conceal changed business policy in client normalization |
| One connection and no meaningful implementation variation | The existing concrete client may be sufficient; abstraction is not a goal by itself |

Separate provider representation correction from business policy using the authoritative requirement. A date predicate or financial adjustment is not inherently transport normalization merely because it sits in a client. Conversely, a connection-only change does not require adding new Domain methods or Service orchestration. Preserving those layers is a scoped outcome, not a blanket ban on changing them.

An adapter-local client interface is not a Domain port. A router implementing that interface can delegate to several clients without exposing provider envelopes inward, provided the repository still performs the required mapping, identity validation and Factory construction at the established boundary. Clean Architecture does not prescribe inheritance or a router filename.

For a plan, show the existing call chain, the selected seam, which contracts remain unchanged, and why each proposed layer change is necessary. Classify a new structure as NEW rather than claiming an unverified precedent. For a review, trace concrete wiring and every reachable selection branch; assess actual behavior and dependencies rather than the novelty of the structure.

Verify source/account/credential selection, metadata versus report routing, unaffected variants, missing configuration and error semantics. Confirm that selection cannot silently use an unintended environment or credentials. Where cutoff/history or numeric adjustments apply, test their authoritative semantics independently of routing, including boundary-crossing records. A passing routing test does not establish correct settlement or payout behavior.

See [project examples and their source limits](codebase-patterns.md#provider-integration-architecture-examples). Reopen the task revision; none of these examples certifies the entire implementation or authorizes cross-project copying.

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

## 5. Canonical rule routing

These passes are an inspection procedure; the normative clauses live once in the linked cards. Use the single query/return matrix in **ECBS-E2**, not a second local standard. The preceding tables expose observed contract dimensions and conversion directions; they do not override that card.

| Responsibility | Canonical rule owners |
|---|---|
| Ports, DB query scope, cardinality, mapping and errors | rules-repository.md: ECBS-A10, ECBS-E1/E2/E4/E5, ECB-R075/R076 |
| Client/connection binding, commit, concurrency and cleanup | ECBS-E3; rules-controller.md ECBS-F4/F8; rules-transaction.md S8, ECBS-G2 |
| Provider/factory branches, response/request conversion, retry | rules-external-api.md ECBS-Ep1/Ep2/Ep3, OB-05-api, ECB-R082, API-RETRY |
| Request types, routes, DI and response | rules-controller.md ECBS-F1/F2/F6/F7; rules-security.md S4/S7 |
| Mail/storage/notification, cron/webhook/CLI | rules-observability.md; rules-webhook.md S6; transaction/API/security rules according to actual effects |
| Shared schemas and actual Domain identity | rules-domain.md ECBS-A1/A4/A5; rules-valueobject.md |
| Tests, migrations and runtime configuration | rules-testing.md; repository ECB-R077; actual runtime/provider rules |
| Delegator and issuer/subtype selection | rules-delegator.md; inspect each reachable branch and its public versus adapter-internal contract |

Record each lower-layer file and branch. A structural inventory without semantic reading stays PARTIAL/UNKNOWN, never NA or COMPLIANT. Group one root-cause finding while retaining every violated canonical rule. The actual project profile supplies observations, not authority to waive rules.
