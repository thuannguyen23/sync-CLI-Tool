# Controller & REST Rules (`functions/src/controller/`, `functions/rest/`)

- 1 endpoint = 1 UseCase. Never bypass UseCase to call Service, or put business conditions / direct ORM queries / `JSON.parse` / financial calculation helpers in Controller.
- Every route requires a header block (`Action description` + `HTTP_METHOD /v1/{path}`).
- Middleware order: `validateParams(...)` -> `validateAuthenticator()` (when applicable) -> `authenticateUserV2(FunctionType.xxx)`.
- Command endpoints (`POST`/`PUT`/`PATCH`/`DELETE`): wrap DB repos in `prisma.$transaction(async (t) => ..., { maxWait: MAX_WAIT_FOR_RESPONSE, timeout: TIME_OUT_FOR_RESPONSE })`.
- Query endpoints (`GET`): FORBIDDEN to use `$transaction` — pass `prisma` directly.
- Always `await prisma.$disconnect()` in `finally`. Mask `*IdOnAPI` and credentials from responses.
- Add matching `.http` file in `functions/rest/{domain}/{subdomain}/{METHOD}_{desc}.http` with `User-Agent: vscode-restclients`.
