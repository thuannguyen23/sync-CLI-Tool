# Forbes source profile — discovery and bounded pattern reuse

## Contents

- How to apply this profile
- Topology and composition
- Role and naming matrix
- Explicit return matrix
- Table outputs, mapping and validation boundaries
- Delegator branches and effect placement
- Bounded examples and counterexamples
- Pinned shared schema dependency
- Discovery checklist for a concrete review or plan
- Source table
- Evidence depth and limitations


Snapshot: user-supplied `forbes_private_bank_functions.zip`, audited 2026-11-29.
ZIP SHA-256: `72ea023b24b78c9b51a12bcf043e5b7b6c623cbbc0c1b436aa3aed4663e5e7fd`.
This is source evidence for the review and API-planning skills; it neither replaces their normative rules nor grants approval to change contracts.
Resolve the actual task branch/ZIP first. Paths, symbols and line spans below describe this snapshot; recheck them before reuse.

## How to apply this profile

1. Identify the trigger, composition owner, technology, domain family and exact port before applying a framework-specific rule.
2. Keep **observed implementation**, **declared compatibility contract**, and **permitted new-code responsibility** separate. Existing code is not a compliance endorsement.
3. Apply the user's instructions and applicable confirmed rules to changed/new code. This profile does not approve legacy coupling, provider parsing, policy in mappers, or unsafe effects.
4. Record actual path, export symbol, runtime dependency name and method signature separately; none can safely be generated from another.
5. Trace the real call/effect chain, including Table, Collection, Delegator, client, mapper, Factory and external schema when used.
6. Resolve discoverable naming/layout differences from source; they are not themselves a reason to request business approval or invent a missing layer.

## Topology and composition

Observed core: HTTP/cron composition → UseCase → Service → capability port → concrete adapter; supporting effects include IDs, authentication, mail and storage. [F01–F07, F15–F18]
SQL path: adapter → Table → `MySQLDatabase.execute`; mapping can occur inside Table or adapter. Firestore uses Collection/CollectionGroup plus optional atomic handles. [F28–F30, F53]
Provider paths include separate API adapters, DB/provider hydration, inheritance and Delegator dispatch; class suffix alone does not identify effects. [F26, F35–F44]
Prisma packages/schema exist, but the audited source search found no operational Prisma-client usage; verified SQL implementation uses MySQL2/Squel. Do not infer active Prisma from dependencies. [F28, F49]
Composition also occurs in a UseCase factory/initializer and a controller helper; treat their role as wiring rather than inferring inward dependencies solely from the folder. [F06]

## Role and naming matrix

The right column is discovery guidance under the authoritative rules, not a new exemption or mandatory file template.

| Role | Observed names/location or representation | Apply to affected work |
|---|---|---|
| HTTP entrypoint | Firebase export, Express mounts and local router registrations. [F01] | Resolve full mount + local route; do not derive URLs from class names. |
| Controller | Usually lower-camel resource `...Controller.ts`, exporting router; existing suffixless modules also occur. [F01–F02, F51] | Preserve neighboring module style and actual pluralization; do not require a Controller class. |
| Caller-facing contract | `I...UseCase`, input/output types under `controllers` or `cron`. [F04, F45–F46] | Name the caller boundary and output explicitly. |
| UseCase | PascalCase domain + business action + `UseCase`, under plural `useCases`. [F02, F05, F45] | Action is not limited to CRUD; distinguish prepare, persist, replay and provider effects. |
| Filename/export identity | `TransferDebitCardTransactionV2QueryUseCase.ts` exports `TransferDebitCardV2TransactionQueryUseCase`. [F05] | Record both; do not propagate a historical mismatch into a new family. |
| IService / application port | Caller-owned `I...Service` contracts can live under `useCases`. [F05, F51] | Resolve the imported contract rather than inventing a universal interface folder. |
| CRUD Service | `{Domain}{Query\|Create\|Update\|Delete}Service`, singular `service` directory. [F03] | Use the relevant responsibility family; do not invent all four Services for every feature. |
| Specialized Service | Upsert, Import, API, Authentication, Storage and composed transaction Services. [F07, F51] | Inspect responsibilities before applying CRUD-only constraints or renaming. |
| Service factory/collection | Service selectors/groups coexist with domain factories. [F51] | Select/group collaborators; do not classify these as entity construction merely because of `Factory`. |
| Coordinator / dispatch | Composed Services perform I/O; repository Delegators select provider behavior. [F07, F35–F38] | A pure Coordinator rule does not make these pure. Discover any actual Coordinator; do not insert or relabel one automatically. |
| Domain capability port | `I...Query/Create/Update/Delete/...Repository`, often intersection aliases of generic interfaces. [F22–F24] | Expand aliases and generic arguments before deciding inputs, outputs or required methods. |
| Concrete DB adapter | `SavingsAccountMySQL`, `StaffFirestore`, class `UserFirestore` in `UserFirestore2.ts`. [F23, F43] | Preserve exact technology/path; a suffix does not guarantee single-store operation. |
| Concrete provider adapter | `OSLExchangeAPIRepository`, `DebitCardSpotTransactionSakura`, `SavingsAccountAPIRepository`. [F25, F40–F41] | Implementations need not all end in `Repository`; resolve their declared port. |
| Dependency variable | Service dependencies use role names such as `authenticationRepository`; infrastructure stores `database`, `atomic`, `t`, `collection`, `client`. [F28, F43, F51] | `{domain}Repository` is a dependency-role convention, not a universal field/class rename. |
| Table | Usually resource-plural `...Table`; inheritance is not universal; filename/class can differ. [F29–F30] | Record export symbol, SQL and actual output; do not treat every Table as native-row-only. |
| Database / connection | `MySQLDatabase`, database factories, server configuration, SSH tunnel. [F28, F53] | Verify the actual connection used by every participating adapter/Table. |
| Collection / CollectionGroup | Firestore snapshots, document references and atomic write helpers. [F27–F28] | Keep their transport/persistence outputs distinct from domain-port results. |
| Entity / subtype | Independent TimeDeposit/SavingsAccount classes; abstract DebitCardV2 subtype base. [F08] | Identify actual identity/invariants; no universal superclass, `getId`, or raw `id` key is established. |
| Domain Factory | `validate/create`, or `create/createRaw/createRawWithPrimaryCard`, depending on family. [F09] | Locate real validation/construction; do not add unused factory boilerplate. |
| First-class collection | `DomainObjects`, `TimeDeposits`, `DebitCardV2s`; base `add` is mutable. [F10, F44] | Preserve collection contract; do not claim all existing collections are immutable. |
| Value object | Standalone `value` and `domain/value`; Money, identifiers, reservations, capacity. [F11] | Do not invent entity identity or a repository for a nonpersisted VO. |
| Mapper | Request/mail ParameterMapper; DB read/write mapper; provider Request/Response/StatusMapper. [F13, F31–F34] | Identify source, target, identity ownership and direction before applying a mapping rule. |
| Client / request builder | Provider HTTP/signing/pagination/error handling; Cherry/Sakura variants; OSL version branches. [F26, F48] | Trace actual transport behavior and real/mock selection; no client-wide uniform contract is implied. |
| Request validator | Older string/null FormatValidator and separate Joi true-or-throw validators. [F14] | Keep HTTP-shape validation separate from domain construction/invariants. |
| Authentication / middleware | External signature/timestamp checks plus application authentication composition. [F06, F15] | Authentication is not automatically a second business UseCase violation. |
| Mail | Presentation mapper, sender query, templates and trigger-document delivery. [F13, F16] | Enqueueing is a persistent effect; inspect transaction/retry/deduplication ownership. |
| Identifier manager | Firestore counter read/derive and separate counter persistence. [F17] | Do not classify it as a pure random-ID helper. |
| Error / response | Multiple error generations; `createResponse` writes Express status/body. [F18] | Trace the actual caller/error/response contract; do not substitute generic ECB symbols. |
| Runtime config | Environment accessors, Firebase JSON secret access and provider config. [F19] | Inspect wiring without rendering secret values. |
| Cron / webhook / CLI | Scheduled composition, webhook request models, operational direct writes/backfills. [F20, F46, F52] | Use actual trigger and N/A HTTP fields where appropriate; inspection does not authorize execution. |
| Helpers / shared types | Decimal.js helpers return numbers; persisted idempotency recipe; external schema reexports. [F21, F49–F50] | Preserve representation and persisted compatibility; follow the exact dependency pin. |
| Legacy domain family | EntityFactory imports Firestore; old DomainServices construct infrastructure. [F12] | Classify legacy crossings separately; do not use them as new-domain coupling templates. |

## Explicit return matrix

These are observed public contracts, not a universal list of permitted outputs for every repository.

| Boundary / operation | Actual result | Evidence |
|---|---|---|
| Generic `ICreate<T>`, `IUpdate<T>`, `IUpsert<T>` | `Promise<T>`; concrete domain type follows the alias | F22 |
| Generic delete / deleteById | `Promise<void>` | F22 |
| Required / optional query | Domain or named raw type; explicit `undefined` variants; required reads can throw | F22–F23 |
| Raw query | Named domain raw array; SavingsAccount identity is `{accountNumber,props}` | F08, F23 |
| Plural domain query | First-class collection in many paths; legacy/current User queries also expose `User[]` | F23, F27, F43 |
| Predicate | `Promise<boolean>` for existence/ownership/map address contracts | F22, F25, F44 |
| Aggregate / balance query | `Promise<number>` for total top-up, max historical amount, provider balance | F24 |
| ECB account lookup | `Promise<string \| undefined>` | F25 |
| Sakura DB commands | `create/update: Promise<void>`; `updateAllocationCheck: Promise<TransferDebitCardTransactionSakura>` | F39 |
| Cherry file upload | Public port `Promise<{id:string}>`; adapter extracts ID from client response | F42 |
| Storage / authentication | URL objects, boolean, token/link strings, `{id,isAdmin}`; storage download accepts Express Response | F25 |
| Sakura allocation API port | `{status:number,data:Body\|null}` read; create permits `status:null` | F26 |
| Legacy repository writes | Firestore `Transaction \| WriteBatch \| WriteResult` and nullable create | F27 |
| ID manager | `{serialNumber,commonId}` preparation; string-returning ID operations | F17 |
| UseCase prepare/execute | Named outputs containing prepared domains, or a named replay/action union | F04, F45 |
| Infrastructure / composition helpers | Driver envelopes, snapshots, affected-row counts, collaborator getters | F28–F30, F48 |

Do not equate null, undefined, empty collection, not-found exception, replay output or provider-unavailable domain. Check the exact method and caller. [F23, F26, F35–F36, F45]
Do not rewrite Forbes Domain-returning commands to void merely to match a historical shorthand; equally, do not approve SDK/provider leakage solely because a legacy port contains it. [F22, F26–F27]

## Table outputs, mapping and validation boundaries

- Database `execute` returns `{rows,fields}`; base Table reads native arrays and a row-or-undefined unique lookup. [F28]
- Some Tables already call a mapper and return flattened domain format or `{id,props}`; the card Table returns `{id,customerId,cardId,props}` needing enrichment. [F29]
- `updateDebitCardProductIdIfNull` returns affected-row number; this is a **Table-level command result**, not evidence for a domain-port return convention. [F30]
- Card-request `selectById` returns an array; some Table classes do not inherit the base. Recheck cardinality/inheritance rather than reading them from the method/class name. [F30]
- SavingsAccount repository builds raw/Factory domain from Table output; its delete discards the lower-level delete result. [F23]
- Locate actual validation: Factory construction, explicit validate, direct legacy construction, casts and forwarding are different observed paths. Do not invent validation comments or claim a cast validates data. [F09, F23, F31–F34]

| Mapping direction | Observed variation | Classification guidance |
|---|---|---|
| Domain → persistence | Rows/table params; optional renewal-reservation row can be undefined. [F31] | A response-Props rule does not prohibit persistence output. |
| DB row → domain format | Flat fields, raw envelope or card intermediate. [F29, F31] | State where identity, enrichment and validation are completed. |
| Firestore data → domain/raw | Legacy mappers directly construct User/KYC domains; separate raw path exists. [F32] | Describe existing behavior; apply confirmed construction rules to new/changed mapping. |
| Provider response → Props | OSL rate/limit and Sakura capacity Props. [F33, F40] | Bounded exemplars for response → Props → adapter/Factory. |
| Provider transaction → raw/null | Sakura zero amount maps to null; adapter enriches/filters/validates; Cherry maps provider ID. [F33, F41] | Preserve observed caller contract; do not advertise all current ResponseMappers as Props-only. |
| Provider status → enum | Cherry status scalar. [F34] | Separate transport-status translation from policy that belongs elsewhere under the rules. |
| Domain/value data → provider request | Cherry create/update payloads. [F34] | Request mapping is a different direction from response mapping. |
| HTTP/domain → presentation | Nested KYC inputs; formatted mail fields; Staff split command data. [F13, F32] | Apply boundary-specific field ownership; these are not SQL-row mappers. |

## Delegator branches and effect placement

| Branch | Observed chain/effects | Reuse limit |
|---|---|---|
| Card factory + Cherry | Issuer enum → DB intermediate + remote customer/card → mapper → Factory raw/domain; selected unavailability becomes Unknown. [F35] | Do not turn all upstream errors into missing/Unknown. |
| Card Sakura | DB-only stored/primary-card path differs from hydrated remote card/balance path; primary path may return null; unavailable balance may remain null. [F36] | Track which read was selected and identity/cardinality checks. |
| Transfer factory + Cherry | `instanceof` → provider top-up → domain with provider ID → Table write; persistence failure attempts provider cancellation. [F37] | Financial effect and compensation are below the wrapper; not ordinary DB persistence. |
| Transfer Sakura | Context guards and DB creation; balance is a validated remote number; rollback has guards but no inverse provider operation. [F38] | Interface reuse does not prove equal compensation behavior. |
| Sakura allocation facade | Narrow DB and API query dependencies; public provider status/data contract plus DB metadata updates. [F26, F39] | Do not relabel infrastructure composition as a pure application Coordinator. |

Follow factories, subclasses and Delegators transitively; a private method, `execute*` label, or completed `Promise.all` does not establish a commit boundary or purity. [F37–F39, F45–F47]
Mixed MySQL/Firestore writes require separate engine analysis; constructor injection and parallel completion do not prove cross-store atomicity. [F28, F43, F54]

## Bounded examples and counterexamples

| Evidence | Reusable responsibility | Do not copy as an approved whole workflow |
|---|---|---|
| TimeDeposit create. [F02–F04, F09] | Named preparation outputs, narrow persistence port, Factory construction | Mixed-store transaction behavior or older phase-comment labels. |
| SavingsAccount MySQL. [F23, F28–F29] | Trace Table mapping → raw/Domain; reverse write mapping | A universal raw shape, first-class collection spelling, or void write return. |
| OSL / Sakura capacity. [F33, F40] | Explicit transport → Props → domain construction seam | Every adjacent environment, policy, logging or numeric choice. |
| Sakura HTTP create. [F45] | Replay/preflight, local persistence, SQL commit, then provider submission | Provider parsing in UseCase as a new-code placement precedent; cross-store crash atomicity. |
| Sakura cron and source tests. [F46] | Explicit provider GET/POST versus transaction phases; source assertions about order/replay | Passing tests or proven provider/runtime behavior: tests were not run. |
| Existing outbound ECB transfer. [F47] | Counterexample exposing hidden provider/mail effects | Provider mutation occurs inside retryable Firestore callback before SQL commit. |
| UserFirestore2 / legacy Repository. [F27, F43] | Detect mixed-store effects and generation-specific update behavior | Domain-to-infrastructure leakage or a single-store assumption from filename. |
| Card V2 / Binance. [F44, F48] | Verify reachability and provider branch coverage | `findAll` equals `findRawAll` coverage; commented Binance repository is an active adapter. |

## Pinned shared schema dependency

`@fpb/domain-types` points to `Gnagano/forbes_private_bank_domain_object` at `825247247fede53ed44fe9bee7c145d10b3e1ac0`. [F49]
Local `.type.ts` files can reexport Props/raw types **and runtime Joi formats**; Sakura transaction adaptation also imports runtime formats directly. A short reexport file is not a missing contract. [F49]
Root checked selected wallet/transfer type and format sources at that exact SHA; this profile does not claim a complete external-package audit. Selected evidence is identified in F50.
For material schema behavior, follow reexports to the pinned package and inspect the required type/format/internal-format dependencies; keep unread external behavior explicitly unresolved.
Do not infer that a schema change is wholly local, or that all local entities/Factories come from the package. [F08–F09, F49–F50]

## Discovery checklist for a concrete review or plan

1. Resolve actual source identity, entrypoint/mount or scheduled/CLI trigger, and composition owner. [F01, F06, F20, F46]
2. Record real path/export/variable names and the responsibility family; include supporting files touched by the operation.
3. Expand interface aliases/generics; record input, representation, cardinality, absence/error behavior and command result. [F22–F27]
4. Trace adapter → Table/Collection/Delegator/client and reverse mapping; record identity and validation owners. [F28–F42]
5. Enumerate provider/subtype/environment branches and real/mock selection; check inactive code and unequal method coverage. [F35–F44, F48]
6. Trace actual transaction start/commit/rollback/retry scopes, identifier writes, provider mutations, mail and compensation. [F17, F37–F39, F43, F45–F47]
7. Identify local versus pinned-package schemas and source-read limits; inspect only the material unknowns before concluding. [F49–F50]
8. Reuse the bounded responsibility, apply authoritative rules independently, and report unrun tests as unrun rather than absent or passed.

## Source table

Application locators use exact repository-relative `functions/src/...` paths. Manifest/schema and external-package locators are explicitly marked exceptions. `:n–m` means lines; `#symbol` identifies a symbol. All refer to the snapshot above.

| ID | Exact source locator(s) and bounded evidence |
|---|---|
| F01 | `functions/src/index.ts:26–58` HTTP/scheduled exports; `functions/src/api.ts:135–290` mounts; `functions/src/pubsub.ts:37–112` schedule wiring. |
| F02 | `functions/src/controllers/timeDeposit/timeDepositsController.ts:26–88` router/create composition; `functions/src/useCases/product/timeDeposit/TimeDepositCreateUseCase.ts:19–88` prepare/persist outputs. |
| F03 | `functions/src/service/product/timeDeposit/TimeDepositCreateService.ts:19–55`; `functions/src/service/product/timeDeposit/TimeDepositUpdateService.ts:10–29` CRUD Service family. |
| F04 | `functions/src/controllers/uploadData/ITimeDepositCreateUseCase.ts:28–42` named outputs; `functions/src/controllers/transfer/debitCard/ITransferDebitCardSakuraTopUpApproveUseCase.ts:8–31` replay/action union. |
| F05 | `functions/src/useCases/transfer/debitCard/TransferDebitCardTransactionV2QueryUseCase.ts:14–96` exported symbol/Services; `functions/src/useCases/transfer/debitCard/ITransferDebitCardSakuraQueryService.ts#ITransferDebitCardSakuraQueryService` query capability contract. |
| F06 | `functions/src/useCases/authentication/AuthenticationUseCaseFactory.ts:19–55`; `functions/src/useCases/verification/registeredAddressEditRequest/useCaseInitializer.ts:19–69`; `functions/src/controllers/transfer/savingsAccount/createTransferSavingsAccount.ts:29–100` composition. |
| F07 | `functions/src/service/transaction/bankTransaction/BankTransaction/BankTransactionCreateContractTimeDepositService.ts:32–169`; `functions/src/service/transaction/transferSavingsAccountTransaction/TransferECBAccountTransactionsCreateService.ts:24–61,165–175` composed effectful Services. |
| F08 | `functions/src/domain/product/timeDeposit/TimeDeposit/TimeDeposit.ts:15–39`; `functions/src/domain/bankAccount/savingsAccount/SavingsAccount/SavingsAccount.ts:20–61,112–186`; `functions/src/domain/debitCard/debitCardV2/debitCardV2/DebitCardV2/DebitCardV2.ts:11–58` entity/identity variants. |
| F09 | `functions/src/domain/product/timeDeposit/TimeDeposit/TimeDepositFactory.ts:14–38`; `functions/src/domain/bankAccount/savingsAccount/SavingsAccount/SavingsAccountFactory.ts:17–33`; `functions/src/domain/debitCard/debitCardV2/debitCardV2/DebitCardSakuraWallet/DebitCardSakuraWalletFactory.ts:21–78` Factory variants. |
| F10 | `functions/src/domain/interface/iterator/DomainObjects.ts:4–39` collection API/mutable add; `functions/src/domain/product/timeDeposit/TimeDeposits/TimeDeposits.ts:10–129` collection behavior. |
| F11 | `functions/src/value/money/CurrencyMoney.ts:7–27`; `functions/src/value/id/SavingsAccountNumber.ts:3–23`; `functions/src/value/contract/contractTimeDeposit/ContractTimeDepositRenewalReservation/ContractTimeDepositRenewalReservation.ts:4–25`; `functions/src/domain/value/debitCard/debitCardSakura/DebitCardSakuraTopUpCapacity/DebitCardSakuraTopUpCapacity.ts:7–15`. |
| F12 | `functions/src/domain/entity/EntityFactory.ts:1–8`; `functions/src/domain/entity/public/UserEntity.ts:6–24`; `functions/src/domain/services/mail/MailDomainService.ts:1–10`; `functions/src/domain/services/staff/StaffDomainService.ts:1–16` legacy crossings. |
| F13 | `functions/src/controllers/verification/kycRequest/KycRequestParameterMapper.ts:13–105`; `functions/src/controllers/debitCard/debitCardRequest/debitCardRequestCherryVisa01/DebitCardRequestCherryVisa01ParameterMapper.ts:9–58`; `functions/src/mail/cryptoCurrency/cryptoCurrencyTrade/CryptoCurrencyTradeMailParameterMapper.ts:18–81`. |
| F14 | `functions/src/request/parameters/RequestParameter.ts:17–24`; `functions/src/request/validator/RequestParamValidator.ts:7–21`; `functions/src/request/validator/format/FormatValidator.ts:5–16`; `functions/src/request/validator/administrator/StaffCreateValidator.ts:17–47`. |
| F15 | `functions/src/middleware/authenticateExternal.ts:34–106` signature/timestamp/auth lookup; `functions/src/api/debitCard/cherry/webhook/cherryWebhookRequest/CherryWebhookRequest/CherryWebhookRequest.ts:24–79` request signature/ignore contract. |
| F16 | `functions/src/mail/TriggerEmailService.ts:31–40`; `functions/src/mail/transaction/bankTransaction/bankFutureDeposit/BankFutureDepositTriggerEmailService.ts:59–88` mail document effects. |
| F17 | `functions/src/domain/transaction/transaction/ITransactionIdManager.ts:3–12`; `functions/src/idManager/transaction/TransactionIdFirestore.ts:38–65,91–105` counter preparation/persistence. |
| F18 | `functions/src/response/createResponse.ts:14–77`; `functions/src/errors/errors/ServerError/ServerErrorFactory.ts#ServerErrorFactory` actual error/response translation. |
| F19 | `functions/src/config/runtimeConfig/runtimeConfig.ts:13–84,189–262`; `functions/src/api/debitCard/sakura/config/config.ts:7–11` configuration access, no secret values. |
| F20 | `functions/src/commands/uploadDirect/initializeBankAccountFunctionConfig.ts:4–43`; `functions/src/commands/uploadDirect/backfillDebitCardProducts.ts:16–147` operational paths, not execution authorization. |
| F21 | `functions/src/helper/number/calculation.ts:1–29` numeric representation; `functions/src/helper/crypto/sakuraTopUpHelper.ts:7–21` persisted idempotency recipe. |
| F22 | `functions/src/domain/interface/repository/IRepository.ts:2–94` generic query/predicate/create/update/upsert/delete contracts. |
| F23 | `functions/src/domain/bankAccount/savingsAccount/ISavingsAccountRepository.ts:39–96`; `functions/src/repositoryv2/bankAccount/savingsAccount/savingsAccount/SavingsAccountMySQL.ts:53–74,129–220,259–326` raw/Domain/collection/predicate/write behavior. |
| F24 | `functions/src/domain/transaction/transfer/transferDebitCardTransaction/transferDebitCardTransactionV2/TransferDebitCardTransactionV2/ITransferDebitCardTransactionV2Repository.ts:43–71`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/TransferDebitCardTransactionV2Repository.ts:115–141`; `functions/src/domain/contract/contractTimeDepositHistory/IContractTimeDepositHistoryRepository.ts:15–26` numbers. |
| F25 | `functions/src/api/bankAccount/IBankAccountECBAPIRepository.ts:7–10`; `functions/src/api/map/IMapAPIRepository.ts:1–2`; `functions/src/api/storage/IStorageAPIRepository.ts:9–33`; `functions/src/repositoryv2/authentication/FirebaseAuth.ts:17–45` scalar/record/framework contracts. |
| F26 | `functions/src/api/debitCard/sakura/ITransferDebitCardTransactionSakuraAPIRepository.ts:15–39`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/TransferDebitCardTransactionSakuraAPIRepository.ts:27–32,75–94`; `functions/src/api/debitCard/sakura/client/SakuraAPIClient/SakuraAPIClient.ts:104–146,316–345` allocation envelopes/effects. |
| F27 | `functions/src/repository/Repository.ts:48–74` update→set; `functions/src/repositoryv2/Repository.ts:48–74` update→update; `functions/src/repositoryv2/public/user/UserFirestore.ts:31–80` domain arrays and SDK write results. |
| F28 | `functions/src/infrastructure/mysql/database/MySQLDatabase/MySQLDatabase.ts:18–77`; `functions/src/infrastructure/mysql/table/table/Table.ts:20–152`; `functions/src/infrastructure/collections/collection/Collection.ts:20–244`; `functions/src/infrastructure/collections/collection/CollectionGroup.ts:14–74` infrastructure boundaries. |
| F29 | `functions/src/infrastructure/mysql/table/bankAccount/SavingsAccountsTable.ts:25–58`; `functions/src/infrastructure/mysql/table/administrator/logstaff/LogsStaffTable.ts:25–57`; `functions/src/infrastructure/mysql/table/debitCard/debitCard/debitCardV2/DebitCardV2sTable.ts:139–220`; `functions/src/repositoryv2/debitCard/debitCard/mapper/DebitCardV2MySQLMapper.ts:55–98` mapped/intermediate outputs. |
| F30 | `functions/src/infrastructure/mysql/table/debitCard/debitCard/debitCardV2/DebitCardV2sTable.ts:60–90` class spelling/affected rows; `functions/src/infrastructure/mysql/table/debitCard/debitCardRequest/DebitCardRequestsCherryVisa01Table.ts:69–80` array; `functions/src/infrastructure/mysql/table/transaction/debitCardTransaction/debitCardSpotTransactionV2/DebitCardWithdrawalsV2Table.ts:6–29` no base inheritance. |
| F31 | `functions/src/repositoryv2/debitCard/debitCard/mapper/DebitCardV2MySQLMapper.ts:19–98`; `functions/src/repositoryv2/contract/contractTimeDeposit/mapper/ContractTimeDepositMySQLMapper.ts:14–41` write/read directions and optional row. |
| F32 | `functions/src/repositoryv2/public/user/UserMapperFirestore.ts:14–18`; `functions/src/repositoryv2/verification/kycRequest/KycRequestMapperFirestore.ts:27–187`; `functions/src/mapper/admin/StaffsMapper.ts:8–25` construction/raw/command variants. |
| F33 | `functions/src/api/cryptoCurrency/osl/mapper/OSLAPIResponseMapper.ts:29–89`; `functions/src/api/debitCard/sakura/mapper/SakuraAPIResponseMapper.ts:28–50,117–169`; `functions/src/api/debitCard/cherry/mapper/CherryAPIResponseMapper.ts:40–153,184–211`. |
| F34 | `functions/src/api/debitCard/cherry/mapper/CherryAPIStatusMapper.ts:19–79,258–282`; `functions/src/api/debitCard/cherry/mapper/CherryAPIRequestMapper.ts:17–145` scalar status/request directions. |
| F35 | `functions/src/repositoryv2/debitCard/debitCard/delegate/IDebitCardV2MySQLDelegator.ts:10–18`; `functions/src/repositoryv2/debitCard/debitCard/delegate/DebitCardV2MySQLDelegatorFactory.ts:20–34`; `functions/src/repositoryv2/debitCard/debitCard/delegate/DebitCardCherryVisa01MySQLDelegator.ts:53–148` issuer/Cherry chain. |
| F36 | `functions/src/repositoryv2/debitCard/debitCard/delegate/DebitCardSakuraWalletMySQLDelegator.ts:60–140,143–387,390–461`; `functions/src/repositoryv2/debitCard/debitCardSakura/DebitCardSakuraMySQL.ts:174–255` stored/hydrated paths. |
| F37 | `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/delegator/ITransferDebitCardTransactionV2Delegator.ts:8–27`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/delegator/TransferDebitCardTransactionV2DelegatorFactory.ts:21–39`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/delegator/TransferDebitCardTransactionV2CherryVisa01Delegator.ts:94–253`. |
| F38 | `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/delegator/TransferDebitCardTransactionV2SakuraDelegator.ts:34–137`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/TransferDebitCardTransactionV2Repository.ts:45–194` dispatch/effects. |
| F39 | `functions/src/domain/transaction/transfer/transferDebitCardTransaction/transferDebitCardTransactionV2/TransferDebitCardTransactionSakura/ITransferDebitCardTransactionSakuraRepository.ts:35–59`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/TransferDebitCardTransactionSakuraMySQL.ts:39–196`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/TransferDebitCardTransactionSakuraQueryRepository.ts:8–45`. |
| F40 | `functions/src/repositoryv2/cryptoCurrency/cryptoCurrencyExchange/OSLExchangeAPIRepository.ts:28–147`; `functions/src/repositoryv2/debitCard/debitCardSakura/DebitCardSakuraTopUpCapacityAPIRepository.ts:26–45` response-to-domain seams. |
| F41 | `functions/src/repositoryv2/transaction/debitCardTransactionV2/DebitCardSpotTransactionV2RepositoryFactory.ts:17–32`; `functions/src/repositoryv2/transaction/debitCardTransactionV2/DebitCardSpotTransactionCherryVisa01.ts:34–71`; `functions/src/repositoryv2/transaction/debitCardTransactionV2/DebitCardSpotTransactionSakura.ts:52–233` combined views. |
| F42 | `functions/src/domain/debitCard/debitCardRequest/IDebitCardRequestCherryVisa01Repository.ts:59–65`; `functions/src/repositoryv2/debitCard/debitCardRequest/DebitCardRequestCherryVisa01MySQL.ts:63–250,496–603` inheritance/hydration/provider mutation/upload ID. |
| F43 | `functions/src/repositoryv2/public/user/UserFirestore2.ts:44–140,142–154,228–369,422–443`; `functions/src/repositoryv2/admin/StaffFirestore.ts:23–49` adapter identities/handles. |
| F44 | `functions/src/repositoryv2/debitCard/debitCard/DebitCardV2MySQL.ts:45–90,234–305` unequal query coverage, collections and predicates. |
| F45 | `functions/src/controllers/transfer/debitCard/transferDebitCardV2Controller.ts:141–237`; `functions/src/useCases/transfer/debitCard/TransferDebitCardRequestSakuraCreateUseCase.ts:140–407` prepare/execute/commit/submit/reconciliation. |
| F46 | `functions/src/cron/transfer/sakuraTopUpAllocationCommands.ts:47–99,102–133,172–187,217–278`; `functions/src/controllers/transfer/debitCard/__tests__/SakuraImmediateRejectionController.test.ts:313–342,389–422,451–473`; `functions/src/cron/transfer/__tests__/SakuraAllocationCron.test.ts:143–180,212–239,310–317` source-only effect-order assertions. |
| F47 | `functions/src/controllers/transfer/savingsAccount/transfersSavingsAccountController.ts:158–235`; `functions/src/useCases/transfer/savingsAccount/TransferECBAccountCreateUseCase.ts:237–250`; `functions/src/service/transaction/transferSavingsAccountTransaction/TransferECBAccountTransactionsCreateService.ts:165–175` unsafe sequencing counterexample. |
| F48 | `functions/src/api/debitCard/cherry/parameter/CherryAPIRequestParameter/CherryAPIRequestParameter/CherryAPIRequestParameterFactory.ts:8–16`; `functions/src/api/debitCard/sakura/parameter/SakuraAPIRequestParameter/SakuraAPIRequestParameter/SakuraAPIRequestParameter.ts:24–94`; `functions/src/api/cryptoCurrency/osl/parameter/OSLAPIRequestParameter/OSLAPIRequestParameter.ts:17–74`; `functions/src/repositoryv2/cryptoCurrency/cryptoCurrencyWallet/cryptoCurrencyWalletRepositoryGroup/CryptoCurrencyWalletRepositoryGroup/CryptoCurrencyWalletFirestoreGroupFactory.ts:43–103`; `functions/src/repositoryv2/cryptoCurrency/cryptoCurrencyExchange/BinanceAPIRepository.ts:1–193` commented-only adapter; `functions/src/repositoryv2/cryptoCurrency/cryptoCurrencyWallet/cryptoCurrencyWalletRepositoryGroup/CryptoCurrencyWalletRepositoryGroup/CryptoCurrencyWalletRepositoryGroup.ts:5–26` collaborator getters. |
| F49 | Manifest/schema exceptions: `functions/package.json:59,63,96–103,130`; `functions/prisma/schema.prisma:1–8`. Local consumers: `functions/src/domain/debitCard/debitCardV2/debitCardV2/DebitCardSakuraWallet/DebitCardSakuraWallet.type.ts:1–10`; `functions/src/repositoryv2/transaction/debitCardTransactionV2/DebitCardSpotTransactionSakura.ts:1–6`. |
| F50 | External package, root-checked selected files at SHA `825247247fede53ed44fe9bee7c145d10b3e1ac0`: `src/shared/debitCard/debitCardSakuraWallet/DebitCardSakuraWallet.type.ts#DebitCardSakuraWalletProps`; `src/shared/debitCard/debitCardSakuraWallet/DebitCardSakuraWallet.format.ts#DebitCardSakuraWalletPropsFormat`; `src/shared/transaction/transferDebitCardTransactionSakura/TransferDebitCardTransactionSakura.type.ts#TransferDebitCardTransactionSakuraProps`; `src/shared/transaction/transferDebitCardTransactionSakura/TransferDebitCardTransactionSakura.format.ts#TransferDebitCardTransactionSakuraPropsFormat`; `src/shared/transaction/transferDebitCardTransactionSakura/TransferDebitCardTransactionSakura.format.internal.ts#transferDebitCardTransactionSakuraProps`. |
| F51 | `functions/src/controllers/authenticator/authenticators.ts#router`; `functions/src/controllers/cryptoCurrencyRate/osl.ts#router`; `functions/src/service/bankAccount/savingsAccount/SavingsAccountECBBankTransferDailyUsageUpsertService.ts#SavingsAccountECBBankTransferDailyUsageUpsertService`; `functions/src/service/contract/contractTimeDeposit/ContractTimeDepositImportService.ts:15–43`; `functions/src/service/map/MapAPIService.ts:8–24`; `functions/src/service/storage/StorageAPIService.ts:26–106`; `functions/src/service/authentication/AuthenticationService.ts:7–27`; `functions/src/service/cryptoCurrency/cryptoCurrencyWallet/cryptoCurrencyWallet/CryptoCurrencyWalletCreateServiceFactory.ts:18–46`; `functions/src/service/cryptoCurrency/cryptoCurrencyWallet/cryptoCurrencyWallet/CryptoCurrencyWalletCreateServices.ts#CryptoCurrencyWalletCreateServices`. |
| F52 | `functions/src/api/debitCard/cherry/webhook/cherryWebhookRequest/CherryWebhookRequest/CherryWebhookRequestFactory.ts:16–36`; `functions/src/api/debitCard/cherry/webhook/cherryWebhookRequest/CherryWebhookCardUpdatedRequest/CherryWebhookCardUpdatedRequestFactory.ts:35–53` inbound webhook transport. |
| F53 | `functions/src/infrastructure/mysql/database/ForbesPrivateBankDatabase/ForbesPrivateBankDatabaseFactory.ts:25–88`; `functions/src/infrastructure/mysql/server/RemoteServer/ForbesRemoteServer/ForbesRemoteServerFactory.ts:10–28`; `functions/src/infrastructure/mysql/ssh/SSHClient.ts:17–90` database composition. |
| F54 | `functions/src/controllers/transaction/bankTransaction/bankSpotTransaction/bankDepositsController.ts:49–105`; `functions/src/useCases/transaction/bankTransaction/bankSpotTransaction/bankDeposit/BankDepositAdminCreateUseCase.ts:74–150` mixed-engine ID/persistence flow. |

## Evidence depth and limitations

- Application audit: 1,678 TypeScript files structurally inventoried; 101 files / 9,891 lines received complete semantic reads, plus seven instruction/configuration files.
- Infrastructure audit: 658 scoped files (642 TypeScript); 253 implementation bodies read; remaining files have signature/structure-only, inactive-code or explicit exclusion statuses.
- Deep infrastructure coverage includes all 44 Table implementations, 48 repository + seven provider + one top-level mappers, and all eight Delegator/interface/factory files.
- Lexical/signature scans are not a compiler, type checker, import resolver or proof of every inferred/implicit-public signature. Most of the tree was not deeply reviewed.
- Selected dependency sources were checked by root at the exact pin; the external repository was not audited in full. Structural and semantic coverage remain separate.
- Tests, builds, project scripts, operational commands and provider calls were not executed for this audit; source assertions do not establish PASS or runtime correctness.
- Source hashes/locator ranges were checked for the reports. Re-resolve evidence for future refs; do not carry this snapshot's method or absence claims into an uninspected branch.
