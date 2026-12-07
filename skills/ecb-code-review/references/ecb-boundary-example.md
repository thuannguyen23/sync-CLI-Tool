# ECB boundary example — source-grounded, not a feature plan

This example refers only to the outer `functions/` root in the ECB ZIP identified in [profile-ecb](profile-ecb.md). It is an observational contract trace, not a READY feature plan, whole-file approval or executed test. Reopen source at the task's selected ref before reuse.

## 1. Raw reads, mapping and validation

The relevant adapter is `functions/src/repository/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageMySQLPrisma.ts`.

| Hop | Exact source / operation | Observed responsibility |
|---|---|---|
| Public port | `functions/src/domain/bankAccount/bankAccountDebitCardTopUpDailyUsage/IBankAccountDebitCardTopUpDailyUsageRepository.ts` | Explicit raw/Domain queries and numeric update capabilities; expand imported generic command contracts. |
| DB query | Adapter `#findRawAll` | Reads `this.prisma.bankAccountDebitCardTopUpDailyUsage.findMany`, then maps each row. |
| Read Mapper | `functions/src/repository/bankAccount/bankAccountDebitCardTopUpDailyUsage/mapper/BankAccountDebitCardTopUpDailyUsageMySQLPrismaMapper.ts#rowToProps` | Converts DB fields to Props; does not choose the public port result. |
| Validation and raw assembly | Adapter `#findRawAll` | Calls `BankAccountDebitCardTopUpDailyUsageFactory.validate(row.id, props)` after mapping, then returns `{id: row.id, props}`. |
| Factory / schema | `functions/src/domain/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageFactory.ts` and sibling `.type.ts` | Trace actual validation and the locked shared schema; a local reexport is not the complete schema implementation. |

The actual query has `// Mapper` and `// Validate` markers. This is a bounded formatting/mapping example, not proof of all data validity or runtime behavior. A native Prisma row leaking to the caller would violate the raw boundary; an outbound persistence mapper is not required to return Props merely because this inbound mapper does.

## 2. Absence and returned writes differ by method and source variant

In the same outer adapter, `findByBankAccountIdByBusinessDate` constructs a zero-usage Domain for an absent row, while `findByBankAccountIdByBusinessDateOrUndefined` preserves absence. The nested root instead has `findTodayByBankAccountId` and calculates dates internally. Do not replace one with another solely because the names describe daily usage.

`functions/src/domain/interface/repository/IRepository.ts` defines `ICreate<T>`, `IUpdate<T>` and `IUpsert<T>` as returning `Promise<T>`; deletes return void and existence predicates return boolean. The outer `functions/src/service/bankAccount/bankAccountDebitCardTopUpDailyUsage/BankAccountDebitCardTopUpDailyUsageUpsertService.ts` has Domain-returning execute methods, whereas the nested counterpart's `executeUpsert` declares void. Preserve the selected method's contract and actual caller use. Returned input Domain does not prove refreshed persisted fields or transaction commit.

## 3. Inspect the enclosing transaction before copying an execution example

Read both:

- `functions/src/controller/transaction/debitCardTransaction/debitCardTransferTransaction/debitCardTransferTransactionsController.ts` — the Prisma transaction callback and response owner.
- `functions/src/useCase/transaction/debitCardTransaction/debitCardTransferTransaction/DebitCardTransferTransactionTopUpCreateUseCase.ts#executeCreate` — DB operations followed by provider recharge.

In this observed flow, recharge after DB write promises is still inside the enclosing transaction callback. Use DI/comment structure only for its proven responsibility; do not advertise the entire flow as a safe external-effect template. Any feature change needs its actual business/provider recovery contract and applicable transaction rules.

## 4. Turn evidence into the requested output

A review links each demonstrated root cause to every violated canonical rule with source evidence. Any applicable violation prevents compliance; material unknowns prevent an eligible conclusion. A plan still needs the actual spec, resolved material blockers, the main table, linked infrastructure trace, file manifest and six Remarks labels. This observational example supplies no missing business decisions.
