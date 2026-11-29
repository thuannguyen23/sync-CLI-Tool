# Forbes rules: Controller and HTTP

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-F1` — One endpoint delegates to one UseCase
- `ECBS-F2` — Validate the HTTP contract before orchestration
- `ECBS-F3` — Supply executable REST request examples
- `ECBS-F4` — Use transaction options and correct client lifecycle
- `ECBS-F5` — Preserve the displayed route header
- `ECBS-F6` — Serialize only allowed response data
- `ECBS-F7` — Keep composition wiring complete and focused
- `ECBS-F8` — Choose transaction scope by actual effects
- `ECB-R025` — Match route and method to the business action

<!-- rule:ECBS-F1 -->
## ECBS-F1 — One endpoint delegates to one UseCase

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `CTR-01`. **Aliases:** `ECB-R019`.

Controller owns HTTP request/auth/validation/composition/response, not business calculation, raw provider mapping, direct Repository/Service bypass or Promise.all over several UseCases. One endpoint invokes one business UseCase; that UseCase coordinates its required Services. Do not move a business workflow into controller merely to shorten UseCase.

**Schematic before:** handler queries two repositories, calculates balance, writes and mails. **After:** handler validates, composes dependencies, invokes the endpoint's UseCase under the chosen effect boundaries and serializes its declared result.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F1; `controller-layer.mdc`; `Improvement_document_v1.xlsx`, Rules!C7:E10; `ECB_PROJECT_RULEBOOK.md`, ECB-R019, lines 537–576.
<!-- endrule:ECBS-F1 -->

<!-- rule:ECBS-F2 -->
## ECBS-F2 — Validate the HTTP contract before orchestration

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `CTR-02`. **Aliases:** `ECB-R020`.

Verify route params, query and body against explicit Joi format, including requiredness, enums, ranges, identifiers and field allowlist. Auth/role/ownership are separate required security checks. Map the validated request to the declared UseCase input and return the specified error/status contract. Controller format validation does not replace Domain invariants or contextual query guards. Source `use-case-layer.mdc` broadly says UseCase validates inputs; do not duplicate all HTTP validation inside application code without resolving responsibility.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F2; `controller-layer.mdc`; `ECB_PROJECT_RULEBOOK.md`, ECB-R020, lines 577–604; `Improvement_document_v1.xlsx`, Review_Check_List!C15:E17.
<!-- endrule:ECBS-F2 -->

<!-- rule:ECBS-F3 -->
## ECBS-F3 — Supply executable REST request examples

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `CTR-02`. **Aliases:** `ECB-R117`.

Use the verified `functions/rest/{domain}/{sub-domain}/{HTTP_METHOD}_{endpoint_name}.http` pattern, uppercase method/action naming and actual path-parameter values. Include a human description (`### ...`), response-type note (`### Response:...`), host/api/accessToken variables as applicable, request line, User-Agent, Content-Type and Authorization headers when required. Include relevant success, invalid-request and unauthorized examples; do not insert live secrets. Confirm examples target the new route and actual request/response schema, not a copied sibling.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F3; `rest-http.mdc`, lines 4–62,132–155; `ECB_PROJECT_RULEBOOK.md`, ECB-R117, lines 3424–3457.
<!-- endrule:ECBS-F3 -->

<!-- rule:ECBS-F4 -->
## ECBS-F4 — Use transaction options and correct client lifecycle

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `CTR-03`. **Aliases:** None.

For Forbes, inspect the actual MySQLDatabase beginTransaction/commit/rollback/close lifecycle and any Firestore transaction callback separately. Await asynchronous transaction completion; close or release only the resource owned by this entrypoint and preserve failures through cleanup. The current MySQLDatabase.close implementation does not return the pool-ending promise: recording a finally block alone is not proof of awaited shutdown. Do not close a borrowed transaction handle or a shared application resource per request. The source's MAX_WAIT_FOR_RESPONSE / TIME_OUT_FOR_RESPONSE options apply only if the target module actually exposes that transaction API and those constants; they are not requirements to add Prisma or invent exports in Forbes.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F4.
<!-- endrule:ECBS-F4 -->

<!-- rule:ECBS-F5 -->
## ECBS-F5 — Preserve the displayed route header

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `CTR-02`. **Aliases:** `CTL-010`.

Use the source's displayed six-line route comment shape, with blank star lines and the actual method/path:

```ts
/**
 *
 * Describe the endpoint's business action
 * POST /actual/plural/resource/path
 *
 */
```

The archived prose calls this “three-line” but the displayed block is six physical lines. Do not invent a three-line or numbered alternative. Replace the schematic description/path with the endpoint contract.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F5.
<!-- endrule:ECBS-F5 -->

<!-- rule:ECBS-F6 -->
## ECBS-F6 — Serialize only allowed response data

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SEC-02`. **Aliases:** `ECB-R024`.

Return allowed domain raw/primitive response fields, not class instances or provider payloads. Exclude internal provider IDs where the endpoint does not authorize them, token/secret/OTP/card/KYC fields, and internal error details. Allowlist the actual response contract; a `getRaw()` method is not itself proof that every field is safe to disclose.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F6; `ECB_PROJECT_RULEBOOK.md`, ECB-R024, lines 691–714.
<!-- endrule:ECBS-F6 -->

<!-- rule:ECBS-F7 -->
## ECBS-F7 — Keep composition wiring complete and focused

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `CTR-03`. **Aliases:** `ECB-R027`; `GANO-R11`.

Use the established composition owner for concrete dependency construction: inline route wiring, controller helper/DIContainer, useCaseInitializer, authentication factory or job composition as verified. Folder names alone do not distinguish wiring from business orchestration. Do not require a DIContainer where the target family uses inline wiring. Domain repository ports are declared at the Domain/provider abstract boundary, not in Controller; controller/cron IUseCase and UseCase-local IService contracts are separate caller-facing boundaries. Remove orphan imports/parameters/dependencies and verify the `api.ts` or router call site when changing controller signatures. Do not invent a new registry or container without a real project need.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F7; `ECB_PROJECT_RULEBOOK.md`, ECB-R027, lines 761–788; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R11, lines 215–227.
<!-- endrule:ECBS-F7 -->

<!-- rule:ECBS-F8 -->
## ECBS-F8 — Choose transaction scope by actual effects

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `CTR-03`. **Aliases:** `ECBS-F9`; `ECB-R021`; `ECB-R022`.

Read-only and external-only operations do not acquire a DB transaction by default. Required multi-write invariants use shared transaction-bound repositories. Classify actual side effects rather than HTTP method alone. Archive F8 says all DB writes require a transaction and no GET transaction; rulebook R021 permits justified read snapshot/locking and R022 focuses dependent multiwrite. If that distinction affects the change, state the conflict and resolve it; do not wrap a provider call solely because the route is POST. Source F9 is a structural sketch with unsafe omissions, not copy-ready production code.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F8,F9; `ECB_PROJECT_RULEBOOK.md`, ECB-R021, lines 605–631; `ECB_PROJECT_RULEBOOK.md`, ECB-R022, lines 632–659.
<!-- endrule:ECBS-F8 -->

<!-- rule:ECB-R025 -->
## ECB-R025 — Match route and method to the business action

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `CTR-02`. **Aliases:** `ECB-R026`; `GANO-R21`.

Use the approved plural resource path, leading slash, actual identifiers and action naming. HTTP method must match the project endpoint contract and actual effect; GET must not mutate state. Names of Controller and files remain domain-resource oriented. Do not infer method or route from the desired UseCase class alone.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R025, lines 715–738; `ECB_PROJECT_RULEBOOK.md`, ECB-R026, lines 739–760; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R21, lines 363–378.
<!-- endrule:ECB-R025 -->
