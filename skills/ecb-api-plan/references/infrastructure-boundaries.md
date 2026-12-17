# ECB infrastructure and supporting-layer passes

Read [ECB scope](project-scope.md), [repository rules](rules-repository.md), [API rules](rules-external-api.md) and the [ECB evidence profile](profile-ecb.md). These passes expose the actual ECB Prisma, Firestore and provider boundaries. They add no mandatory classes, customer requirements or approval process.

## Contents

1. Complete call chain
2. Prisma and Firestore persistence
3. Provider adapters and effect timing
4. Return contracts and mapper direction
5. Canonical rule routing

## 1. Trace the complete operation

Follow the caller interface through concrete wiring, inherited/wrapped implementations, selected adapter branches, storage/provider operations, Mapper/Factory and result consumer. Expand generic aliases and overloads. Record exact path, symbol and source ref for each hop.

| Hop | Required evidence |
|---|---|
| Caller / public port | Input, representation, cardinality, absence/error and Domain/transport boundary |
| Concrete DB/API adapter | Implemented capability, actual identity/data source and effects |
| Prisma / Firestore / provider client | Query/request, predicates, result shape, atomic handle and failures |
| Mapper / Factory | Source → target, identity owner and actual validation/construction |
| Return consumer / transaction owner | How the result is used, commit boundary, retry callbacks and external timing |

Use the chain in review coverage and the plan's linked infrastructure trace. Add only layers found in the target ECB source; do not manufacture another project's storage/strategy layer to fill a row.

## 2. Prisma and Firestore persistence

- Inspect actual Prisma predicates, selected fields, joins, owner/tenant keys, ordering, pagination, constraints and duplicate behavior. A single-result name does not prove uniqueness.
- Check empty inputs, nullable values, date/decimal conversion, create/update/upsert/delete semantics, affected counts and conditional updates against the declared contract. Equality-only ByFields cannot silently become IN/relation/locking query language.
- Distinguish native ORM/document data from mapped Props/raw/Domain. Locate the actual Mapper and validation calls; a cast or comment does not validate data. Do not double-map an already transformed representation.
- Trace the injected `PrismaClient | Prisma.TransactionClient` to every read/write in the atomic unit. An adapter capable of receiving a transaction client is not proof its caller actually supplied one. Check helper/global fallbacks and conditional update count assertions.
- For Firestore, distinguish ordinary operations, write batches and transactions. Confirm the intended handle reaches the Collection/adapter, inspect retry callbacks and the affected SDK read/write rules when material.
- Trace transaction callback completion, rollback and resource ownership. A borrowed TransactionClient is not a handler-owned root client to disconnect. A shared variable or `Promise.all` does not prove atomicity across clients or stores.
- Read configuration without exposing secrets or executing runtime entrypoints, migrations, seeds, backfills or provider requests as an inspection shortcut.

## 3. Provider adapters and actual effects

Follow the established provider port into its private real/mock client, any selection factory and every relevant subtype/environment branch. Confirm provider identity, currency, cardinality, absent/unavailable behavior and public return contract. Inspect request/response/status conversion and explicit error translation separately.

A DB-only adapter must not hide provider/business workflow. When a source permits a combined-source role, first establish that the clause actually governs the affected ECB capability; another project's implementation or existing coupling is not that evidence. Keep the qualified S2/CFX-24 rule question visible when material.

Identify provider GETs separately from financial mutations, mail enqueue/delivery and storage effects. Trace each mutation to its actual placement relative to DB commit and to specified retry/reconciliation/compensation behavior. An API call after DB write promises may still be inside a Prisma transaction callback. Do not infer cancellation guarantees from a method name or invent an outbox/state/retry policy absent the feature's contract.

A pure Coordinator cannot perform this I/O. Internal adapter interfaces are not Domain ports merely because their names start with I; inspect actual inward consumers before claiming framework leakage.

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

## 4. Verify return contracts and mapping directions

| Operation | Contract to verify | Invalid shortcut |
|---|---|---|
| Domain lookup | Single Domain with explicit optional/default/guaranteed-not-found behavior | Assume every missing record is undefined or an error |
| Raw lookup | Domain RawDataType or its declared optional/array form | Treat ORM rows, Axios response or provider JSON as domain raw |
| Multi-Domain lookup | Required first-class collection and actual filter semantics | Approve an Entity array merely because a legacy method returns one |
| Existence / aggregate / identifier | Explicit boolean, number, string or named capability semantics | Permit arbitrary DTOs for unrelated find methods |
| Create / update / upsert | Expand actual port generic; ECB generic commands return `Promise<T>` | Force all writes to void, or assume returned Domain proves commit/refresh |
| Delete / guarantee | Declared void/throw or separately evidenced contract | Expose lower-level affected counts or SDK result by accident |
| Auth / storage / mail / other specialized ports | Exact named capability and inward-boundary assessment | Approve transport/framework leakage because legacy code exposes it |
| Private ORM / SDK / client result | Native response needed by the adapter, converted at the correct boundary | Copy private transport results into Domain contracts |

Record input → output, cardinality, null/undefined/empty/throw semantics, error identity and pure/read/write/provider effects. `any`, assertions and unresolved generics are not established semantic contracts.

| Mapping direction | Responsibility |
|---|---|
| DB row/document → Props/raw | Structural conversion matching identity and domain types; adapter/Factory owns required validation/construction |
| Domain → persistence input | Field names, values, dates and nullability for the actual ORM/document contract; naturally not always Props |
| API response → Props | Apply the incremental response-mapper rule; adapter owns identity and raw/Factory assembly |
| Domain/value → API request | Provider payload/serialization; distinguish from response mapping |
| Provider status → internal state | Explicit mapping; no hidden financial eligibility or workflow policy |
| HTTP or mail/presentation mapping | Field allowlist, shape, formatting and privacy; actual persistence/send remains separate |

Observed direct-Domain mapping or provider envelope construction is evidence to assess, not blanket approval for new code. Preserve Mapper/Validate markers where those operations actually occur; never create fake stages to satisfy formatting.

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

Record each lower-layer file and branch. A structural inventory without semantic reading stays PARTIAL/UNKNOWN, never NA or COMPLIANT. Group one root-cause finding while retaining every violated canonical rule. The actual project profile supplies observations, not authority to waive rules.
