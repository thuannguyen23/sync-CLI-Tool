# Repository & External API Layer Rules (`functions/src/repository/`, `functions/src/api/`)

- DB Repo: `{Entity}MySQLPrisma.ts` + `{Entity}MySQLPrismaMapper.ts` (`rowToProps`, `toPersistence`).
- Include `// Mapper` import group between `// IRepository` and `// DomainObject`.
- Constructor accepts `PrismaClient | Prisma.TransactionClient` (`const client = tx || this.prisma;`); NEVER disconnect a borrowed `tx`.
- `findManyBy*` returns a first-class Collection; `findByFields`/`findManyByFields` uses equality only (no `IN` queries). Zero business logic.
- External API: interface `I{Name}APIRepository.ts`, private `{Name}ApiClient.ts`, `Mock{Name}ApiClient.ts`, raw types/constants live in `src/api/{domain}/{apiName}/`; implementation `{Name}APIRepository.ts` lives in `src/repository/{domain}/{Entity}/`. Never leak raw provider JSON.
