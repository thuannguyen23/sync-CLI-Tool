# ECB archive profile — observed architecture and contracts

## Contents

- Source identity and coverage
- Dependency identity and aliases
- Role and naming map
- Return contracts: read port, implementation and caller
- Connected chain A: root top-up
- Connected chain B: AIFT provider query and composite read
- Coordinator roles and limits
- Variant differences that change reuse
- Additional bounded patterns and counterexamples
- Other role-specific contract evidence
- Applying this evidence to review and planning


After verifying [ECB scope](project-scope.md), use this profile to locate verified patterns, identify legacy exceptions and plan the next bounded source read. It does not replace normative rule cards, establish the authoritative implementation target, or approve whole files.

## Source identity and coverage

- Archive: europe_chartered_bank_backend.zip; SHA-256: 3bd5e2b7fb4e4778b366e1e2ee4dc1a8acaf547bb2d5644bc54de6c82749973e.
- Two distinct archive-relative application roots: functions/ and europe_chartered_bank_backend/functions/. Every source locator below retains its root.
- Do not silently merge the trees, infer that one is current from its position/version, or substitute an earlier GitHub commit for this ZIP. Resolve the task's target source before claiming reuse.
- First-party TS/TSX inventory: root 2,760 files / 229,986 lines; nested 2,619 files / 215,569 lines. Includes tests/support and ambient declarations, excludes dependencies/build output.
- TS comparison: 2,385 identical relative paths; 232 different; 143 root-only; 2 nested-only. The all-file comparison's 300 differing files is a different denominator.
- Semantic coverage: 116 directly read files, comprising 104 full files and 12 selected-range reads, totaling 10,097 lines; 72 additional nested counterparts were verified byte-identical, not independently reread.
- All 23 Coordinator file instances are covered by direct full-file reading or byte-identical comparison. Other files have structural coverage unless specifically included in the semantic ledger.
- Structural inventory used lexical import/declaration/signature extraction, not a TypeScript compiler or inferred-type analysis. All 5,379 source hashes matched the archive manifest.
- No application tests, typecheck, build, CLI entry point, database/provider calls or deployment were executed. Application source files were unchanged by this source inspection.

## Dependency identity and aliases

| Variant / concern | Exact evidence | Reuse limit |
|---|---|---|
| Root shared package | functions/package.json 59: @ecb/domain-types → Gnagano/europe_chartered_bank_domain_object; functions/yarn.lock 426–433 resolves version 0.24.2 at fb0b49d0a2c9e828ab4a867d9db01c41e7b1be89 | Use the locked commit; do not replace it with a branch head. |
| Nested shared package | europe_chartered_bank_backend/functions/package.json 57 names a branch; europe_chartered_bank_backend/functions/yarn.lock 426–433 resolves version 0.21.2 at 3421e71f6e3a7ca0c4354ba9ac9756ccf5c3e120 | Its dependency implementation was not semantically inspected. |
| Import aliases | functions/tsconfig.json 3–5 and europe_chartered_bank_backend/functions/tsconfig.json 3–5: baseUrl src; @config/* → config/* | No universal @/ alias is established by these configurations. |
| Runtime context | functions/package.json 55: Node 24; functions/tsconfig.json 24: es2022. europe_chartered_bank_backend/functions/package.json 53: Node 20; europe_chartered_bank_backend/functions/tsconfig.json 24: es2017. Manifests use Prisma/client 6.19.3 versus 5.15.0. | Context differs; versions do not establish source authority or successful builds. |

The installed shared package contents are absent from the ZIP. Selected remote source reads close only the following root-lock schema gap; absence from the ZIP is not inaccessibility.

| Root pinned dependency source at fb0b49d0a2c9e828ab4a867d9db01c41e7b1be89 | Symbol / lines | Established fact |
|---|---|---|
| src/shared/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsage.type.ts | BankAccountDebitCardTopUpDailyUsageProps, 1–8 | Required account/date/amount/monthly-usage fields, optional timestamps. |
| src/shared/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsage.format.ts | BankAccountDebitCardTopUpDailyUsagePropsFormat, 1–7 | Adds required ID to the imported Props schema. |
| src/shared/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsage.format.internal.ts | bankAccountDebitCardTopUpDailyUsageProps, 1–17 | Required IDs, date-shaped string, nonnegative amount and optional timestamp formats. |

These three files are selected schema evidence, not a complete dependency audit or proof of runtime validation. Root has 107 source files importing @ecb/domain-types; nested has 25. A reexport file is not evidence that validation is missing.

## Role and naming map

Classify actual dependencies and behavior before applying a suffix-based rule. Paths mix case and repeat entity directories; preserve the target tree's spelling.

| Role | Observed names / organization | What to inspect |
|---|---|---|
| HTTP entry | *Controller.ts, often plural; mounts in src/api.ts | Request middleware, adapter/UseCase composition, transaction callback, response timing. |
| Business UseCase | *Query/Create/Update/DeleteUseCase; named Parameters*/Outputs* often in controller/types | Constructor ports, Services, preparation versus execute*, callers and result envelope. Query UseCases need no execute phase. |
| Composition | *.DIContainer.ts in controller/cron; useCaseInitializer.ts under useCase | Role-specific concrete imports; the directory alone does not make it business orchestration. |
| QueryService | *QueryService | Owning port, cardinality, raw versus behavioral Domain/collection, absence versus contextual error. |
| Mutation Service | *Create/Update/Upsert/DeleteService | Prepared Domain/result, persistence capability and exact execute return. Port name does not prove its capability set. |
| Other Service | DebitCardAPIService, AuthenticationService, *ManagerService, *InviteeContributionService | API effects, multi-domain orchestration or value management; do not apply every QueryService restriction indiscriminately. |
| Coordinator | *Coordinator in service and useCase | Pure cross-object coordination; exact input/output; distinguish observed Factory/arithmetic/cast behavior from approved ownership rules. |
| Entity / Factory | Entity/Entity.ts, Entity.type.ts, EntityFactory.ts; nearby I*Repository | Identity, Props, invariants, behavior, constructors and available getId/getProps/getRaw methods. Not a mandatory quartet for every type. |
| Collection / composite | Plural DomainObjects<T> subclasses; *Composite | Behavioral collection, child completeness, grouping/aggregation, mutability and multiple-source assembly. |
| Value / result type | TimeZonedTime, BankAccountSerialNumber, monitor Props | May have no ID, raw envelope, port or Factory. Inspect actual state and methods. |
| Port | I*Repository and narrow Query/Create/Update/Upsert aliases; ports also in api, value and mail | Declared capability intersection and contract; older abstract IPNRepository lives in repository. |
| Prisma adapter / mapper | *MySQLPrisma; *MySQLPrismaMapper.rowToProps | Direct ORM queries, injected PrismaClient/TransactionClient, row→Props, validation, identity and Domain/raw output. |
| Firestore infrastructure | *Firestore, Collection, CollectionGroup | Snapshot/write-handle contracts below adapters; optional Transaction/WriteBatch composition. |
| Provider adapter / client | *APIRepository, also AIFTInvestmentProductRepository/FirebaseAuth; client + request factory + Format | Transport response versus domain-facing output; ID/cardinality validation and error conversion. |
| Mail / other entry | I*MailService/*TriggerMailService, MailQueryFirestore; cron, command, index/pubsub | Effectful adapters, scheduled entry composition and CLI side effects; these are not ordinary Domain Services. |
| Boundary support | middleware, request roles, response/error factories, CSV formats, config, helpers, provider policy | Framework/parsing/validation role; avoid imposing Entity output on infrastructure helpers. |

No first-party declared class/interface/type ending in Table or Delegator, and no *ResponseMapper.ts file, was found in either tree. BankTransactionTypeTable model/directory names are not an infrastructure Table layer. Do not add an unobserved storage/strategy layer to an ECB plan without evidence in the selected source and feature contract. Absence of a named ResponseMapper does not repeal a normative response→Props requirement for new/modified mapping.

## Return contracts: read port, implementation and caller

| Family | Exact bounded evidence | Consequence |
|---|---|---|
| Persistence Domain return | functions/src/domain/interface/repository/IRepository.ts: ICreate/IUpdate/IUpsert, 61–71 | Promise<T> is the actual shared declaration; a universal “all writes return void” description is false. |
| Delete / existence | functions/src/domain/interface/repository/IRepository.ts: IDeleteById/IDeleteByFields, 73–79; IIsExistsById/IIsExistsByFields, 53–59 | Delete returns Promise<void>; declared existence returns boolean. |
| Legacy cardinality | functions/src/domain/interface/repository/IRepository.ts: IFindRawByFields, 18–20; IFindAll, 29–31 | Raw ByFields returns an array; IFindAll<T> can use a collection class. Name alone is insufficient. |
| Required/default Domain | functions/src/repository/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageMySQLPrisma.ts: findByBankAccountIdByBusinessDate, 80–124 | Missing row yields a zero-usage Domain; separately named OrUndefined at 126–146 preserves ordinary absence. |
| Domain raw | functions/src/repository/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageMySQLPrisma.ts: findRawAll, 46–63; functions/src/repository/aift/aiftInvestmentProduct/AIFTInvestmentProductRepository.ts: findRawById, 53–68 | Validated domain {id, props}, not provider JSON, ORM row or Props alone. |
| Domain / collection / raw array | functions/src/service/aift/aiftInvestmentProduct/AIFTInvestmentProductQueryService.ts: findAll/findRawManyOpen/findById/findManyAllByIds/findRawById, 26–101 | Different representations have different behavior/cardinality; inspect the chosen method. |
| Named output / write result | functions/src/controller/transaction/debitCardTransaction/debitCardTransferTransaction/types/DebitCardTransferTransactionTopUpCreateUseCase.type.ts: Parameters*/Outputs*, 13–27; functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageUpsertService.ts: upsertBySpotTransaction/executeUpsert/V2, 29–82 | Preparation includes Domain plus numeric update/condition data; execute returns Domain. Returned input is not automatically refreshed database state. |
| Props / scalar / explicit DTO / void | functions/src/api/debitCard/hyperCard/IHyperCardAPIRepository.ts, 29–125: balance, estimateRecharge, getCardByCardTypeId, recharge, secured URL | Follow each declared capability; provider-derived type leakage is a separate boundary concern. |
| Authentication / wallet values | functions/src/domain/authentication/IAuthenticationRepository.ts, 1–51; functions/src/api/cryptoCurrency/ICryptoCurrencyWalletAPIRepository.ts: issueNewAddress, 1–14 | Strings, identity DTOs and void are actual contracts; do not fabricate an Entity merely to fill a plan. |
| Map / scalar collection behavior | functions/src/domain/transaction/bankTransaction/BankSpotTransactionV2/BankSpotTransactionsV2/BankSpotTransactionsV2.ts: totals/groupByBankAccountId, 27–75 | Numbers and Map<string, BankSpotTransactionsV2> are supported Domain behavior outputs. |
| SDK / transport / unknown boundary | functions/src/infrastructure/firebase/firestore/collections/collection/Collection.ts: fetchSpecific/create/update, 10–83; functions/src/api/cryptoCurrency/coinPayments/v2/parameter/CoinPaymentsV2APIRequestParameterFactory.ts: create, 18–51; functions/src/helper/cryptoCurrency/coinPaymentsV2WebhookHelper.ts: parseCoinPaymentsV2Webhook, 60–89 | Snapshots/write handles, AxiosRequestConfig<string> and Record<string, unknown> belong to inspected lower boundaries, not automatically to Domain/UseCase ports. |

Optionality, null, synthetic default, empty collection, throw, cardinality, representation and side effect are separate contract dimensions. Keep stricter new-code naming/command rules separate from these observations.

## Connected chain A: root top-up

| Boundary | Exact archive-relative source / symbol / lines | Established behavior |
|---|---|---|
| HTTP / transaction | functions/src/controller/transaction/debitCardTransaction/debitCardTransferTransaction/debitCardTransferTransactionsController.ts: router.post, 272–351; $transaction, 284–331 | Constructs adapters with transaction client, invokes create then executeCreate, awaits transaction, responds at 333–342. |
| Orchestration | functions/src/useCase/transaction/debitCardTransaction/debitCardTransferTransaction/DebitCardTransferTransactionTopUpCreateUseCase.ts: constructor, 67–113; create, 115–245; executeCreate, 247–299 | Abstract ports→Services; explicit date/month; query/Coordinator/preparation; named outputs; monthly usage before daily, then transaction/account writes, then recharge. |
| Query / mutation | functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageQueryService.ts, 19–70; functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageUpsertService.ts, 29–82 | Default versus optional lookup; Domain behavior prepares updated Domain and guarded numeric update data. |
| Domain / port | functions/src/domain/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsage.ts: getProps/getRaw/transitions/allowance, 22–84; functions/src/domain/bankAccount/bankAccountDebitCardTopUpDailyUsage/IBankAccountDebitCardTopUpDailyUsageRepository.ts, 29–103 | Domain behavior and typed query/update capabilities; upsert result separates object state from DB increment/condition. |
| Persistence / mapping | functions/src/repository/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageMySQLPrisma.ts: upsertV2, 184–260; functions/src/repository/bankAccount/bankAccountDebitCardTopUpDailyUsage/mapper/BankAccountDebitCardTopUpDailyUsageMySQLPrismaMapper.ts: rowToProps, 8–28 | Initialize then conditionally updateMany; require count one; mapper converts row fields; adapter returns the supplied Domain. |
| Provider branch | functions/src/service/debitCard/DebitCardAPIService.ts: createTopUp, 252–263 → functions/src/api/debitCard/hyperCard/IHyperCardAPIRepository.ts: recharge, 108–112 → functions/src/repository/debitCard/DebitCard/HyperCardAPIRepository.ts: recharge, 225–231 → functions/src/api/debitCard/hyperCard/client/HyperCardApiClient.ts: recharge, 910–949 | Client performs transport and returns provider payload; repository discards it to preserve void command. |

Bounded positive examples: separate mapping, typed preparation, explicit atomic-update capability, dependency ordering and response after the awaited transaction. **Counterexample:** recharge at UseCase 292–296 remains inside the controller's transaction callback. Completion of Promise.all is not commit; do not copy provider placement from this chain.

## Connected chain B: AIFT provider query and composite read

| Boundary | Exact source / symbol / lines | Established behavior |
|---|---|---|
| HTTP → UseCase | functions/src/controller/aift/AIFTInvestmentProductsController.ts: GET /:id, 117–140 → functions/src/useCase/aift/aiftInvestmentProduct/AIFTInvestmentProductQueryUseCase.ts: findById, 19–24 | Composes client/adapter and returns a named Domain output; controller sends the Domain directly, an observed response exception. |
| Service / port | functions/src/service/aift/aiftInvestmentProduct/AIFTInvestmentProductQueryService.ts, 26–101; functions/src/domain/aift/aiftInvestmentProduct/aiftInvestmentProduct/IAIFTInvestmentProductRepository.ts, 20–47 | Required service lookup, optional repository lookup, collection and raw modes. |
| Adapter / format / client | functions/src/repository/aift/aiftInvestmentProduct/AIFTInvestmentProductRepository.ts: findAll/findById/findRawById, 23–68; functions/src/api/investmentProvider/aift/client/format/AIFTAPIFormat.ts: toProps, 19–38; functions/src/api/investmentProvider/aift/client/AIFTAPIClient.ts: getAllProducts/getProductById, 158–229 | Provider adapter lacks APIRepository suffix; maps Props, chooses identity, validates and constructs raw/Domain; client returns provider arrays or nullable response. |
| Collection / entity | functions/src/domain/aift/aiftInvestmentProduct/aiftInvestmentProduct/AIFTInvestmentProduct/AIFTInvestmentProducts.ts, 1–27; functions/src/domain/aift/aiftInvestmentProduct/aiftInvestmentProduct/AIFTInvestmentProduct/AIFTInvestmentProduct.ts, 1–152 | First-class collection and product behavior; this entity has getId/getProps but no getRaw. |
| Composite | functions/src/repository/aift/aiftInvestmentFund/aiftInvestmentFundComposite/AIFTInvestmentFundCompositeMySQLPrisma.ts: buildComposite/findById/findByIds/findByFields, 35–254; functions/src/domain/aift/aiftInvestmentFund/AIFTInvestmentFundComposite/IAIFTInvestmentFundCompositeRepository.ts, 1–29 | Joins fund/representative round/accounts; optional or collection output; incomplete children affect results. |

Counterexamples: client unsuccessful-list response becomes [] at 173–175 and product failure/miss becomes null at 205–212; these do not justify treating failures as absence. AIFTAPIFormat.toAdminRawDataList at 49–56 allocates raw identity envelopes, unlike the normative response→Props-only mapper responsibility. Composite findByFields at 166–254 uses IN/relations, contrary to strict equality-only naming for new code.

## Coordinator roles and limits

No repository/API I/O occurs in the inspected Coordinator bodies. That does not approve every calculation, Factory call, cast, method name or new Coordinator introduction.

| Exact archive-relative Coordinator path | Symbols / lines | Observed role / output |
|---|---|---|
| functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpLimitCoordinator.ts | guaranteeAllowedToTopUp 13–77; calculateTopUpAllowance 79–105 | Cross-object guard returns dailyUsedAmountMaximum/monthlyUsedAmountMaximum; allowance object; observed subtype cast. |
| functions/src/service/bankAccount/bankAccountDebitCardProductTopUpFeeRate/BankAccountDebitCardProductTopUpFeeRateCoordinator.ts | findRawManyBankAccountTopUpFeeRatesByDebitCards 13–45 | Raw array; default object built with Factory. This non-monitor find* is legacy naming evidence. |
| functions/src/service/debitCard/DebitCardOperation/DebitCardOperationCoordinator.ts | guaranteeMatchesNotification 18–51 | Void/throw consistency and replay guard; root-only. |
| functions/src/service/debitCard/DebitCardProduct/DebitCardProductReissuableCoordinator.ts | filterReissuableProducts 15–56 | Cross-collection filter → raw array; root-only. |
| functions/src/service/debitCard/DebitCardReplacementCancelOperation/DebitCardReplacementCancelOperationCoordinator.ts | guaranteeCanAssociate 15–42 | Void/throw association guard; root-only. |
| functions/src/service/debitCard/DebitCardCancelOperationRefund/DebitCardCancelOperationRefundCoordinator.ts | determineRefundStart 25–62; calculateNextTopUp 147–228; calculateBankDepositAmountUSD 230–236 | Discriminated decision, structured string-money result and scalar; inline arithmetic/state decisions need ownership review. |
| functions/src/useCase/aift/aiftBalance/AIFTInvestmentLedgerAccountMonitorCoordinator.ts | findInconsistencies 31–59; hasInconsistency 109–116 | Typed result with Props arrays/nullables, then boolean; round/position monitor counterparts follow this role. |
| functions/src/useCase/aift/aiftBalance/AIFTInvestmentFundRoundMonitorCoordinator.ts | findInconsistencies 16–34; hasInconsistency 36–38 | Named monitor result and boolean. |
| functions/src/useCase/aift/aiftBalance/AIFTInvestmentPositionMonitorCoordinator.ts | findInconsistencies 16–35; hasInconsistency 37–39 | Named monitor result and boolean. |
| functions/src/useCase/aift/aiftInvestmentFund/AIFTInvestmentFundMonitorCoordinator.ts | collectStartThresholdReachedOpenFunds 7–21; collectFundraisingGoalReachedFunds 23–37 | Domain collection selection using predicates. |
| functions/src/useCase/aift/aiftInvestmentPosition/aiftInvestmentPerformanceReport/AIFTInvestmentPerformanceReportMonitorCoordinator.ts | createMonitorStartDateMappedByFundId 9–43; createSyncItems 45–79 | Dictionary and Factory-built collection; observed arithmetic/Factory ownership. |
| functions/src/useCase/aift/aiftInvestmentPosition/aiftInvestmentPerformanceReport/AIFTInvestmentPerformanceReportDistributeCoordinator.ts | createDistributionMonitorOutputs 25–47; resolveDistributeDependencies 49–91; buildPerformanceDistributionProps 128–239 | Map, dependency object and Props; delegates behavior but also combines amounts. |
| functions/src/useCase/aift/aiftInvestmentPosition/aiftInvestmentPosition/AIFTInvestmentPositionUpsertCoordinator.ts | issueAIFTInvetmentPositionId 10–17 | Existing/new string ID; spelling is the actual symbol, not a naming recommendation. |
| europe_chartered_bank_backend/functions/src/useCase/debitCard/debitCardOperation/DebitCardOperationUpdateCoordinator.ts | resolveCompletedOldCardCancellationRequestOrUndefined 14–38; resolveRejectedOldCardCancellationRequestOrUndefined 40–64 | Domain/undefined, error on required missing relation; nested-only. |

Preserve source-specific rules for introducing Coordinators. Do not widen a normative monitoring findInconsistencies exception to every observed find* method or infer that all Coordinators return void.

## Variant differences that change reuse

| Concern | Root evidence | Nested evidence / consequence |
|---|---|---|
| Daily lookup | functions/src/repository/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageMySQLPrisma.ts: explicit-date/default/optional, 80–146 | europe_chartered_bank_backend/functions/src/repository/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageMySQLPrisma.ts: findTodayByBankAccountId 76–119 computes dates internally. |
| Daily write / execute | functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageUpsertService.ts: result preparation and Domain-returning execute methods, 29–82 | europe_chartered_bank_backend/functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageUpsertService.ts: preparation returns Domain 18–26; executeUpsert Promise<void> 28–34. Nested adapter simple upsert/update 121–173; no root V2 capability. |
| Top-up guard | Root Coordinator above returns ceiling object at 73–76 | europe_chartered_bank_backend/functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpLimitCoordinator.ts: guaranteeAllowedToTopUp 13–71 returns void; calculateTopUpAllowance 73–99. |
| Operation transition | functions/src/useCase/debitCard/debitCardOperation/DebitCardOperationUpdateUseCase.ts: update 97–165; executeUpdate 225–266; conditional cancellation update before card update, replay handling | europe_chartered_bank_backend/functions/src/useCase/debitCard/debitCardOperation/DebitCardOperationUpdateUseCase.ts: update 123–197; executeUpdate 279–312; nested-only Coordinator and replacement request execution. Do not synthesize a hybrid flow. |
| Composition | functions/src/useCase/debitCard/debitCardOperation/useCaseInitializer.ts, 1–98 | europe_chartered_bank_backend/functions/src/useCase/debitCard/debitCardOperation/useCaseInitializer.ts, 1–47: different injected dependencies and available flows. |
| Shared schema | functions/src/domain/authenticator/Authenticator/Authenticator.type.ts, 1–7: package reexport | europe_chartered_bank_backend/functions/src/domain/authenticator/Authenticator/Authenticator.type.ts, 1–17: local interface/Joi. Inspect dependency at that variant's lock. |

## Additional bounded patterns and counterexamples

- Firestore: functions/src/infrastructure/firebase/firestore/collections/collection/Collection.ts 10–83 returns SDK snapshot/write types; functions/src/repository/settings/maintenance/MaintenanceFirestore.ts 24–82 maps to Domain, throws on missing settings, returns Domain on update.
- Older abstract adapter family: functions/src/repository/cryptoCurrency/instancePaymentNotification/IPNRepository.ts 1–20 declares find/create/update; functions/src/repository/cryptoCurrency/instancePaymentNotification/CoinPaymentDepositIPNFirestore.ts 40–130 returns Domain or structured {ipn, userId}; functions/src/repository/cryptoCurrency/instancePaymentNotification/IPNRepositoryFactory.ts 1–36, selects adapter by subtype.
- Scheduled/mail chain: functions/src/cron/aift/aiftBalanceCommands.ts: monitorAIFTBalances 12–94 → functions/src/cron/aift/aiftBalanceCommands.DIContainer.ts 25–88 → functions/src/mail/aift/AIFTInvestmentFundTriggerMailService.ts: reportBalanceInconsitency 21–147. Parallel monitor results lead to conditional Firestore mail; mail is an effectful adapter.
- Factory role depends on location: functions/src/repository/transaction/bankTransactionV2/BankSpotTransactionV2MySQLFactory.ts 1–38 selects a concrete repository; functions/src/service/transactions/transactionsCryptoCurrencyExchange/TransactionsCryptoCurrencyExchangeCreateServiceFactory.ts 1–60 selects a Service; neither is Domain hydration.
- Value/collection mutability: functions/src/domain/interface/iterator/DomainObjects.ts: constructor/add 7–13 retains/mutates items; functions/src/value/datetime/TimeZonedTime.ts: addMonth/minusMonth 60–70 mutates held Moment; functions/src/value/serialNumber/bankAccountSerialNumber/BankAccountSerialNumber/BankAccountSerialNumber.ts: getProps 23–25 returns its reference. Do not describe all existing objects as immutable.
- Boundary exceptions: functions/src/domain/debitCard/debitCardHyper/hyperNotification/OperationNotification/OperationNotificationFactory.ts: createFromRequest 47–73 reads Express request; functions/src/api/storage/IStorageAPIRepository.ts 1–51 exposes Express.Response/File. These are observed outward dependencies, not permission to add them to Domain.
- Provider identity/cardinality: functions/src/repository/debitCard/DebitCard/HyperCardAPIRepository.ts: getCardByCardTypeId 239–243 selects cardDetails[0]; functions/src/api/debitCard/hyperCard/client/HyperCardApiClient.ts: getCardByCardTypeId 423–455 does not enforce exact returned ID/cardinality in this inspected path. Its getCardCancellationRecords 1025–1062 also maps some Axios errors to undefined.
- Guaranteed-operation naming is real but family-scoped: functions/src/service/debitCard/DebitCardOperation/DebitCardOperationQueryService.ts 30–125 has void/throw guards including guaranteeNoCancelPendingOrThirdPartySuccessOperation 97–110. Its filtered findRawAllByDebitCardId 134–141 remains a legacy All-name exception.
- Multi-domain Service exception: functions/src/service/aift/aiftInvestmentPosition/AIFTInvestmentPosition/AIFTInvestmentPositionInviteeContributionService.ts: overloaded constructor 44–114; preparation 116–264; execution 278–304. This is not general permission for a single-domain QueryService to orchestrate unrelated repositories.
- Root webhook infrastructure: functions/src/controller/webhook/cryptoCurrency/coinPayments/coinPaymentsV2WebhookController.ts 85–147 verifies/records request, 171–285 executes transaction/response; functions/src/infrastructure/cryptoCurrency/coinPayments/v2/webhook/CoinPaymentsV2WebhookAuthenticator.ts: verify 47–114 returns true or throws. Trace effect placement independently.
- Error/validation roles: functions/src/error/error/ClientError/ClientErrorFactory.ts: createByErrorId 24–48 is the actual factory; functions/src/middleware/validateParams.ts 1–41 checks Joi errors without assigning transformed result.value. Do not invent error helpers or assume coercions propagate.
- Passive audit must not import runtime entry modules: functions/src/command/prisma/seedByCSV.ts 1–32 starts transaction work at top level; functions/src/config/runtimeSecrets/load.ts 1–21 loads configuration; functions/src/index.ts 1–71 wires Firebase exports. Source reading is sufficient for role evidence.

## Other role-specific contract evidence

These examples broaden the role map without creating new mandatory layers.

| Exact source / symbol / lines | Bounded use |
|---|---|
| functions/src/service/debitCard/DebitCardAPIService.ts: guaranteeBalanceMasterAccount/guaranteeBalanceMasterAccountForTopUp, 35–98 | Observed guarantee* methods return balance/object; do not extend the void QueryService guarantee rule to describe every existing symbol. |
| functions/src/service/bankAccount/BankAccountSerialNumber/BankAccountSerialNumberManagerService.ts: issueNewId methods/executeUpdate, 46–101; functions/src/value/serialNumber/bankAccountSerialNumber/IBankAccountSerialNumberManager.ts, 1–37 | Value-oriented port and before/after serial values, rather than an Entity persistence quartet. |
| functions/src/api/debitCard/hyperCard/client/policy/HyperCardApiClient.policy.ts: shouldUseResendPin, 13–36 | Provider policy returns boolean or throws; this sole implementation path is not a universal Domain Policy architecture. |
| functions/src/request/role/user/customer/Customer.role.ts, 1–53; functions/src/csv/debitCard/debitCardInventory/DebitCardInventoryCSV.type.ts, 1–74 | Role mapping and CSV/Joi boundary contracts; existence alone does not establish active route wiring or Domain invariants. |
| functions/src/helper/calculation/calculationHelper.ts, 1–57: Decimal wrappers/roundByDecimal | Numeric results use toNumber; roundByDecimal 44–47 supplies precision without explicit rounding mode. Do not describe it as guaranteed floor. |
| functions/src/mail/service/IMailQueryService.ts, 1–9; functions/src/mail/service/MailQueryFirestore.ts, 1–124 | String/string[] query port and concrete Firestore adapter, despite Service-like naming/location. |
| functions/src/infrastructure/prisma/Prisma.type.ts, 1–28 and 464–471; functions/src/prisma/createPrismaClient.ts, 1–27 | ORM payload/join aliases and bootstrap belong below business ports. No environment values are needed to establish their role. |

## Applying this evidence to review and planning

- For reuse, name source identity, exact path/symbol, role, input, success representation, cardinality/absence, errors, effects and transaction owner; confirm port/implementation/caller agreement.
- Distinguish observed contract, positive bounded example, legacy counterexample, normative requirement and unresolved source conflict. A file can supply both useful structure and violations.
- Preserve the explicit new/expressly-renamed query naming scope, equality-only ByFields, mapper responsibility and inward-dependency rules without rewriting the description of existing methods to pretend they comply.
- Project instruction evidence is separately scoped: root AGENTS.md 8–17 forbids promoting legacy into hard rules and permits controller transaction/DI; .agents/project.md 5–7 warns against live verification; nested europe_chartered_bank_backend/AGENTS.md 7–9 references a different rules directory and says numeric score is not required.
- Those source instructions do not authorize governance workflows, code edits or external actions during a skills-only audit. Resolve task-specific authority rather than applying every historical instruction simultaneously.
- Extend only affected chains when planning/reviewing: source inventory is not semantic approval, read tests are not passing tests, absent ZIP dependency content is not proven inaccessibility, and a selected external schema read is not a complete package audit.
