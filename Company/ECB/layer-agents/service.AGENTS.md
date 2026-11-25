# Service Layer Rules (`functions/src/service/`)

- Pure CRUD & state delegation (`QueryService`, `CreateService`, `UpdateService`) — NO business algorithms in Service.
- Always separate `await` and `return` onto two lines (`const result = await ...;\nreturn result;`).
- `executeCreate` / `executeUpdate` / `executeDelete` MUST return the passed `DomainObject`.
- `findAll` / `findRawAll` takes no predicate; `findManyBy*` returns a Collection (never raw array). Parameter name matches `findByXXXX(xxxx)`.
- NO suffixes (`Objects`, `Collection`, `Array`, `List`) and NO raw return types (`Promise<string[]>`, `Promise<boolean>`, `Promise<{...}>`).
- `QueryService` owns `guaranteeNo*Operation` guards; `UpdateService` trusts passed `DomainObject` without re-validating invariants.
- NEVER import `@prisma/client`, `controller`, `middleware`, `cron`, or concrete `repository`.
