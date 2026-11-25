# ECB Coding, Imports, Naming & Testing Standards

## 1. Strict Coding & TypeScript Rules
- **NO `else` / `else if`**: Use guard clauses, early `return`, or early `throw`.
- **Blank lines** between distinct logical steps (validate, transform, return).
- **NO magic strings/numbers**: Put constants in `src/config/constant/` and enums in `src/types/*.type.ts`. Sort enum keys A→Z when adding values, **never renumbering existing deployed error IDs**.
- **Decimal & Date Helpers:** Always use `addByDecimal`, `minusByDecimal`, `timesByDecimal`, `divideByDecimal`, `roundByDecimal` (`src/helper/calculation/calculationHelper.ts`) and `datetimeHelper.ts` (`src/helper/date/datetimeHelper.ts`).
- **NO `Partial<T>`** anywhere (production or test factories); **NO `as never`**; use `string | undefined` / `string | null` instead of `?:` when the key must exist.
- **No pass-through wrappers**, no duplicate inherited methods/trivial `super()` constructors.
- **Object-First Naming (`OB-01`):**
  - Functions/methods start with a **verb** (`getUserById`, `approveRequest`).
  - Variables start with the **entity noun**, qualifiers after: `loanRequestApproved`, `bankAccountSavings` (NEVER `approvedLoanRequest`, `activeUser`, or `fundraisingGoalReachedLedgerAccounts`). Use plural nouns for collections/arrays.
- **Error Factories:** `ClientErrorFactory`, `ServerErrorFactory`, `ErrorId.type.ts`, `createResponse.ts`. Never invent `AppException` or `PolicyViolationError`.

## 2. Import Category Order (Exact Sequence + A→Z Inside Each Group)
1. `// External Libraries` (e.g. `// Express`, `// Prisma`)
2. `// Error`
3. `// Helper`
4. `// Middleware`
5. `// Type`
6. `// Constant`
7. `// UseCase`
8. `// Service`
9. `// IRepository`
10. `// Mapper` *(in Repository files)*
11. `// Repository`
12. `// DomainObject` *(entities, factories, policies)*

Rules: No extra comments around imports; sort A→Z by path inside each group (`each*` paths first, named `{}` imports before default imports); use **relative paths** for portable local siblings (NEVER `@/`; only `@config/*` where configured).

## 3. Unit & Controller Integration Testing
- **Placement:** Adjacent `__tests__/{TargetFile}.test.ts`; name test factory files `factories.ts` (use `src/test/helpers/factories.ts`—never `Partial<T>`).
- **Top of test file:** Place all `jest.mock(...)` calls **before any import**.
- **Responsibility split:** Domain tests validate invariants/transitions; Service tests verify orchestration, args, TX propagation, and error mapping without duplicating domain validation.
- **Controller Supertest Integration Template:**
```ts
import request from "supertest";
import express from "express";

jest.mock("../../../../middleware/authenticateUser", () => ({
  authenticateUserV2: jest.fn(() => (req: any, _res: any, next: any) => {
    req.params = { ...req.params, user: { id: "test-user-id", customerId: "test-customer-id" } };
    next();
  }),
}));
jest.mock("../../../../middleware/validateParams", () => ({
  validateParams: jest.fn(() => (_req: any, _res: any, next: any) => next()),
}));
jest.mock("@prisma/client");
jest.mock("../../../../response/createResponse");
jest.mock("../../../../useCase/[domain]/[Entity]QueryUseCase");

import [entity]Controller from "../[entity]Controller";

const app = express();
app.use(express.json());
app.use("/v1/[endpoint-path]", [entity]Controller);
// Clear mocks in beforeEach/afterEach; mock Prisma $disconnect; assert .toISOString() dates.
```
