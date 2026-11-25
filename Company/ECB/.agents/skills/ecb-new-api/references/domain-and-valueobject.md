# ECB Domain, Factory, Collection & Composite-ID ValueObjects

## 1. Mandatory 4-File Entity Structure (`src/domain/{domainArea}/{entity}/`)
```text
domain/{domainArea}/{entity}/
├── I{Entity}Repository.ts         # ISP union interface extending IDomainObjectRepository
├── {Entity}/
│   ├── {Entity}.ts                # Entity class extending DomainObject<{Entity}Props>
│   ├── {Entity}.type.ts           # Props, RawDataType, PropsFormat (Joi)
│   └── {Entity}Factory.ts         # Static validate() and create()
└── {Entities}/
    └── {Entities}.ts              # First-class collection extending DomainObjects<{Entity}>
```
*(Do not invent a repository or collection for a non-persisted value/result solely to satisfy a file count.)*

## 2. DomainObject & Collection Invariants
- **NO `static` methods** inside `{Entity}.ts` or `{Entities}.ts` — `static` is allowed **ONLY** in `*Factory.ts`.
- **NEVER call `new {Entity}()`** outside `{Entity}Factory.ts`.
- **Operate ONLY on `this.props` / `this.items`**: never pass external domain objects into a method to extract and process their internals.
- **Immutability & Design by Contract:** State transitions return a **new validated instance** via `{Entity}Factory.create(this.getId(), { ...this.props, ... })`; never mutate `this.props` directly or re-validate inputs inside domain mutation methods (validation lives in `Factory.validate()`).
- **Business Predicates:** Encapsulate state checks on the DomainObject using `is*` / `can*` (e.g., `round.isOpen()`, `debitCard.isActivatedPhysical()`) instead of raw `entity.getProps().status === "..."` in Services/UseCases.
- **No generic setters:** Avoid `changeStatus()`, `setStatus()`, `updateState()`, `cancel()`; name domain actions accurately.
- **Equality:** Implement `isEqual(other)` and negate with `!a.isEqual(b)` (no redundant `isNotEqual()`).
- **Collection verbs:** Use `filter*` only when returning the same Collection type; use `collect*` or `build*` when returning primitives, arrays, or raw structures; never use `find*` inside a Collection.
- **Hierarchy & Enums:** `XyzRequest` extends `BaseRequest`; `XyzHyper` extends `BaseHyper`. Non-primitive domain types live in `src/types/<DiagramName>.type.ts`.

## 3. Repository Interface (`I{Entity}Repository.ts`)
Compose segregated interfaces:
```ts
type I{Entity}Repository = I{Entity}QueryRepository &
  I{Entity}CreateRepository &
  I{Entity}UpdateRepository &
  I{Entity}DeleteRepository;

export default I{Entity}Repository;
```

## 4. Composite-ID ValueObjects (`src/value/{domain}/{EntityName}Id/`)
For composite IDs (prefix + sequence, fundId + accountNumber + currency, etc.), use the 3-file pattern + parsing helper in `src/helper/{domain}/{domainName}Helper.ts`:
- `{EntityName}Id.ts`: holds `private readonly props`, exposes `getProps()`, `getFormattedId()` (and `getRawId()` when composite differs from formatted; separator from `constant.ts`, never hardcoded).
- `{EntityName}Id.type.ts`: `Props` interface + `PropsFormat` Joi rules using constants from `src/config/constant/constant.ts`.
- `{EntityName}IdFactory.ts`: 4 static methods: `validate(props)`, `validateRawId(id)`, `create(props)`, `createFromRawId(id)`.
- Parent entity `Factory.validate()` MUST call `IdFactory.validateRawId(id)` and foreign-key `IdFactory.validateRawId(props.foreignId)`.

## 5. Policy Classes (`{Entity}.policy.ts`)
- **Predicates** (`is*`, `can*`, `has*`, `should*`): pure, return `boolean`.
- **Enforcers** (`ensure*`): return `void`, throw `ClientErrorFactory` / domain error when predicate fails.
