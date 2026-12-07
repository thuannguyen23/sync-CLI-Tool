# Forbes rules: Controller and HTTP

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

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

**Applies when:** Reviewing or planning an HTTP handler and its application call path.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R019`.

**Requirement:**

Controller owns HTTP request/auth/validation/composition/response, not business calculation, raw provider mapping, direct Repository/Service bypass or Promise.all over several UseCases. One endpoint invokes one business UseCase; that UseCase coordinates its required Services. Do not move a business workflow into controller merely to shorten UseCase.

**Schematic before:** handler queries two repositories, calculates balance, writes and mails. **After:** handler validates, composes dependencies, invokes the endpoint's UseCase under the chosen effect boundaries and serializes its declared result.

**Evidence:** Handler body and invoked UseCase; no business calculation, concrete data access or multi-UseCase orchestration.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F1; `controller-layer.mdc`; `Improvement_document_v1.xlsx`, Rules!C7:E10; `ECB_PROJECT_RULEBOOK.md`, ECB-R019, lines 537–576.
<!-- endrule:ECBS-F1 -->

<!-- rule:ECBS-F2 -->
## ECBS-F2 — Validate the HTTP contract before orchestration

**Applies when:** An endpoint accepts route parameters, query parameters or a request body.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R020`.

**Requirement:**

Verify route params, query and body against explicit Joi format, including requiredness, enums, ranges, identifiers and field allowlist. Auth/role/ownership are separate required security checks. Map the validated request to the declared UseCase input and return the specified error/status contract. Controller format validation does not replace Domain invariants or contextual query guards. Source `use-case-layer.mdc` broadly says UseCase validates inputs; do not duplicate all HTTP validation inside application code without resolving responsibility.

**Evidence:** Joi/request schema, middleware order, UseCase input and declared status/error contract.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F2; `controller-layer.mdc`; `ECB_PROJECT_RULEBOOK.md`, ECB-R020, lines 577–604; `Improvement_document_v1.xlsx`, Review_Check_List!C15:E17.
<!-- endrule:ECBS-F2 -->

<!-- rule:ECBS-F3 -->
## ECBS-F3 — Supply executable REST request examples

**Applies when:** An endpoint or its REST request examples is in the agreed scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R117`.

**Requirement:**

Use the verified `functions/rest/{domain}/{sub-domain}/{HTTP_METHOD}_{endpoint_name}.http` pattern, uppercase method/action naming and actual path-parameter values. Include a human description (`### ...`), response-type note (`### Response:...`), host/api/accessToken variables as applicable, request line, User-Agent, Content-Type and Authorization headers when required. Include relevant success, invalid-request and unauthorized examples; do not insert live secrets. Confirm examples target the new route and actual request/response schema, not a copied sibling.

**Evidence:** Exact .http path and route/schema-aligned success, invalid-request and authorization cases without live secrets.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F3; `rest-http.mdc`, lines 4–62,132–155; `ECB_PROJECT_RULEBOOK.md`, ECB-R117, lines 3424–3457.
<!-- endrule:ECBS-F3 -->

<!-- rule:ECBS-F4 -->
## ECBS-F4 — Use transaction options and correct client lifecycle

**Applies when:** An entrypoint owns a DB client or opens an interactive transaction.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

For Forbes, inspect the actual MySQLDatabase beginTransaction/commit/rollback/close lifecycle and any Firestore transaction callback separately. Await asynchronous transaction completion; close or release only the resource owned by this entrypoint and preserve failures through cleanup. The bundled snapshot's MySQLDatabase.close implementation does not return the pool-ending promise; recheck the task revision: recording a finally block alone is not proof of awaited shutdown. Do not close a borrowed transaction handle or a shared application resource per request. The source's MAX_WAIT_FOR_RESPONSE / TIME_OUT_FOR_RESPONSE options apply only if the target module actually exposes that transaction API and those constants; they are not requirements to add Prisma or invent exports in Forbes.

**Evidence:** Actual client owner, transaction options/constants, finally/error paths and distinction between root, shared and borrowed clients.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F4.
<!-- endrule:ECBS-F4 -->

<!-- rule:ECBS-F5 -->
## ECBS-F5 — Preserve the displayed route header

**Applies when:** A controller route declaration is within the agreed review/change scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `CTL-010`.

**Requirement:**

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

**Evidence:** Displayed six-line route JSDoc with exact method/path and both blank star lines.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F5.
<!-- endrule:ECBS-F5 -->

<!-- rule:ECBS-F6 -->
## ECBS-F6 — Serialize only allowed response data

**Applies when:** Serializing an HTTP/application response at the controller boundary.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R024`.

**Requirement:**

Return allowed domain raw/primitive response fields, not class instances or provider payloads. Exclude internal provider IDs where the endpoint does not authorize them and internal error details. Apply the complete sensitive-field rules in [S7](rules-security.md#s7--allowlist-sensitive-output-and-logs). Allowlist the actual response contract; a `getRaw()` method is not itself proof that every field is safe to disclose.

**Evidence:** Response schema and every serialized field, including error paths; identify the permitted domain/raw/primitive representation.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F6; `ECB_PROJECT_RULEBOOK.md`, ECB-R024, lines 691–714.
<!-- endrule:ECBS-F6 -->

<!-- rule:ECBS-F7 -->
## ECBS-F7 — Keep composition wiring complete and focused

**Applies when:** Constructing or changing controllers, initializers, DI or other composition wiring.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R027`; `GANO-R11`.

**Requirement:**

Use the established composition owner for concrete dependency construction: inline route wiring, controller helper/DIContainer, useCaseInitializer, authentication factory or job composition as verified. Folder names alone do not distinguish wiring from business orchestration. Do not require a DIContainer where the target family uses inline wiring. Domain repository ports are declared at the Domain/provider abstract boundary, not in Controller; controller/cron IUseCase and UseCase-local IService contracts are separate caller-facing boundaries. Remove orphan imports/parameters/dependencies and verify the `api.ts` or router call site when changing controller signatures. Do not invent a new registry or container without a real project need.

**Evidence:** Composition owner, constructor signatures, router/job callers and resolved dependency/interface locations.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F7; `ECB_PROJECT_RULEBOOK.md`, ECB-R027, lines 761–788; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R11, lines 215–227.
<!-- endrule:ECBS-F7 -->

<!-- rule:ECBS-F8 -->
## ECBS-F8 — Choose transaction scope by actual effects

**Applies when:** Choosing whether an operation needs a DB transaction or assessing its existing scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECBS-F9`; `ECB-R021`; `ECB-R022`.

**Requirement:**

Read-only and external-only operations do not acquire a DB transaction by default. Required multi-write invariants use shared transaction-bound repositories. Classify actual side effects rather than HTTP method alone. Archive F8 says all DB writes require a transaction and no GET transaction; rulebook R021 permits justified read snapshot/locking and R022 focuses dependent multiwrite. If that distinction affects the change, state the conflict and resolve it; do not wrap a provider call solely because the route is POST. Source F9 is a structural sketch with unsafe omissions, not copy-ready production code.

**Evidence:** Actual effects, dependent-write/read-consistency invariant and applicable module transaction policy.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/14-controller-http-rules.md.docx`, §F8,F9; `ECB_PROJECT_RULEBOOK.md`, ECB-R021, lines 605–631; `ECB_PROJECT_RULEBOOK.md`, ECB-R022, lines 632–659.
<!-- endrule:ECBS-F8 -->

<!-- rule:ECB-R025 -->
## ECB-R025 — Match route and method to the business action

**Applies when:** An endpoint or trigger method/path and business action are inspected in scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R026`; `GANO-R21`.

**Requirement:**

Use the approved plural resource path, leading slash, actual identifiers and action naming. HTTP method must match the project endpoint contract and actual effect; GET must not mutate state. Names of Controller and files remain domain-resource oriented. Do not infer method or route from the desired UseCase class alone.

**Evidence:** Designated endpoint contract and registered route, method, identifiers, pluralization and observed effects.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R025, lines 715–738; `ECB_PROJECT_RULEBOOK.md`, ECB-R026, lines 739–760; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R21, lines 363–378.
<!-- endrule:ECB-R025 -->
