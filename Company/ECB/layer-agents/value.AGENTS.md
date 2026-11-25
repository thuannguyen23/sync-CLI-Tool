# ValueObject Layer Rules (`functions/src/value/`)

- Composite-ID 3-file layout in `src/value/{domain}/{EntityName}Id/`: `{EntityName}Id.ts`, `.type.ts`, `IdFactory.ts`.
- `{EntityName}Id.ts`: `private readonly props`, `getProps()`, `getFormattedId()` (and `getRawId()` if composite differs; separator in `constant.ts`).
- `{EntityName}IdFactory.ts`: 4 static methods `validate`, `validateRawId`, `create`, `createFromRawId` using parser in `src/helper/{domain}/{domainName}Helper.ts`.
- Parent Domain Factory MUST validate own ID and foreign IDs via `IdFactory.validateRawId(...)`.
- NEVER import `express`, `@prisma/client`, `firebase-admin`, or `axios`.
