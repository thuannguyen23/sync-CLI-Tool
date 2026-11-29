# ECB infrastructure and supporting-layer passes

Read [ECB scope](project-scope.md), [repository rules](rules-repository.md), [API rules](rules-external-api.md) and the [ECB evidence profile](profile-ecb.md). These passes expose the actual ECB Prisma, Firestore and provider boundaries. They add no mandatory classes, new scoring points, customer requirements or approval process.

## Contents

1. Complete call chain
2. Prisma and Firestore persistence
3. Provider adapters and effect timing
4. Return contracts and mapper direction
5. Supporting responsibilities and scoring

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

## 5. Supporting responsibilities and existing scoring criteria

| Responsibility | Inspect | Primary scoring homes |
|---|---|---|
| DB adapter / Firestore Collection | Query scope, mapping, cardinality, absence/failure | DBR-01, DBR-02, DBR-03 |
| Prisma/Firestore binding and composition | Intended client/atomic handle, lifecycle and ownership | CTR-03, DBR-04; atomicity INT-02 |
| API adapter / selection factory | Provider coverage, identity, private client and effects | APR-01/APR-02; ordering INT-03; retry APR-04 |
| Request/parameter mapper and route types | Shape, validation, allowed fields and mounts | CTR-02, SEC-03 |
| Authentication / DI / ID adapters | Ownership, composition, ID semantics and atomic participation | CTR-03, SEC-01, DOM-05, INT-02 |
| Mail / storage / notifications | Privacy, enqueue versus delivery, retries and commit timing | SEC-02/SEC-03, APR-03/APR-04, INT-03 |
| Cron / webhook / CLI | Trigger, input trust, data scope, orchestration and effects | Relevant UCA/SEC/INT/TST; composition CTR-03 |
| Locked shared schemas | Exact ref/exports/extensions and runtime validation | DOM-01/DOM-05, TST-02 |
| Tests / migrations / config | Relevant behavior and observed results | TST-01 plus the demonstrated behavior criterion |

Choose one primary criterion per root cause; the alternatives above are not duplicate deductions. Keep the fixed 38-criterion, 100-point ECB rubric. Structural-only coverage of an affected file remains PARTIAL/UNKNOWN, not NA or a final score. These checks derive from the bundled rule cards and ECB source contracts, not newly invented customer requirements.
