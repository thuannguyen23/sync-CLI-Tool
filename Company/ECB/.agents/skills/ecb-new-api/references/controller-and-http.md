# ECB Controller, HTTP & REST Client Blueprint

## 1. Controller Rules (`src/controller/{domain}/{entity}/{entity}Controller.ts`)
- **1 Endpoint = 1 UseCase.**
- **Route Header Comment Block:** Every route requires:
  ```ts
  /**
   *
   * {Action description}
   * {HTTP_METHOD} /v1/{route_path}
   *
   */
  ```
- **Middleware Order:** `validateParams(FORMAT)` -> `validateAuthenticator()` (when 2FA/auth applies) -> `authenticateUserV2(FunctionType.xxx)`.
- **Transaction Scope Policy (`F8` & `F4`):**
  - **Command endpoints (`POST`/`PUT`/`PATCH`/`DELETE`):** Wrap DB repositories in `prisma.$transaction(async (t) => { ... }, { maxWait: MAX_WAIT_FOR_RESPONSE, timeout: TIME_OUT_FOR_RESPONSE })`, passing `t` to DB repositories.
  - **Query endpoints (`GET`):** **FORBIDDEN** to wrap in `$transaction` — pass `prisma` directly.
  - **Connection Cleanup:** Always `await prisma.$disconnect()` inside `finally`.
- **Masking:** Never expose `*IdOnAPI` or credentials in client JSON responses.
- **No `JSON.parse` / financial calculation helpers** directly in Controller.

## 2. Standard Controller Blueprint
```ts
// Express
import Router, { Request, Response } from "express";

// Prisma
import { Prisma, PrismaClient } from "@prisma/client";

// Middleware
import { authenticateUserV2 } from "middleware/authenticateUser";
import { validateAuthenticator } from "middleware/validateAuthenticator";
import { validateParams } from "middleware/validateParams";

// Response
import { createResponse } from "response/createResponse";

// Type
import { FunctionType } from "types/Authorization.type";
import { RequestParamsWithUser } from "types/lib/Express.type";

// Constant
import { MAX_WAIT_FOR_RESPONSE, TIME_OUT_FOR_RESPONSE } from "config/constant/constant";

// Format
import { PARAMETER_FORMAT_POST_EXAMPLE } from "./example.format";

// UseCase
import ExampleCommandUseCase from "useCase/example/ExampleCommandUseCase";
import ExampleQueryUseCase from "useCase/example/ExampleQueryUseCase";

// Repository
import ExampleMySQLPrisma from "repository/example/ExampleMySQLPrisma";

const router = Router();

router.post(
  "/",
  [
    validateParams(PARAMETER_FORMAT_POST_EXAMPLE),
    validateAuthenticator(),
    authenticateUserV2(FunctionType.exampleOperation),
  ],
  (req: Request<RequestParamsWithUser>, res: Response) => {
    void (async () => {
      const params = { ...req.body, user: req.params.user };
      const prisma = new PrismaClient();

      try {
        const output = await prisma.$transaction(
          async (t: Prisma.TransactionClient) => {
            const exampleRepository = new ExampleMySQLPrisma(t);
            const useCase = new ExampleCommandUseCase(exampleRepository);
            const outputs = await useCase.create(params);
            await useCase.executeCreate(outputs);
            return outputs;
          },
          { maxWait: MAX_WAIT_FOR_RESPONSE, timeout: TIME_OUT_FOR_RESPONSE }
        );

        void createResponse(res, { data: output.example.getRaw() });
      } catch (error) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        void createResponse(res, {}, error as any);
      } finally {
        await prisma.$disconnect();
      }
    })();
  }
);

router.get(
  "/:id",
  [authenticateUserV2(FunctionType.exampleOperation)],
  (req: Request<RequestParamsWithUser>, res: Response) => {
    void (async () => {
      const prisma = new PrismaClient();

      try {
        const exampleRepository = new ExampleMySQLPrisma(prisma);
        const useCase = new ExampleQueryUseCase(exampleRepository);
        const outputs = await useCase.findRawById(req.params.user, req.params.id);

        void createResponse(res, { data: outputs.example });
      } catch (error) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        void createResponse(res, {}, error as any);
      } finally {
        await prisma.$disconnect();
      }
    })();
  }
);

export default router;
```

## 3. REST Client File (`functions/rest/{domain}/{subdomain}/{METHOD}_{desc}.http`)
```http
### {Test case description}
### Response: {ResponseType} | {ResponseType}[]
POST {{host}}/{{api}}/{endpoint_path}
User-Agent: vscode-restclients
Content-Type: application/json
Authorization: Bearer {{accessToken}}

{
  "key": "value"
}
```
