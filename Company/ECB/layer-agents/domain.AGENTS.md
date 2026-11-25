# Domain Layer Rules (`functions/src/domain/`)

- 4-file entity layout: `I{Entity}Repository.ts` (ISP union), `{Entity}/{Entity}.ts`, `{Entity}.type.ts`, `{Entity}Factory.ts`, plus `{Entities}/{Entities}.ts`.
- NO `static` methods in `{Entity}.ts` or `{Entities}.ts` (ONLY in `*Factory.ts`). NEVER call `new {Entity}()` outside `*Factory.ts`.
- Operate ONLY on `this.props` / `this.items`; state changes return a new validated instance via `Factory.create(...)`.
- Encapsulate state checks as `is*` / `can*` methods; no generic `setStatus()`/`changeStatus()`; implement `isEqual()` (no `isNotEqual()`).
- Collections: no `find*`; use `collect*`/`build*` if returning non-Collection types.
- `Policy` files: pure `is*`/`can*`/`has*`/`should*` predicates (`boolean`) vs `ensure*` enforcers (`void`, throw error).
- NEVER import `express`, `@prisma/client`, `firebase-admin`, or `axios`.
