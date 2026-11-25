# ECB UseCase & Pure Coordinator Rules

## 1. UseCase (`src/useCase/{domain}/{entity}/`)
- **Orchestration Only:** Calls Query/Create/Update Services and Coordinators. **NEVER** call Repositories, Factories, Policies, or `.filter()` business logic directly inside UseCase.
- **2-Phase Command Pattern (`{verb}` + `execute{Verb}`):**
  - Phase 1 (`create`, `update`, `approve`, etc.): Query data, run Coordinator/validation guards, construct updated DomainObjects via Services; return `{ ...outputs }`.
  - Phase 2 (`executeCreate`, `executeUpdate`, etc.): Persist DB writes first (sequential if dependent, `Promise.all` for independent DB writes), and invoke **external 3rd-party API services ONLY AFTER DB writes** (never put remote API calls before `Promise.all` DB writes).
  - Query-only UseCases (`findById`, `findRawById`) do not require `execute*`.
- **Parallel Reads:** Use `Promise.all([...])` for independent queries.

## 2. Mandatory Class Alignment & Comment Blocks
- **Alphabetical Sort + 1:1 Vertical Alignment:** Keep `private` field declarations, `constructor` parameters, and `this.x = x` assignments in **identical A→Z alphabetical order**.
- **5-Line Section JSDoc Blocks:** Separate UseCase stages with exact 5-line comment blocks (lowercase second word: `Query service`, `Coordinator`, `Create service`, `Update service`) and concise `// [Action] EntityName` inline comments:
```ts
/**
 *
 * Query service
 *
 */
// [Query] DebitCard
const debitCard = await this.debitCardQueryService.findActiveByIdGuaranteedOwner(...);

/**
 *
 * Coordinator
 *
 */
this.topUpLimitCoordinator.guaranteeAllowedToTopUp(...);

/**
 *
 * Create service
 *
 */
// [Create] Transactions
const created = this.createService.create(...);
```

## 3. Pure Coordinator (`src/useCase/.../*Coordinator.ts`)
- **Cross-Domain Only:** Create a Coordinator ONLY when combining logic across multiple Domains/Aggregates (never for single-domain logic).
- **Zero I/O:** Receives already-fetched `DomainObject`s (or scoped `RawDataType`) and returns derived results or throws via `ensure*` / `guarantee*`. Holds **NO** repositories or external API clients.
- Use accurate Coordinator method verbs (`calculate*`, `collect*`, `build*`, `guarantee*`, `resolve*`).
