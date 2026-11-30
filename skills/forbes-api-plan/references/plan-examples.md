# Forbes worked planning examples

These examples teach the output contract. Business requirements below are **synthetic**, not customer-approved features. Existing paths/methods refer to the supplied Forbes ZIP in [profile-forbes](profile-forbes.md). Reopen actual task source before reuse. No application test, implementation or provider operation is claimed.

## Contents

1. BLOCKED: unspecified timeout/retry outcome
2. READY: explicitly requested query rename
3. Main table and infrastructure trace
4. Exact file manifest and verification
5. Wrong project

## 1. BLOCKED: unspecified timeout/retry outcome

**Synthetic request:** Add immediate retry for a Sakura top-up when the allocation POST times out; the request does not define how to treat an operation the provider may already have accepted, or how to identify that operation on retry.

**Readiness: BLOCKED.** Existing Forbes capability evidence is available, but a material provider/business contract is missing. Implementation tables and a proposed file-change manifest are withheld.

| ID | Type | Requirement/source | Missing detail | Why the decision matters | Existing evidence | Exact customer question |
|---|---|---|---|---|---|---|
| B01 | Provider outcome / duplicate effect | Synthetic request, timeout retry | Whether timeout means failure, unknown acceptance or an operation to reconcile; stable provider identity and allowed re-submission behavior | Immediate resubmission can create a different effect from querying/reconciling the original operation | `functions/src/api/debitCard/sakura/ITransferDebitCardTransactionSakuraAPIRepository.ts`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/TransferDebitCardTransactionSakuraAPIRepository.ts`; actual create/lookup contracts must be read together | After a timeout, what identifies the original allocation, and must the backend query that operation or is re-submission authorized under a documented idempotency contract? |

This is an observational capability inventory. A method named retry/rollback or another provider's behavior cannot supply the missing answer. Do not invent a new state, outbox, rounding policy or provider guarantee. When the actual answer is available, recheck readiness and build that task's tables.

## 2. READY: explicitly requested query rename

**Synthetic spec — `SYN-FPB-QUERY-RENAME`, local requirement IDs:**

- **RQ-01:** In the ForbesPoint query chain, rename `findRawAllByUserId` to `findRawManyByUserId` in the contract, implementation, callers and test double. Update the corresponding local capability alias to match its renamed method.
- **RQ-02:** Preserve existing HTTP routes, request parameters, authentication/ownership, response shape and error/absence behavior.
- **RQ-03:** Preserve query predicates, mapping, validation, DB/provider effects and connection ownership. No schema, dependency, shared-package or unrelated cleanup change.

**Readiness: READY for plan review.** Target: `forbes_private_bank_functions.zip`, `functions/`, SHA-256 `72ea023b24b78c9b51a12bcf043e5b7b6c623cbbc0c1b436aa3aed4663e5e7fd` (abbreviated **FPB-ZIP** below). No material blocker remains for this deliberately narrow rename. RQ-01 makes the new name enforceable; this is not a blanket legacy naming migration. No official UseCase ID was supplied.

### Endpoint map

| Endpoint / trigger | Spec source | Controller + route | Validator / params / response | Auth / ownership | Transaction/provider boundary | Change |
|---|---|---|---|---|---|---|
| GET `/forbes-points/user/:userId` (application-relative; host/function prefix not invented) | RQ-01/RQ-02 | `functions/src/api.ts` mount `/forbes-points`; `functions/src/controllers/forbesPoint/forbesPointsController.ts#router.get('/user/:userId')` | Existing `req.params.userId`; `createResponse(res,{data:outputs})`; no transport change | Existing `AuthenticationUseCaseFactory` and `guaranteeAuthorizedAndValidId(token,userId)` | Read through existing route-created MySQLDatabase; existing finally/close; no new transaction/provider call | MODIFY only the UseCase call |

## 3. Main table and infrastructure trace

### Main REST API table — 16 columns

| Step | HTTP | Endpoint | Status | No | UseCase ID | UseCase | params | UseCase method | Service | Service method | IRepository | Repository / API adapter | Change | Exact path(s) | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| S01 | GET | `/forbes-points/user/:userId` | PLANNED rename; endpoint already exists | 01 (local) | NOT_ASSIGNED | Existing `ForbesPointQueryUseCase` | `userId:string` | Proposed replacement name `findRawManyByUserId` | Existing `ForbesPointQueryService` | Proposed replacement name `findRawManyByUserId` | `IForbesPointQueryRepository`; replace capability alias `IForbesPointFindRawAllByUserId` with `IForbesPointFindRawManyByUserId` and its method | Existing `ForbesPointMySQL`; proposed replacement method `findRawManyByUserId` | MODIFY existing method contracts/callers; lower storage REUSE | `functions/src/useCases/forbesPoint/ForbesPointQueryUseCase.ts`<br>`functions/src/service/forbesPoint/ForbesPointQueryService.ts`<br>`functions/src/repositoryv2/forbesPoint/ForbesPointMySQL.ts` | **Spec:** SYN-FPB-QUERY-RENAME RQ-01–RQ-03.<br>**Pattern:** `functions/src/repositoryv2/forbesPoint/ForbesPointMySQL.ts#findRawAllByUserId:40–50` and `functions/src/useCases/forbesPoint/ForbesPointQueryUseCase.ts#findRawAllByUserId:25–28` @ FPB-ZIP; preserve the existing filtered raw query and propagation.<br>**Rule:** ECBS-E2, ECBS-D2, ECBS-A10; explicit replacement-name scope, exact capability and cardinality.<br>**Why:** Same operation and user predicate; only its requested name changes, with all callers agreeing.<br>**Contract:** `userId:string → Promise<ForbesPointRawDataType[]>`, including empty array; existing validation/errors and read effects unchanged.<br>**Depends:** T01–T06 and all seven MODIFY manifest entries must agree in one change; no new prepare/execute/commit stage. |

### Linked infrastructure trace — 9 columns

| Trace / Step | Role / provider branch | Exact path + export.method | Input → return / absence / error | Calls / data source | Mapper / identity / validation owner | Effects + DB handle / commit boundary | Change | Pattern + rule + why |
|---|---|---|---|---|---|---|---|---|
| T01 / S01 | Domain port | `functions/src/domain/forbesPoint/IForbesPointRepository.ts#IForbesPointFindRawAllByUserId` and `#IForbesPointQueryRepository` | userId → raw array; contract shape preserved | Implemented by ForbesPointMySQL | Domain raw contract, no driver packet | Declared read capability | MODIFY alias/member name | Existing alias/member @ FPB-ZIP; ECBS-A10/E2; requested replacement must propagate through the narrow port |
| T02 / S01 | Concrete Repository | `functions/src/repositoryv2/forbesPoint/ForbesPointMySQL.ts#findRawAllByUserId` | userId → raw array/empty array; same errors | `ForbesPointsTable.selectWhere({userId})` | Table maps; Repository validates each Props | Read using constructor-supplied database | MODIFY method name only | Existing body @ FPB-ZIP; ECBS-E2/E5; no duplicate lookup or mapping |
| T03 / S01 | Table | `functions/src/infrastructure/mysql/table/forbesPoint/ForbesPointsTable.ts#selectWhere` | Equality fields → mapped raw array | Existing parameterized query and database.execute | Calls `ForbesPointMySQLMapper.rowToDomainFormat` | Existing DB read | REUSE | Existing Table @ FPB-ZIP; DBR-01/02; no storage predicate/schema change in RQ-03 |
| T04 / S01 | Read Mapper | `functions/src/repositoryv2/forbesPoint/mapper/ForbesPointMySQLMapper.ts#rowToDomainFormat` | Native Table fields → `{id,props}` | Numeric conversion and field mapping | Structural conversion; validation is separate | No I/O | REUSE | Existing read direction @ FPB-ZIP; ECBS-E1/E5; output already matches adapter input |
| T05 / S01 | Database | `functions/src/infrastructure/mysql/database/MySQLDatabase/MySQLDatabase.ts#execute` | SQL/values → driver rows/fields | Existing bound connection or pool | No Domain assembly | Existing route ownership; this query does not add begin/commit | REUSE | Existing database method @ FPB-ZIP; ECBS-E3; a rename does not change connection lifetime |
| T06 / S01 | Factory validation | `functions/src/domain/forbesPoint/ForbesPoint/ForbesPoint/ForbesPointFactory.ts#validate` | Props → validation or error | Existing runtime PropsFormat | Keep actual current validation call; identity completeness is independently reviewable | No DB/provider effect | REUSE | Existing Factory @ FPB-ZIP; ECBS-A4/E5; do not claim a new schema or full Factory approval from the rename |

There is no provider branch or Delegator on this read chain. That fact comes from tracing the actual calls, not from assuming every query is DB-only.

## 4. Exact file manifest and verification

### Files to modify

| File | Layer | Exists? | File action | Symbols / exact change | Step / RQ | Pattern + rule + rationale |
|---|---|---|---|---|---|---|
| `functions/src/controllers/forbesPoint/forbesPointsController.ts` | HTTP caller | Yes | MODIFY | User-route call to `useCase.findRawManyByUserId` | S01; RQ-01/RQ-02 | Existing user route @ FPB-ZIP; ECBS-F1; preserve auth/input/response |
| `functions/src/useCases/forbesPoint/ForbesPointQueryUseCase.ts` | UseCase | Yes | MODIFY | Rename method and Service invocation | S01; RQ-01 | Existing query forwarding @ FPB-ZIP; ECBS-C1/D2; preserve orchestration |
| `functions/src/useCases/forbesPoint/IForbesPointQueryService.ts` | IService | Yes | MODIFY | Rename declared method | S01; RQ-01 | Existing caller interface @ FPB-ZIP; ECBS-C5; caller and implementation must agree |
| `functions/src/service/forbesPoint/ForbesPointQueryService.ts` | Service | Yes | MODIFY | Rename method and Repository invocation | S01; RQ-01 | Existing narrow repository delegation @ FPB-ZIP; OB-04-service/D2 |
| `functions/src/domain/forbesPoint/IForbesPointRepository.ts` | Domain port | Yes | MODIFY | Rename local capability alias, its member and alias intersection use | S01; RQ-01 | Actual capability declarations @ FPB-ZIP; ECBS-A10/E2; no return-type change |
| `functions/src/repositoryv2/forbesPoint/ForbesPointMySQL.ts` | Repository | Yes | MODIFY | Rename `findRawAllByUserId` declaration only | S01; RQ-01/RQ-03 | Existing Table/validation body @ FPB-ZIP; ECBS-E2; preserve behavior |
| `functions/src/test/helpers/dummyRepositories.ts` | Test double | Yes | MODIFY | Rename only the corresponding member in `dummyForbesPointRepository`; keep other Domain mocks unchanged | S01; RQ-01/RQ-03 | Existing ForbesPoint dummy @ FPB-ZIP; ECBS-I1/TST-02; shared helper contains unrelated similarly named members |

### Inspected files reused without modification

| File | Layer | Exists? | File action | Symbols / reason | Step / RQ | Pattern + rule + rationale |
|---|---|---|---|---|---|---|
| `functions/src/api.ts` | Mount | Yes | REUSE | `/forbes-points` mount unchanged | S01; RQ-02 | Current mount @ FPB-ZIP; ECBS-F7 |
| `functions/src/infrastructure/mysql/table/forbesPoint/ForbesPointsTable.ts` | Table | Yes | REUSE | `selectWhere` already supplies same raw array | T03; RQ-03 | Current query @ FPB-ZIP; ECBS-E2 |
| `functions/src/repositoryv2/forbesPoint/mapper/ForbesPointMySQLMapper.ts` | Mapper | Yes | REUSE | `rowToDomainFormat` representation unchanged | T04; RQ-03 | Current read mapper @ FPB-ZIP; ECBS-E1/E5 |
| `functions/src/infrastructure/mysql/database/MySQLDatabase/MySQLDatabase.ts` | Database | Yes | REUSE | `execute` and connection ownership unchanged | T05; RQ-03 | Current driver boundary @ FPB-ZIP; ECBS-E3 |
| `functions/src/domain/forbesPoint/ForbesPoint/ForbesPoint/ForbesPointFactory.ts` | Factory | Yes | REUSE | Existing Props validation unchanged | T06; RQ-03 | Current validate call @ FPB-ZIP; ECBS-A4 |

### Requirement and verification mapping

| Requirement | Source | Endpoint / Step | Implementation files | Planned verification / expected result |
|---|---|---|---|---|
| RQ-01 | Synthetic rename spec above | S01 | All seven MODIFY files | Search old/new identifiers with owning Domain context; every ForbesPoint declaration/caller/test double agrees; unrelated Domain `AllBy` members stay untouched. Run the project-discovered targeted static/type check after implementation. |
| RQ-02 | Synthetic preservation spec above | Existing user route | Controller, UseCase, IService, Service | Existing route/auth/input/response/error contract unchanged; relevant existing query/controller checks use the renamed member. |
| RQ-03 | Synthetic preservation spec above | T02–T06 | Repository and reused Table/Mapper/Database/Factory | Diff confirms only the designated identifiers changed; no new storage/provider/schema/package effect. Do not create a redundant algorithm test for a symbol-only rename. |

These are planned checks, not executed results. Verify current scripts/test names before specifying an exact executable command. A later code finding outside this rename is separately reported; it does not authorize unrelated normalization of imports, comments, constructors, schemas or methods.

## 5. Wrong project

If an explicitly selected Forbes planning skill receives source identified as another backend project, return `Readiness: SCOPE_MISMATCH`, identify the source evidence, and withhold both implementation tables and the proposed file manifest. Do not reinterpret another project's classes as Forbes or load another skill automatically.
