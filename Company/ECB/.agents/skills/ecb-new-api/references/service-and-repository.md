# ECB Service, DB Repository & External API Repository Rules

## 1. Service Layer (`src/service/{domain}/{entity}/`)
- **Pure CRUD / State Delegation:** Separate `{Entity}QueryService`, `{Entity}CreateService`, `{Entity}UpdateService`. Delegate business decisions/calculations to `DomainObject`; never embed business algorithms in Service.
- **Two-Line `await` + `return`:** Always separate `await` and `return`:
  ```ts
  const result = await this.queryRepository.findRawAll();
  return result;
  ```
- **`execute*` Return Contract:** `executeCreate` / `executeUpdate` / `executeDelete` MUST return the passed `DomainObject` instance (`await this.repo.update(entity); return entity;`).
- **Naming & Return Types:**
  - `findAll()` / `findRawAll()` takes NO predicate (exhaustive set); filtered queries use `findManyBy*`.
  - Parameter name must match method (`findByXXXX(xxxx)`).
  - **Forbidden suffixes:** `...Objects`, `...Collection`, `...Array`, `...List`.
  - **Forbidden return types:** `Promise<string[]>`, `Promise<number>`, `Promise<boolean>`, `Promise<{ ... }>` — return `DomainObject | undefined` or first-class `Collection` (`Promise<BankTransactions>`, NOT `Promise<BankTransaction[]>`).
- **Contract Programming (`QueryService` vs `UpdateService`):**
  - `QueryService` owns business guards named `guaranteeNo{State}Operation(...)` (e.g., `guaranteeNoCancelPendingOperation`).
  - `UpdateService` trusts passed `DomainObject`s and must NOT duplicate business invariant validation already performed by `QueryService`/`Factory`.

## 2. DB Repository (`src/repository/{domain}/{entity}/`)
- **Required Files:** `{Entity}MySQLPrisma.ts` + `{Entity}MySQLPrismaMapper.ts` (containing `rowToProps()` and `toPersistence()`).
- **Import Order Extra Group:** Place `// Mapper` between `// IRepository` and `// DomainObject`.
- **Constructor TX Injection (`ECBS-E3`):** Accept `PrismaClient | Prisma.TransactionClient` (`const client = tx || this.prisma;`) — no per-method optional `tx` needed when constructor-bound; never disconnect a borrowed `tx`.
- **Query Semantics:** `findManyBy*` MUST return a first-class Collection instance (`new EntityCollection(items)`), never a raw array. `findByFields` / `findManyByFields` is for field-equality only (no `IN` queries). Zero business logic in Repository.

## 3. External API Repository (`src/api/` + `src/repository/`)
- **Placement:** Put `I{APIName}APIRepository.ts`, `client/{APIName}ApiClient.ts` (private axios), `client/Mock{APIName}ApiClient.ts`, `types/`, `constant/`, `parameter/` under **`src/api/{domain}/{apiName}/`**. Put `{APIName}APIRepository.ts` implementation under `src/repository/{domain}/{Entity}/`.
- Keep HTTP client `private`; switch mock/real at composition root or repository constructor; accept `DomainObject` inputs and map raw API JSON via Mapper before returning Props/DomainObjects (never leak raw provider JSON).
