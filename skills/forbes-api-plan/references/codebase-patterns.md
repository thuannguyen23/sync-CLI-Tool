# Bounded Forbes codebase patterns

Use [project scope](project-scope.md) and [Forbes profile](profile-forbes.md). The source is `forbes_private_bank_functions.zip`, SHA-256 `72ea023b24b78c9b51a12bcf043e5b7b6c623cbbc0c1b436aa3aed4663e5e7fd`, root `functions/`. Paths below are archive-relative, not proof of a future task revision. No source read is a passing application test or whole-file approval.

## Contents

1. HTTP and application chain
2. Raw, Domain and Table contracts
3. Delegator branches
4. Provider mapping and effect lifetime
5. Exact conventions versus observed code
6. [Provider integration architecture examples](#provider-integration-architecture-examples)

## 1. HTTP and application chain

| Responsibility | Existing Forbes locator | Bounded reuse purpose |
|---|---|---|
| Route mount | `functions/src/api.ts#app.use`, `/forbes-points` mount | Discover full route from mount plus router registration |
| Controller | `functions/src/controllers/forbesPoint/forbesPointsController.ts`, `GET /:id` and `GET /user/:userId` registrations | Authenticate, construct MySQL adapter, invoke query UseCase and format response; independently review every guard/error/lifecycle |
| UseCase | `functions/src/useCases/forbesPoint/ForbesPointQueryUseCase.ts#findRawById`, `#findRawAllByUserId` | Application query contract and caller propagation |
| Service interface | `functions/src/useCases/forbesPoint/IForbesPointQueryService.ts` | Actual caller-facing method contract |
| Service | `functions/src/service/forbesPoint/ForbesPointQueryService.ts#findRawById`, `#findRawAllByUserId` | Forward through a narrow ForbesPoint query capability |
| Domain port | `functions/src/domain/forbesPoint/IForbesPointRepository.ts` | Expand generic aliases before deciding result/cardinality/absence |

The existing filtered `AllBy` name is a legacy observation. New or expressly renamed filtered queries follow the source's `ManyBy` convention. Do not infer a mandatory rename from a separate body edit.

## 2. Raw, Domain and Table contracts

Read the full [boundary example](forbes-boundary-example.md). `ForbesPointMySQL.findRawById` calls Table `selectById`; the Table already invokes the read mapper and returns raw or undefined. The adapter checks required absence and validates Props; `findById` additionally constructs a Domain. Validate identity completeness independently.

| Role | Existing locator | Contract to preserve/check |
|---|---|---|
| Concrete repository | `functions/src/repositoryv2/forbesPoint/ForbesPointMySQL.ts#findRawById`, `#findById`, `#create`, `#update` | Required raw/Domain reads; generic writes return the input Domain after awaited Table writes |
| Mapper | `functions/src/repositoryv2/forbesPoint/mapper/ForbesPointMySQLMapper.ts#rowToDomainFormat`, `#domainToTableParams` | DB row → `{id,props}` versus Domain → persistence fields |
| Table | `functions/src/infrastructure/mysql/table/forbesPoint/ForbesPointsTable.ts#selectById`, `#insert`, `#update` | Mapped optional read, duplicate handling, optional FOR UPDATE, void writes |
| Database | `functions/src/infrastructure/mysql/database/MySQLDatabase/MySQLDatabase.ts#execute`, `#beginTransaction`, `#commit`, `#rollback`, `#close` | Driver result and actual bound-connection lifetime; injection alone is not transaction completion |
| Domain Factory | `functions/src/domain/forbesPoint/ForbesPoint/ForbesPoint/ForbesPointFactory.ts#validate`, `#create` | Separate validation from construction; verify all identity/invariant responsibilities |
| Generic capabilities | `functions/src/domain/interface/repository/IRepository.ts#ICreate`, `#IUpdate`, `#IUpsert` | Declared `Promise<T>` writes, boolean existence and void delete capabilities |

A returned input Domain does not prove refreshed DB timestamps or durable commit. A Table-level result is not automatically valid across a Domain port. SavingsAccount's separate account-number identity is documented in profile F08/F23; do not impose a universal literal `{id,props}` or superclass.

## 3. Delegator branches

`functions/src/repositoryv2/debitCard/debitCard/delegate/DebitCardV2MySQLDelegatorFactory.ts#createByIssuer` selects Cherry/Sakura. Its interface `IDebitCardV2MySQLDelegator.ts` accepts adapter-internal intermediate fields; inspect consumers before asserting Domain leakage.

Read both `DebitCardCherryVisa01MySQLDelegator.ts` and `DebitCardSakuraWalletMySQLDelegator.ts` in that directory. Stored-only paths, hydrated paths, Unknown fallbacks and nullable live balance are distinct contracts. Inspect runtime schemas at their pinned dependency when material.

The separate transfer family under `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/delegator/` has a factory, an internal interface and Cherry/Sakura implementations. Cherry `create` calls the provider before its DB insert and attempts cancellation after an insert failure. Sakura's inspected create is DB-only and its rollback does not perform an inverse provider request. These are observations for effect/compensation review, not approved universal transaction templates.

## 4. Provider mapping and actual effect lifetime

| Source | Bounded responsibility | Separate scrutiny |
|---|---|---|
| `functions/src/api/cryptoCurrency/osl/mapper/OSLAPIResponseMapper.ts`; `functions/src/repositoryv2/cryptoCurrency/cryptoCurrencyExchange/OSLExchangeAPIRepository.ts` | Provider representation → Props → adapter/Factory boundary | Validate identity/cardinality, numerical policy, client config and errors independently |
| `functions/src/repositoryv2/debitCard/debitCardSakura/DebitCardSakuraTopUpCapacityAPIRepository.ts` | Provider capacity adaptation and Domain construction | Existing surrounding response/transport contracts are not universal templates |
| `functions/src/controllers/transfer/debitCard/transferDebitCardV2Controller.ts`; `functions/src/useCases/transfer/debitCard/TransferDebitCardRequestSakuraCreateUseCase.ts` | Observe local persistence, SQL commit and later provider submission | Mixed-store crash recovery, parsing ownership and provider semantics still need task-specific proof |
| `functions/src/controllers/transfer/savingsAccount/transfersSavingsAccountController.ts`; `functions/src/useCases/transfer/savingsAccount/TransferECBAccountCreateUseCase.ts`; `functions/src/service/transaction/transferSavingsAccountTransaction/TransferECBAccountTransactionsCreateService.ts` | Counterexample revealing provider/mail effects below an execute call | Provider mutation occurs before SQL commit within a retryable Firestore callback; do not copy as a safe pattern |

These `TransferECB...` classes belong to Forbes; the destination bank name does not change the project's identity. A dependency installed in a manifest or an entirely commented adapter does not establish an active implementation.

## 5. Exact conventions versus observed code

Preserve the supplied exact UseCase five-line phase blocks, operation comments, constructor alignment and IRepository `Methods`/`Service`/`Repository` blocks from the local rule cards. Older Forbes files may demonstrate reusable contracts but incomplete formatting. Do not present every observed comment as compliant or weaken a required convention because a sibling omits it.

When a pattern violates a rule, cite the bounded compliant responsibility being reused and the specific correction needed. Reuse only when inputs, caller-visible outputs, provider/subtype coverage, absence/errors and effects match the target requirement.

## Provider integration architecture examples

This additional evidence comes from the local Git checkout `forbes_private_bank_functions`, local `develop` commit `102bfd6a765e1a293668991c276c0b34eeade490`, inspected **2026-12-17**. It is separate from the archive profile above; it does not refresh the archive or prove current remote state. Paths below belong to this pinned Forbes revision.

| Existing locator | Responsibility demonstrated | Limit |
|---|---|---|
| `functions/src/api/cryptoCurrency/CoinPayments/CoinPaymentsWalletAPI.ts` | Abstract base implements `ICryptoCurrencyWalletAPI`, initializes the shared provider SDK client and declares `issueNewAddress` | Its interface is a Domain capability, not an adapter-local client interface |
| `functions/src/api/cryptoCurrency/CoinPayments/CoinPaymentsBitcoinWalletAPI.ts`; sibling `CoinPaymentsLitecoinTestnetWalletAPI.ts` | Concrete implementations inherit shared client setup and specialize currency-specific requests | Inheritance is an observed option, not a universal requirement for provider clients |
| `functions/src/repositoryv2/cryptoCurrency/cryptoCurrencyWallet/cryptoCurrencyWalletRepositoryGroup/CryptoCurrencyWalletRepositoryGroup/CryptoCurrencyWalletFirestoreGroupFactory.ts#create` | Factory selects real/mock provider and currency implementation, then injects it into a repository group | Selection constructs a group; it is not a same-interface client router forwarding each request |
| `functions/src/repositoryv2/debitCard/debitCard/delegate/DebitCardV2MySQLDelegatorFactory.ts#createByIssuer` | Issuer selects the Cherry/Sakura infrastructure implementation | Inspect each delegated implementation and its actual I/O; selection does not guarantee identical effects |

These examples support polymorphism, inheritance and composition inside the project's verified boundaries. They do not establish a universal client-router convention, approve legacy credential/error handling, or make a different project's client structure a Forbes rule. Prefer the existing Delegator/factory vocabulary where the target responsibility matches; introduce another seam only when the actual requirement warrants it.

For a provider-source change, first determine whether caller-visible behavior remains unchanged. Endpoint, account, credentials and payload translation can often stay in the client/adapter. New customer eligibility, settlement or financial policy still belongs with the responsible business layer. Distinguish provider representation corrections from policy using the authoritative requirement, not the class name.

Use [provider integration architecture choices](infrastructure-boundaries.md#provider-integration-architecture-choices) to compare alternatives and plan branch verification. These are bounded observations, not passing tests or whole-file compliance endorsements; reopen the actual source and callers for each task.
