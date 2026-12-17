# Historical pinned ECB codebase patterns

For supplied ECB ZIPs, start with [ECB scope](project-scope.md) and [ECB snapshots](profile-ecb.md). The pinned GitHub source below is a separate historical identity; do not use its line numbers, absence claims, methods or dependency versions as proof about either ZIP variant.

Use these bounded examples to locate real capabilities and check responsibility boundaries.
Existing code is supporting evidence; apply the task's authoritative rules and requirements separately.

## Contents

1. [Source snapshot](#source-snapshot)
2. [Paths and registration identity](#paths-and-registration-identity)
3. [Layer evidence](#layer-evidence)
4. [Verified method reuse](#verified-method-reuse)
5. [UseCase comment shape](#usecase-comment-shape)
6. [Transactions and numeric updates](#transactions-and-numeric-updates)
7. [External API boundary](#external-api-boundary)
8. [Legacy caveats and rule conflicts](#legacy-caveats-and-rule-conflicts)
9. [Applying this evidence](#applying-this-evidence)
10. [Provider integration architecture examples](#provider-integration-architecture-examples)

## Source snapshot

- Repository: `Gnagano/europe_chartered_bank_backend`; authenticated read verified **2026-11-28**.
- Observed default branch: `develop`; source commit: [`e8128d86aa531b4d1001a8e49b37deec9485553b`](https://github.com/Gnagano/europe_chartered_bank_backend/commit/e8128d86aa531b4d1001a8e49b37deec9485553b).
- Commit date: 2026-11-15; message: `Merge branch 'hotfix/v0.24.9'`.
- Complete recursive tree: `0701baef458c23680651586b87324a425a7a8f3f`; 5,016 entries; not truncated.
- Source links in the historical sections are pinned to this commit, including the displayed line numbers. The additional provider architecture examples identify their own revisions.
- **This source snapshot is not a future task ref or review base.** Resolve the actual task branch, PR, commit, or uploaded scope each time.
- The tree includes `functions/CLAUDE.md`; it has no root `AGENTS.md`. An uploaded archive containing additional instruction files is a separate source.
- Source reading does not establish passing tests, CI, runtime behavior, or whole-file correctness. No source example here is a complete compliance endorsement.

## Paths and registration identity

The source root is **`functions/src/`**. Preserve the actual case of every path.

| Concern | Verified path or routing evidence |
|---|---|
| HTTP mount | [functions/src/api.ts L198-L199](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/api.ts#L198-L199) |
| Registration controller | [functions/src/controller/user/customer/customersController.ts L135-L202](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/controller/user/customer/customersController.ts#L135-L202) |
| Request validation format | [functions/src/controller/user/customer/customer.format.ts L1-L36](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/controller/user/customer/customer.format.ts#L1-L36) |
| UseCase parameters and outputs | [functions/src/controller/user/customer/types/CustomerRegisterUseCase.type.ts L12-L26](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/controller/user/customer/types/CustomerRegisterUseCase.type.ts#L12-L26) |
| Preparation and execution | [functions/src/useCase/user/customer/CustomerRegisterUseCase.ts L111-L240](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/user/customer/CustomerRegisterUseCase.ts#L111-L240) |
| Domain/factory/type directory | `functions/src/domain/user/user/customer/Customer/` |
| Aggregate repository contract | `functions/src/domain/user/user/customer/ICustomerRepository.ts` |
| DB implementation / mapper | `functions/src/repository/user/customer/` and its `mapper/` subdirectory |
| ValueObject directory | `functions/src/value/bankAccount/bankAccountDebitCardTopUpDailyUsageId/` |

The current registration counterpart is `CustomerRegisterUseCase.register` → `executeRegister` for **`POST /v1/customers/register`**.
The complete tree has no file named `UserCreateUseCase.ts`; GitHub code search also returned no hits, which alone would not prove symbol absence.

**The supplied cross-project sheet is layout evidence only.** A `POST /users` / `UserCreateUseCase` spreadsheet example may define output columns.
Do not silently turn that example's names, endpoint, parameters, or business flow into the ECB specification.
Keep the supplied specification, verified existing implementation, and proposed change visibly distinct.

Case-sensitive examples include `service/bankAccount/BankAccount/` versus `domain/bankAccount/bankAccount/`,
and `service/signInHistory/lastLogin/` versus `domain/signInHistory/lastLogIn/`.
Discover real paths rather than deriving all paths from a class name.

## Layer evidence

| Layer | Path, symbol, and pinned lines | Bounded pattern demonstrated |
|---|---|---|
| Controller | [functions/src/controller/user/customer/customersController.ts L142-L185](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/controller/user/customer/customersController.ts#L142-L185): route handler, composition, `register` / `executeRegister` | Validation middleware and concrete adapter wiring; transaction/response caveats apply. |
| UseCase | [functions/src/useCase/user/customer/CustomerRegisterUseCase.ts L59-L109](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/user/customer/CustomerRegisterUseCase.ts#L59-L109): constructor; [register / executeRegister, 111–240](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/user/customer/CustomerRegisterUseCase.ts#L111-L240) | Inject contracts, construct services, coordinate their calls, pass prepared outputs into execution. Preparation includes I/O in this legacy flow. |
| QueryService | [functions/src/service/user/customer/CustomerQueryService.ts L15-L86](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/user/customer/CustomerQueryService.ts#L15-L86): constructor, `findRawById`, `findById` | Narrow query contract; missing-data and client/server error decisions at service boundary. |
| CreateService | [functions/src/service/user/customer/CustomerCreateService.ts L14-L42](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/user/customer/CustomerCreateService.ts#L14-L42): `createByRegisterParams`, `executeCreate` | Factory preparation separate from awaited repository persistence; execution returns the object. |
| UpdateService | [functions/src/service/user/customer/CustomerUpdateService.ts L14-L38](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/user/customer/CustomerUpdateService.ts#L14-L38): transition delegates; [executeUpdate / executeUpdateToVerified, 60–72](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/user/customer/CustomerUpdateService.ts#L60-L72) | Delegate state changes to domain methods; persist through update contract. |
| Coordinator | [functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpLimitCoordinator.ts L1-L77](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpLimitCoordinator.ts#L1-L77): `guaranteeAllowedToTopUp` | Cross-object checks/calculations over supplied domain objects, without DB/API dependency. Subtype-cast caveat applies. |
| DomainObject | [functions/src/domain/user/user/customer/Customer/Customer.ts L58-L100](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/domain/user/user/customer/Customer/Customer.ts#L58-L100): customer transitions | Returns new objects for updates; demonstrates immutable-style transitions, not universal factory-only compliance. |
| Factory | [functions/src/domain/user/user/customer/Customer/CustomerFactory.ts L15-L44](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/domain/user/user/customer/Customer/CustomerFactory.ts#L15-L44): `validate`, `create` | Validate props before construction and dispatch verified subtype. |
| ValueObject | [functions/src/value/bankAccount/bankAccountDebitCardTopUpDailyUsageId/BankAccountDebitCardTopUpDailyUsageId.ts L7-L20](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/value/bankAccount/bankAccountDebitCardTopUpDailyUsageId/BankAccountDebitCardTopUpDailyUsageId.ts#L7-L20): `getRawId`, `getFormattedId`; [factory validate/create, 19–54](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/value/bankAccount/bankAccountDebitCardTopUpDailyUsageId/BankAccountDebitCardTopUpDailyUsageIdFactory.ts#L19-L54) | Encapsulate structured ID and factory validation; `getProps` exposes the stored reference, so do not infer deep immutability. |
| ValueObject props | [functions/src/value/bankAccount/bankAccountDebitCardTopUpDailyUsageId/BankAccountDebitCardTopUpDailyUsageId.type.ts L5-L17](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/value/bankAccount/bankAccountDebitCardTopUpDailyUsageId/BankAccountDebitCardTopUpDailyUsageId.type.ts#L5-L17): props/format | Separate props and Joi format; a date-shape regex alone does not prove calendar-date validity. |
| ISP repository | [functions/src/domain/user/user/customer/ICustomerRepository.ts L26-L70](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/domain/user/user/customer/ICustomerRepository.ts#L26-L70): query/create/update types and composite | Services consume a narrow role contract; concrete repository implements the aggregate composite. |
| DB repository | [functions/src/repository/user/customer/CustomerMySQLPrisma.ts L20-L25](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/repository/user/customer/CustomerMySQLPrisma.ts#L20-L25): constructor; [findRawById / findById, 54–82](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/repository/user/customer/CustomerMySQLPrisma.ts#L54-L82); [create, 111–140](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/repository/user/customer/CustomerMySQLPrisma.ts#L111-L140) | Adapter owns Prisma client, DB query/write mapping, undefined-on-missing, factory hydration. |
| Mapper | [functions/src/repository/user/customer/mapper/CustomerMySQLPrismaMapper.ts L20-L42](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/repository/user/customer/mapper/CustomerMySQLPrismaMapper.ts#L20-L42): `rowToProps` | DB representation and joined rows map to domain props inside infrastructure. |
| External API | [functions/src/service/debitCard/DebitCardAPIService.ts L227-L239](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/debitCard/DebitCardAPIService.ts#L227-L239): `createTopUp`; [adapter recharge, 224–230](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/repository/debitCard/DebitCard/HyperCardAPIRepository.ts#L224-L230) | Business service delegates through provider contract; transport stays below the adapter. Trace enclosing transaction separately. |

## Verified method reuse

Reopen the relevant implementation at the task ref before selecting **REUSE**.
A method's presence does not establish matching authorization, state, currency, error, or concurrency semantics.

| Existing capability | Verified method and lines | Contract / downstream operation |
|---|---|---|
| Username uniqueness | [UserQueryService.guaranteeNotExistsByFields](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/user/user/UserQueryService.ts#L96-L112) | `IUserQueryRepository.isExistsByFields`; `UserMySQLPrisma.isExistsByFields` performs a lookup, not a DB uniqueness guarantee. |
| Specific username check | [UserQueryService.guaranteeNotExistsByUsername](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/user/user/UserQueryService.ts#L82-L94) | Same existence contract with username-specific error; compare required error semantics before substituting. |
| Active signup lookup | [SignUpRequestQueryService.findActiveByOobCode](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/userRequest/signUpRequest/SignUpRequestQueryService.ts#L21-L51) | `findRawByUniqueFields({ oobCode })`, expiry/status check, factory hydration. |
| Inviter lookup | [CustomerQueryService.findInviterById](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/user/customer/CustomerQueryService.ts#L196-L200) | Delegates to `findActiveById` → `ICustomerQueryRepository.findById`. |
| Invitation lookup | [InvitationQueryService.findByCustomer](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/invite/invitation/InvitationQueryService.ts#L27-L46) | `IInvitationQueryRepository.findById(customer.getId())`. |
| Authentication creation | [AuthenticationService.createUser / rollbackCreateUser](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/authentication/AuthenticationService.ts#L35-L51) | `IAuthenticationRepository` → Firebase adapter; external side effects. |
| Prepare customer | [CustomerCreateService.createByRegisterParams](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/user/customer/CustomerCreateService.ts#L21-L36) | `CustomerFactory.create`; no DB write in this method. |
| Persist customer | [CustomerCreateService.executeCreate](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/user/customer/CustomerCreateService.ts#L38-L42) | `ICustomerCreateRepository.create`. |
| Prepare/persist signup confirmation | [SignUpRequestUpdateService.confirm / executeUpdate](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/userRequest/signUpRequest/SignUpRequestUpdateService.ts#L14-L22) | `SignUpRequest.confirm`, then `ISignUpRequestUpdateRepository.update`. |
| Prepare/persist invitation | [InvitationCreateService.create / executeCreate](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/invite/invitation/InvitationCreateService.ts#L17-L42) | Invitation factory, then `IInvitationCreateRepository.create`. |
| Prepare/persist invitation codes | [UserInvitationCodeCreateService.createByCustomer / executeCreate](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/invite/userInvitationCode/UserInvitationCodeCreateService.ts#L19-L29) | Factory, then **`IUserInvitationCodeCreateRepository.createMultipleByUserInvitationCode`**. |
| Prepare/persist sign-in history | [SignInHistoryCreateService.create / executeCreate](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/signInHistory/signInHistory/SignInHistoryCreateService.ts#L18-L28) | Factory, then `ISignInHistoryCreateRepository.create`. |
| Prepare/persist last login | [LastLogInUpsertService.upsert / executeUpsert](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/signInHistory/lastLogin/LastLogInUpsertService.ts#L16-L26) | Factory, then `ILastLogInUpsertRepository.upsert`. |
| Check top-up limits | [BankAccountDebitCardTopUpLimitCoordinator.guaranteeAllowedToTopUp](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpLimitCoordinator.ts#L13-L77) | Domain predicates/calculations; returns daily/monthly maximums. |
| Guarded daily-usage increment | [BankAccountDebitCardTopUpDailyUsageUpsertService.upsertBySpotTransaction / executeUpsertV2](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageUpsertService.ts#L29-L81) | Prepare increment and condition, then `IBankAccountDebitCardTopUpDailyUsageUpsertRepository.upsertV2`. |

Registration first queries uniqueness and signup concurrently, then conditionally loads inviter/invitation.
Its first persistence group writes customer, signup confirmation, last login, and sign-in history;
only afterward does its second group write invitation and invitation codes: [executeRegister dependency ordering, 218–229](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/user/customer/CustomerRegisterUseCase.ts#L218-L229).
Preserve genuine dependencies when designing execution; `Promise.all` is not an instruction to parallelize every write.

## UseCase comment shape

Use [DebitCardTransferTransactionTopUpCreateUseCase.create, 115–245](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/transaction/debitCardTransaction/debitCardTransferTransaction/DebitCardTransferTransactionTopUpCreateUseCase.ts#L115-L245) as a bounded formatting/orchestration reference.
Its latest modifying commit on this snapshot is [`fcb9ed5a9cbb688a8cab4bcd1a333785da6d2cc4`](https://github.com/Gnagano/europe_chartered_bank_backend/commit/fcb9ed5a9cbb688a8cab4bcd1a333785da6d2cc4), dated 2026-09-22.

The observed section block is exactly five lines and **unnumbered**:

```typescript
/**
 *
 * Query service
 *
 */
```

| Section / operation label | Pinned lines in that UseCase |
|---|---|
| `Query service` | 120–124; `// [Query] DebitCard` at 126 |
| `Coordinator` | 166–170; cross-object call at 171–178 |
| `Create service` | 180–184; `// [Create] Transactions` at 186 |
| `Update service` | 201–205; `// [Update] BankAccount` at 207 |
| Prepared upserts | `// [Upsert] ...` at 217 and 225 |
| Matching execute comments | `[Upsert]` at 261/268, `[Create]` at 275, `[Update]` at 286 |

The typed preparation output is consumed by `executeCreate(outputs)`: [233–299](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/transaction/debitCardTransaction/debitCardTransferTransaction/DebitCardTransferTransactionTopUpCreateUseCase.ts#L233-L299).
Do not infer correct provider placement or complete compliance from the comment format.

## Transactions and numeric updates

The examined controllers inject transaction client `t` into DB repositories.
Repository constructors store `PrismaClient | Prisma.TransactionClient`; the examined UseCase/service signatures receive contracts or domain data.
This demonstrates **no transaction-type leakage in those signatures**, not a whole-repository guarantee or proof of DB-only transaction contents.

The daily-usage preparation creates a changed domain object, `usedAmount.increment`, and a `usedAmount.lte` condition.
See [upsertBySpotTransaction, 29–57](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageUpsertService.ts#L29-L57) and [result / upsertV2 contract, 44–58](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/domain/bankAccount/bankAccountDebitCardTopUpDailyUsage/IBankAccountDebitCardTopUpDailyUsageRepository.ts#L44-L58).
The DB adapter initializes a missing row, applies the condition in `updateMany.where`, applies the arithmetic update in `data`, and rejects `count !== 1`:
[BankAccountDebitCardTopUpDailyUsageMySQLPrisma.upsertV2, 184–260](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/repository/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageMySQLPrisma.ts#L184-L260).
The top-up UseCase persists monthly usage before daily usage, then transaction/account changes: [261–290](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/transaction/debitCardTransaction/debitCardTransferTransaction/DebitCardTransferTransactionTopUpCreateUseCase.ts#L261-L290).
Validate the enclosing transaction, unique constraints, and retry behavior for each new use; no concurrency test result is implied by this code reference.

## External API boundary

The verified call path is:
`DebitCardTransferTransactionTopUpCreateUseCase` → `DebitCardAPIService` → `IHyperCardAPIRepository` → `HyperCardAPIRepository` → `HyperCardApiClient` → Axios.

| Boundary | Pinned symbol and path |
|---|---|
| Business operation | [functions/src/service/debitCard/DebitCardAPIService.ts L227-L239](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/service/debitCard/DebitCardAPIService.ts#L227-L239): `createTopUp` |
| Provider contract | [functions/src/api/debitCard/hyperCard/IHyperCardAPIRepository.ts L107-L111](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/api/debitCard/hyperCard/IHyperCardAPIRepository.ts#L107-L111): `recharge(mcTradeNo, cardId, rechargeAmount)` |
| Adapter delegation | [functions/src/repository/debitCard/DebitCard/HyperCardAPIRepository.ts L224-L230](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/repository/debitCard/DebitCard/HyperCardAPIRepository.ts#L224-L230): `recharge` |
| Request/response transport | [functions/src/api/debitCard/hyperCard/client/HyperCardApiClient.ts L910-L943](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/api/debitCard/hyperCard/client/HyperCardApiClient.ts#L910-L943): `recharge`, request mapping, Axios, response check |
| Authentication alternative | [functions/src/repository/authentication/FirebaseAuth.ts L48-L67](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/repository/authentication/FirebaseAuth.ts#L48-L67): `createUser` / `rollbackCreateUser` |

These paths show that provider contracts can live under `src/api/`, while the auth contract lives under `src/domain/authentication/`.
Resolve the existing contract before proposing a new API interface or adapter.

## Legacy caveats and rule conflicts

- **Registration API inside transaction:** [controller transaction, 152–193](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/controller/user/customer/customersController.ts#L152-L193) encloses both UseCase methods; [auth create, 146–150](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/user/customer/CustomerRegisterUseCase.ts#L146-L150) is external I/O.
- **Registration response before commit:** [183–193](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/controller/user/customer/customersController.ts#L183-L193) emits the success response before the transaction callback resolves.
- **Registration credential propagation:** [193–201](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/user/customer/CustomerRegisterUseCase.ts#L193-L201) returns an extra password field not declared in `OutputsCustomerRegister`; do not copy it into templates or output tables.
- **Top-up API inside transaction:** [provider call, 292–296](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/useCase/transaction/debitCardTransaction/debitCardTransferTransaction/DebitCardTransferTransactionTopUpCreateUseCase.ts#L292-L296) remains inside [controller transaction, 284–331](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/controller/transaction/debitCardTransaction/debitCardTransferTransaction/debitCardTransferTransactionsController.ts#L284-L331). A completed local `Promise.all` does not commit the enclosing transaction.
- **Bounded positive response pattern:** top-up emits its response after the awaited transaction, [333–342](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/src/controller/transaction/debitCardTransaction/debitCardTransferTransaction/debitCardTransferTransactionsController.ts#L333-L342); this does not cure its provider-placement issue.
- **Domain/Coordinator limits:** direct `new Customer` transitions and the Coordinator's `BankAccount as DepositBankAccount` cast are observed behavior, not proof of factory-only construction or safe subtype validation.
- **Legacy instruction conflict:** [service-layer.mdc, 18–46](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/.cursor/rules/general/service-layer.mdc#L18-L46) assigns transaction management to Services; its metadata is 2025-05-15.
- **Other live conflicts:** [use-case-layer.mdc, 27–38](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/.cursor/rules/general/use-case-layer.mdc#L27-L38) requires all input validation in UseCases; [repository-layer.mdc, 27–38](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/.cursor/rules/general/repository-layer.mdc#L27-L38) requires blanket DB-error conversion.
- **Design-workflow conflict:** [business-logic-designer.md, 9–24](https://github.com/Gnagano/europe_chartered_bank_backend/blob/e8128d86aa531b4d1001a8e49b37deec9485553b/functions/.claude/agents/business-logic-designer.md#L9-L24) restricts its original initial-design workflow to Spreadsheet input and forbids code inspection. Do not apply that restriction to a user request explicitly requiring verified method reuse.

Treat these live instructions as conflicting evidence requiring the task's scoped authority decision.
Their presence in the repository does not override explicit user instructions or newer applicable project decisions.

## Applying this evidence

1. Resolve the accessible task source/ref and actual changed files; this reference supplies examples, not a change inventory.
2. Reopen candidate methods at that ref, inspect the relevant callers/contracts, and compare their behavior with the specification.
3. Classify each proposed capability as `REUSE`, `EXTEND`, `NEW`, or `UNVERIFIED`, with exact path, symbol, and evidence.
4. Separate preparation, domain checks, DB persistence, provider side effects, and response timing in the design/review.
5. Trace the full transaction callback across caller/callee boundaries; check type leakage and transaction lifetime separately.
6. If access is unavailable, report the saved evidence as this pinned historical snapshot; do not claim fresh verification.
7. Report only demonstrated defects or applicable rule violations; do not promote any example here into an automatic exception.

## Provider integration architecture examples

This additional source is separate from the historical snapshot above. It is a bounded design example, not a new mandatory ECB pattern.

- Observed on **2026-12-17**: `Gnagano/europe_chartered_bank_backend`, PR **#1244**, branch `review/ecb-1608-client-routing`, commit `48c4ffec3db4637f68ab1225ed630e449dbe6d4a`. The observed PR was draft; this reference does not establish merge or release approval.
- Client directory: `functions/src/api/investmentProvider/aift/client/` at that commit. Inspect `IAIFTAPIClient.ts`, `AIFTAPIClient.ts`, `AIFTAPIClientGeneral.ts`, `AIFTAPIClientPochi.ts` and `AIFTAPIClientRouter.ts` together with the consuming API repositories and entrypoint wiring.

```text
API repository -> IAIFTAPIClient -> AIFTAPIClientRouter
                                  -> General / primary connection
                                  -> Pochi / separate connection
```

`General` and `Pochi` inherit shared transport from `AIFTAPIClient` and implement the adapter-local interface. The router also implements that interface: report and annualized requests for A002 select Pochi; other funds select General; product metadata stays on General. The repositories retain Domain conversion and construction. This demonstrates an infrastructure variation behind a stable caller contract, not a requirement for every integration to have five client types.

The older Hyper alternative at local `develop` commit `c2a33faf47838e5b715034a6ecb64f6dc84ce84b` is `functions/src/repository/debitCard/DebitCard/HyperCardAPIRepository.ts#constructor`: it selects real/mock clients using `USE_HYPER_MOCK`. That is construction-time environment selection, not a same-interface client router choosing a source per request. Do not claim they are identical patterns.

**Bounded reuse:** consider such routing when multiple connections genuinely implement the same capability and repeating source selection would otherwise spread through adapters. Compare the extra interface/inheritance/router cost with the existing client or composition seam. Keep endpoint/account/credential details inside infrastructure; independently verify whether data adjustments preserve or change business meaning.

**Not endorsed by this example:** the Pochi snapshot filters both `created_at` and `sold_at`, so positions opened before the cutoff but closed afterward are excluded. Verify that behavior against the actual settlement requirement before reuse. Likewise, the trading-day offset is task-specific and does not authorize moving financial policy into transport code. Source inspection does not prove live configuration, history reconciliation, test success or whole-PR compliance.

For planning and review decisions, use [provider integration architecture choices](infrastructure-boundaries.md#provider-integration-architecture-choices). Reopen the actual task revision and preserve the canonical mapping, dependency, naming and error rules.
