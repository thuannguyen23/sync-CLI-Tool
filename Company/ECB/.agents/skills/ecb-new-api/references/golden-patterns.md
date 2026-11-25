# ECB Golden Pattern Search Hints

Search candidates only—re-open actual definitions and consumers in the current checkout before copying. Never copy a provider-write flow without inspecting its remote side effects.

| Need | Candidate Symbol / Module | Inspect Specifically |
|---|---|---|
| Query raw | `TimeDepositProductQueryUseCase.findRawById` | Domain `id`/`props` raw form & not-found contract |
| Query Prisma | `TimeDepositProductMySQLPrisma.findRawById` | Repository mapping against current Prisma schema |
| Create (2-phase) | `TimeDepositProductCreateUseCase.create`, `executeCreate` | Prepare/validate vs write split |
| Update | `TimeDepositProductUpdateUseCase.update` | Previous/current domain state flow |
| DI container | `AIFTInvestmentPosition` DIContainer | Port wiring (skip DI class for trivial logic) |
| Domain & Factory | `TimeDepositProductFactory` | Invariant validation & immutable construction |
| Pure Coordinator | `BankAccountDebitCardTopUpLimitCoordinator` | Pure cross-domain math over fetched objects |
| Error usage | `DebitCardRequestQueryService.findById` | Error ID & Factory usage |
| Provider port/adapter | `ICryptoCurrencyExchangeAPIRepository` / `CryptoCurrencyExchangeAPIService` | Outbound port vs private client boundary |
| Webhook history | `CoinPaymentsWebhookRequestHistoryCreateUseCase` | Prepare/write & idempotency tests |
| Helpers | `calculationHelper`, `currencyHelper`, `datetimeHelper` | Decimal precision & date utilities |
