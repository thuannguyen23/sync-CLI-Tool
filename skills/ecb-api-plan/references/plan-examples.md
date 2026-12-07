# Worked planning examples

## Contents

1. How to interpret these examples
2. BLOCKED: conflicting authorization
3. READY: synthetic customer language preference
4. What makes the READY result complete

## 1. How to interpret these examples

Both examples are **SYNTHETIC**, independent exercises. They are not ECB business requirements or claims about ECB source code. The paths and symbols below belong to an invented source snapshot named `SYNTHETIC-preference-v1`; this label is not a Git commit. They demonstrate how to cite inspected evidence. Discover and verify the actual repository, ref, paths, methods, and rules again for a real task.

The temporary authoring fixture includes raw TypeScript, a Prisma schema, a synthetic existing GET request example, and two separate specs. It is not a runtime dependency of this skill. The contracts and evidence summaries needed to understand the examples are reproduced below. Its external dependencies were not installed, and neither its illustrative tests nor its HTTP requests were run. Do not turn a source-inspection claim into a build, test, or deployment claim.

The READY input explicitly supplies decisions that the BLOCKED input does not. Never import a decision from the READY example to answer the BLOCKED request. Local `RQ-`, `S`, and blocker keys below are planning identifiers; none is an official ECB UseCase ID.

## 2. BLOCKED: conflicting authorization

### Separate example input

`blocked-spec.md @ SYNTHETIC-SPEC-blocked-v1` contains two equally authoritative criteria for the same release and endpoint:

- **B-SPEC-A — Owner-only criterion:** `PUT /v1/customers/me/language` accepts exactly a language. The target must come from `req.auth.customerId`; reject a supplied `customerId`.
- **B-SPEC-B — Any-customer criterion:** the same endpoint requires a body `customerId`, and every authenticated customer may update that target without ownership or a staff role.

The existing synthetic GET route is owner-scoped. Existing code demonstrates a capability and current behavior; it cannot resolve this business conflict.

### Correct example output

**Readiness: BLOCKED**

**Scope:** the complete customer language endpoint specified by `blocked-spec.md`.

**Sources/ref actually inspected:** `blocked-spec.md` §§B-SPEC-A, B-SPEC-B, Shared details @ `SYNTHETIC-SPEC-blocked-v1`; `functions/src/controller/user/customer/customersController.ts#CustomersController.constructor:L14-L24` and `functions/src/controller/shared/authenticateCustomer.ts#createAuthenticateCustomer:L22-L40` @ `SYNTHETIC-preference-v1`.

**Implementation table: withheld pending the decision below.**

| ID | Type | Requirement/source location | Missing or conflicting detail | Why implementation depends on it | What was verified | Exact customer question |
|---|---|---|---|---|---|---|
| B01 | Authorization and request-contract conflict | `blocked-spec.md` §§B-SPEC-A and B-SPEC-B @ `SYNTHETIC-SPEC-blocked-v1` | A forbids a client-selected target and permits only the authenticated owner. B requires a client-selected target and allows any authenticated actor. Neither source supersedes the other. | The answer determines the accepted body, trusted target ID, authorized callers, and security tests. Applying either criterion violates the other. | `createAuthenticateCustomer` sets `req.auth.customerId` from the trusted verifier. The existing GET `/me` consumes that principal. Neither fact establishes permission for the new write. | Should this release update only the authenticated customer's own language, rejecting `customerId`, or allow any authenticated customer to select another target through a required `customerId`? Please identify which criterion supersedes the other. |

This is the entire blocked result. A reply such as “go ahead” supplies no permission model; ask for the actual decision. Do not append a proposed endpoint map, service table, change manifest, or implementation sequence for this scope.

## 3. READY: synthetic customer language preference

### 3.1 Sources, readiness, and resolved decisions

**Readiness: READY for plan review.** No implementation or executed-test claim is made.

**Target:** invented repository snapshot `SYNTHETIC-preference-v1`; all paths below are full repository-relative paths within that snapshot.

**Business source:** `resolved-spec.md @ SYNTHETIC-SPEC-ready-v1`, which explicitly resolves the feature for this separate example.

**Rule sources:** bundled canonical rule cards linked below, with provenance locators using the original uploaded filenames; architecture guidance does not authorize invented permissions or other feature behavior.

**Official UseCase ID:** `NOT_ASSIGNED`; `No = 1` is a local planning ordinal.

| Local requirement | Resolved synthetic specification |
|---|---|
| RQ-01 | Add `PUT /v1/customers/me/language`; no path/query parameters; retain the existing GET route. |
| RQ-02 | Use only `req.auth.customerId` from the existing trusted authentication middleware. No target override or role exception. Authentication precedes parsing and input validation; missing, invalid, or expired credentials yield 401. |
| RQ-03 | Require JSON containing exactly `language: CustomerLanguage`, where `CustomerLanguage` is the existing union of `en` and `vi`. Reject malformed/missing/non-JSON input, arrays, null, other values, whitespace/uppercase variants, unknown body keys, and any query parameters with 400. Do not coerce, strip, trim, or default. |
| RQ-04 | Return exactly `{customer:{id,language}}` with 200 after successful commit, including when already selected. Missing customer at read or write yields 404. Database/commit failures and unexpected internal failures yield 500. Existing error bodies are `{error:{code}}`, with `INVALID_REQUEST`, `UNAUTHENTICATED`, `CUSTOMER_NOT_FOUND`, or `INTERNAL_ERROR`, respectively. |
| RQ-05 | Change only `language`; preserve identity, display name, timestamps, and unrelated columns. Reuse existing immutable domain behavior and selective persistence. The schema already supports both values. |
| RQ-06 | One controller-owned Prisma transaction; all repositories in this operation use its client. Complete query and preparation before persistence. Await the outer transaction before sending 200. Repeated assignments are safe. For successful concurrent language writes, the last database write wins; concurrent unrelated-field updates are preserved. No version conflict, retry, or ordering guarantee is requested. |
| RQ-07 | No provider, financial value, notification, event, background job, or cross-domain work. No new Coordinator, domain model, port, adapter, schema migration, idempotency record, or outbox is needed. The application owns the PrismaClient lifetime. |
| RQ-08 | Verify inputs/auth, both languages, exact output, prepare/execute separation, unchanged fields, replay/concurrency, all specified errors, commit/rollback, and the existing GET route. These checks are planned, not already passing. |

### 3.2 Existing capability and bounded pattern evidence

Every entry in this inventory was inspected in the **synthetic** snapshot. “Existing” below never means existing in ECB. Return types and null/error semantics determine reuse; a similar method name alone would not suffice.

| Existing contract | Exact source locator @ `SYNTHETIC-preference-v1` | Verified behavior relevant to this plan |
|---|---|---|
| `CustomerQueryService.findById(customerId: string): Promise<Customer>` | `functions/src/service/user/customer/CustomerQueryService.ts#CustomerQueryService.findById:L12-L23` | Validates the ID, queries the narrow port, raises `CustomerNotFoundError` for null, returns a domain Customer. The new UseCase must not repeat the null guard. |
| `CustomerUpdateService.updateLanguage(customer: Customer, language: CustomerLanguage): Customer` | `functions/src/service/user/customer/CustomerUpdateService.ts#CustomerUpdateService.updateLanguage:L13-L19` | Guards the supported language and delegates to domain behavior. It makes no repository call. |
| `Customer.updateLanguage(language: CustomerLanguage): Customer` | `functions/src/domain/user/user/customer/Customer/Customer.ts#Customer.updateLanguage:L30-L38` | Builds a new validated Customer through Factory, replacing only language and retaining the other properties and timestamps. |
| `CustomerUpdateService.executeUpdate(customer: Customer): Promise<Customer>` | `functions/src/service/user/customer/CustomerUpdateService.ts#CustomerUpdateService.executeUpdate:L21-L24` | Awaits the update port's language-specific write and returns its Customer result. This method name does not imply a full-row write. |
| `ICustomerQueryRepository.findById(customerId: string): Promise<Customer \| null>` and `ICustomerUpdateRepository.updateLanguage(customer: Customer): Promise<Customer>` | `functions/src/domain/user/user/customer/ICustomerRepository.ts#ICustomerQueryRepository:L4-L6` and `#ICustomerUpdateRepository:L8-L10` | Already sufficient narrow domain ports; no Prisma types cross this boundary. The actual TypeScript query return is the union `Promise<Customer \| null>`. |
| `CustomerMySQLPrisma.findById` / `updateLanguage`; constructor accepts `PrismaClient` or `Prisma.TransactionClient` | `functions/src/repository/user/customer/CustomerMySQLPrisma.ts#constructor:L10`, `#findById:L12-L23`, `#updateLanguage:L25-L39` | Reads through mapper/Factory. Write uses `where: {id: customer.getId()}` and `data: {language: customer.getProps().language}` only. `P2025` maps to the existing not-found error; other failures map to storage error. |
| `CustomerGetUseCase.get(params: ParamsCustomerGet): Promise<OutputsCustomerGet>` | `functions/src/useCase/user/customer/CustomerGetUseCase.ts#constructor:L9-L11` and `#get:L13-L17` | Constructor builds a query Service from a narrow repository; action returns `{customer}`. Reuse the naming, DI, query, and Outputs conventions, not a write implementation that this read UseCase does not contain. |
| Existing GET route and router mount | `functions/src/controller/user/customer/customersController.ts#CustomersController.constructor:L14-L24`; `functions/src/api.ts#createApi:L9-L15` | The router already mounts at `/v1/customers`; `/me` uses the trusted principal, injected repository, UseCase, response projection, and centralized error propagation. It is read-only and does not open a transaction. |
| Existing REST request sibling `GET_me.http` | `functions/rest/users/customers/GET_me.http#Get current customer:L8-L13` and `#Reject unauthenticated access:L15-L19` @ `SYNTHETIC-preference-v1` | Synthetic existing request file verifies the actual parent folder, uppercase method prefix, `host`/`api`/`accessToken` placeholders, description, response note, and required headers. It contains no live credentials. Its filename/path establishes the proposed PUT request location; it is not real ECB route evidence. |
| Auth, strict validation, error projection | `functions/src/controller/shared/authenticateCustomer.ts#createAuthenticateCustomer:L22-L40` and `#requireAuthenticatedCustomerId:L42-L48`; `functions/src/controller/shared/validation.ts#validateBody:L7-L23` and `#validateQuery:L25-L35`; `functions/src/controller/shared/errorHandler.ts#errorHandler:L6-L21` | Authentication creates the principal from the verifier; body validation enforces JSON and uses `convert:false`; query validation is strict; existing errors map to the required statuses and code-only bodies. |

The new transaction wrapper is a deliberate addition required by RQ-06. Do not cite the existing GET route as evidence that it already contains write/commit behavior. The adapter's inspected transaction-client constructor, the explicit spec, and the applicable transaction guidance justify that addition.

### 3.3 Endpoint map

| Endpoint / trigger | Spec source | Controller + route method | Validator / params / response types | Auth / ownership | Transaction and provider boundary | Change |
|---|---|---|---|---|---|---|
| `PUT /v1/customers/me/language` | `resolved-spec.md` §§RQ-01–RQ-08 @ `SYNTHETIC-SPEC-ready-v1` | `functions/src/controller/user/customer/customersController.ts#CustomersController.constructor`: add `router.put("/me/language", ...)`; existing mount is in `functions/src/api.ts#createApi` | New `PARAMETER_FORMAT_CUSTOMER_UPDATE_LANGUAGE` and `toCustomerUpdateLanguageResponse` in `functions/src/controller/user/customer/customer.format.ts`; reuse `PARAMETER_FORMAT_CUSTOMER_EMPTY_QUERY`. New HTTP body/response types in `functions/src/controller/user/customer/types/CustomerUpdateLanguageUseCase.type.ts`; new application params/Outputs in `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.type.ts`. | Existing `authenticate` first, then route-local JSON parser and strict query/body validators. Obtain actor only with `requireAuthenticatedCustomerId(req)`; pass it as internal `customerId`. | Create the repository with the callback transaction client, inject both narrow ports into the new UseCase, call `update` then `executeUpdate`, return Outputs from the callback, await transaction resolution, then project/send 200. No provider/external effect. | NEW route and mapper/schema symbols in MODIFY files; NEW UseCase and type files; existing mount/middleware/errors REUSE. |

The existing request sibling `functions/rest/users/customers/GET_me.http` establishes the request-artifact path convention. Under [ECBS-F3](rules-controller.md), propose NEW `functions/rest/users/customers/PUT_language.http` in that observed folder, with executable requests for both supported languages, an already-selected language, invalid input, unauthorized access, and a missing customer. Include local `host`/`api`/token placeholders, `###` descriptions, response-type notes, the exact route and required headers; no live secrets. Expected 400/401/404 bodies come from RQ-04, while the requirement for a request artifact comes from ECBS-F3 rather than an invented business criterion.

The HTTP boundary uses the existing error handler for 400/401/404/500. The new route uses authentication before `express.json({strict:true})`, so malformed JSON does not bypass the required auth-first ordering. Its schema is `Joi.object<BodyCustomerUpdateLanguage>({language: Joi.string().valid(...CUSTOMER_LANGUAGES).required()}).unknown(false).required()`; the reused middleware supplies `convert:false`. The response mapper emits only the two specified fields.

### 3.4 Proposed contracts

These are **NEW proposals**, not symbols found in the snapshot. Their parent folders and sibling naming conventions were verified above.

| Proposed symbol | Exact contract | Proposed file / justification |
|---|---|---|
| `ParamsCustomerUpdateLanguage` | `{customerId: string; language: CustomerLanguage}`; `customerId` is internal trusted-principal input, never a body field. | NEW `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.type.ts`; application contracts follow existing `CustomerGetUseCase.type.ts` in the same folder. |
| `OutputsCustomerUpdateLanguage` | `{customer: Customer}` | Same NEW application type file; preserves the existing named Outputs object convention. |
| `BodyCustomerUpdateLanguage` and `ResponseCustomerUpdateLanguage` | Body `{language: CustomerLanguage}`; response `{customer:{id:string;language:CustomerLanguage}}`. | NEW `functions/src/controller/user/customer/types/CustomerUpdateLanguageUseCase.type.ts`; follows the inspected HTTP DTO sibling, without importing HTTP types into the UseCase. |
| `CustomerUpdateLanguageUseCase` constructor | `(customerQueryRepository: ICustomerQueryRepository, customerUpdateRepository: ICustomerUpdateRepository)` constructs the existing query/update Services. The controller passes the same transaction-bound concrete repository for both ports. | NEW `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.ts`; new class combines already verified capabilities. |
| `CustomerUpdateLanguageUseCase.update` | `(params: ParamsCustomerUpdateLanguage): Promise<OutputsCustomerUpdateLanguage>`; S01 then S02; returns `{customer: customerUpdated}` without a write. | Same NEW UseCase file. Preparation uses the exact five-line `Query service` then `Update service` blocks shown below; no duplicate not-found guard or inline domain transition. |
| `CustomerUpdateLanguageUseCase.executeUpdate` | `(outputs: OutputsCustomerUpdateLanguage): Promise<OutputsCustomerUpdateLanguage>`; S03; await persistence then return the exact same `outputs` object. | Same NEW UseCase file. Execution uses exactly `// [Update] Customer`; transaction commit remains outside the UseCase. |

The new command uses [ECBS-C4](rules-usecase.md)'s exact five-line phase blocks. The existing query-only fixture is evidence for query/DI/Outputs behavior; its abbreviated comment is not a format to copy into the new command. The proposed preparation body is:

```ts
/**
 *
 * Query service
 *
 */
// [Query] Customer
const customer = await this.customerQueryService.findById(params.customerId);

/**
 *
 * Update service
 *
 */
// [Update] Customer
const customerUpdated = this.customerUpdateService.updateLanguage(customer, params.language);
return { customer: customerUpdated };
```

Follow [ECBS-C5](rules-usecase.md): align private fields, constructor parameters, and assignments A–Z as `customerQueryService` / `customerQueryRepository` first, then `customerUpdateService` / `customerUpdateRepository`. This ordering applies to dependency declarations; the business sequence remains S01 → S02 → S03. The proposed constructor structure is:

```ts
private readonly customerQueryService: CustomerQueryService;
private readonly customerUpdateService: CustomerUpdateService;

constructor(
  customerQueryRepository: ICustomerQueryRepository,
  customerUpdateRepository: ICustomerUpdateRepository,
) {
  this.customerQueryService = new CustomerQueryService(customerQueryRepository);
  this.customerUpdateService = new CustomerUpdateService(customerUpdateRepository);
}
```

Follow [ECBS-C6](rules-usecase.md) in execution: use the exact inline action/entity comment below, await the write, and return the resolved Outputs contract. Do not repeat preparation-phase JSDoc in execution or mistake write completion for the controller's transaction commit.

```ts
// [Update] Customer
await this.customerUpdateService.executeUpdate(outputs.customer);
return outputs;
```

### 3.5 Main REST API table — exactly 16 columns

All rows describe **planned endpoint behavior**, so Status is PLANNED even when a called method already exists. The three rows are the meaningful Service operations. HTTP validation, DI, transaction completion, and serialization belong in the endpoint map/manifest, not artificial Service or Coordinator rows.

| Step | HTTP | Endpoint | Status | No | UseCase ID | UseCase | params | UseCase method | Service / Coordinator | Service method | IRepository | Repository / API adapter | Change | Exact path(s) | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| S01 — query / guard | PUT | `/v1/customers/me/language` | PLANNED | 1 (local) | NOT_ASSIGNED | NEW `CustomerUpdateLanguageUseCase` | NEW `ParamsCustomerUpdateLanguage {customerId:string; language:CustomerLanguage}` | NEW `update(params): Promise<OutputsCustomerUpdateLanguage>` | `CustomerQueryService` | REUSE `findById(customerId:string): Promise<Customer>` | `ICustomerQueryRepository.findById(customerId:string): Promise<Customer \| null>` | `CustomerMySQLPrisma.findById` | NEW UseCase method/file; REUSE existing Service, port, adapter files | NEW `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.ts`<br>REUSE `functions/src/service/user/customer/CustomerQueryService.ts` | **Spec:** RQ-02/RQ-04/RQ-06 @ `resolved-spec.md` corresponding sections. **Pattern:** `functions/src/service/user/customer/CustomerQueryService.ts#CustomerQueryService.findById:L12-L23` @ `SYNTHETIC-preference-v1`; fetch + absence guard. **Rule:** [OB-04-service](rules-service.md), [ECBS-C2](rules-usecase.md); source `Review - Rule.md` §§Backend > Architecture > Service and UseCase; `ECB_PROJECT_RULEBOOK.md` ECB-R038/ECB-R030. **Why:** verified principal is the exact customer key; this Service already produces the required domain object or not-found error. **Contract:** read only, string → Customer; absent → 404 through existing error mapping; no duplicate guard. **Depends:** authentication/validation and transaction-bound DI precede S01; S02 awaits this result. Infrastructure trace T01–T03/T05. |
| S02 — pure prepare | PUT | `/v1/customers/me/language` | PLANNED | 1 (local) | NOT_ASSIGNED | NEW `CustomerUpdateLanguageUseCase` | NEW `ParamsCustomerUpdateLanguage`; Customer from S01 | NEW `update(params): Promise<OutputsCustomerUpdateLanguage>` | `CustomerUpdateService`; no Coordinator | REUSE `updateLanguage(customer:Customer, language:CustomerLanguage): Customer` | — pure domain operation; no port call | — no persistence or API call | NEW orchestration in NEW UseCase file; REUSE Service and domain/Factory files | NEW `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.ts`<br>REUSE `functions/src/service/user/customer/CustomerUpdateService.ts`<br>REUSE `functions/src/domain/user/user/customer/Customer/Customer.ts` | **Spec:** RQ-03/RQ-05/RQ-07 @ `resolved-spec.md` corresponding sections. **Pattern:** `functions/src/service/user/customer/CustomerUpdateService.ts#CustomerUpdateService.updateLanguage:L13-L19` and `functions/src/domain/user/user/customer/Customer/Customer.ts#Customer.updateLanguage:L30-L38` @ `SYNTHETIC-preference-v1`. **Rule:** [ECB-R039](rules-service.md), [ECBS-A4](rules-domain.md); source `ECB_PROJECT_RULEBOOK.md` ECB-R040 and `Review - Rule.md` §Backend > Architecture > Domain > DomainObjectFactory. **Why:** existing immutable behavior changes only the requested preference; Factory validates construction without owning the transition. **Contract:** Customer + supported language → new validated Customer; preserve unrelated props/timestamps; wrap as `{customer}`; no write. **Depends:** S01 must succeed; resulting Outputs feed S03. |
| S03 — execute write | PUT | `/v1/customers/me/language` | PLANNED | 1 (local) | NOT_ASSIGNED | NEW `CustomerUpdateLanguageUseCase` | NEW `OutputsCustomerUpdateLanguage {customer:Customer}` from S02 | NEW `executeUpdate(outputs): Promise<OutputsCustomerUpdateLanguage>` | `CustomerUpdateService` | REUSE `executeUpdate(customer:Customer): Promise<Customer>` | `ICustomerUpdateRepository.updateLanguage(customer:Customer): Promise<Customer>` | `CustomerMySQLPrisma.updateLanguage(customer): Promise<Customer>` | NEW UseCase method/file; REUSE Service, port, adapter files; MODIFY controller for transaction/response boundary | NEW `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.ts`<br>REUSE `functions/src/service/user/customer/CustomerUpdateService.ts`<br>REUSE `functions/src/repository/user/customer/CustomerMySQLPrisma.ts`<br>MODIFY `functions/src/controller/user/customer/customersController.ts` | **Spec:** RQ-04/RQ-05/RQ-06 @ `resolved-spec.md` corresponding sections. **Pattern:** `functions/src/service/user/customer/CustomerUpdateService.ts#CustomerUpdateService.executeUpdate:L21-L24` and `functions/src/repository/user/customer/CustomerMySQLPrisma.ts#CustomerMySQLPrisma.updateLanguage:L25-L39` @ `SYNTHETIC-preference-v1`; actual write assigns only language. **Rule:** [SVC-EXEC](rules-service.md), [S8](rules-transaction.md), [ECBS-C2](rules-usecase.md); source `ECB_PROJECT_RULEBOOK.md` ECB-R023/ECB-R030/ECB-R032; the synthetic RQ-06 resolves transaction composition. **Why:** the narrow existing write preserves unrelated concurrent updates; no full-row update or new port is necessary. **Contract:** await write, return the same Outputs; write-time absence → 404, storage failure → 500. **Depends:** S02; controller awaits transaction commit before projecting 200. Write completion alone is not commit; failure rolls back. No external effect or Promise.all. Infrastructure trace T04/T05. |

### 3.5a Linked infrastructure trace for the synthetic example

These locators belong only to `SYNTHETIC-preference-v1`; they do not describe the ECB ZIP. The read Mapper in this fixture is an existing `toDomain` adapter that calls Factory. Reusing this unchanged read capability does not prescribe direct-Domain mapping for new provider ResponseMappers.

| Trace / Step | Role / branch | Exact path + export.method | Input → return / absence / error | Calls / source | Mapper / identity / validation | Effects + handle / commit | Change | Pattern + rule + why |
|---|---|---|---|---|---|---|---|---|
| T01 / S01 | Public read port | `functions/src/domain/user/user/customer/ICustomerRepository.ts#ICustomerQueryRepository.findById:L4-L6` | String → Promise of Customer or null | CustomerMySQLPrisma | Domain contract, no ORM type | Read through injected adapter | REUSE | ECBS-E2; exact existing optional result feeds the Service's required lookup/error. |
| T02 / S01 | Prisma read adapter | `functions/src/repository/user/customer/CustomerMySQLPrisma.ts#findById:L12-L23` | String → Customer or null; storage error on DB failure | Injected client's customer.findUnique | Uses existing mapper | Same transaction client `t`; no commit here | REUSE | ECBS-E3/E5; verified query/identity and bound client. |
| T03 / S01 | Existing DB Mapper / Factory | `functions/src/repository/user/customer/mapper/CustomerMySQLPrismaMapper.ts#toDomain:L8-L16`; `functions/src/domain/user/user/customer/Customer/CustomerFactory.ts#create:L7-L19` | Record → validated Customer | Fixture's existing Factory/format | ID and Props from row; Factory validates | Pure conversion/construction | REUSE | ECBS-A4; preserve existing read contract; no new mapper direction is introduced. |
| T04 / S03 | Public write port / adapter | `functions/src/domain/user/user/customer/ICustomerRepository.ts#ICustomerUpdateRepository:L8-L10`; `functions/src/repository/user/customer/CustomerMySQLPrisma.ts#updateLanguage:L25-L39` | Customer → Promise of Customer; not-found/storage errors | Only language assigned in DB update | Domain supplies identity/language; no new mapping/schema | Same `t`; write completion is not commit | REUSE | ECBS-E2/E3, RQ-05/RQ-06; preserve unrelated fields and exact command result. |
| T05 / S01–S03 | Composition / transaction owner | `functions/src/controller/user/customer/customersController.ts#CustomersController.constructor` | Trusted params → prepared/persisted Outputs → response | New route transaction delegates to new UseCase | Response projection after commit | Await outer transaction before 200; rollback on failure | MODIFY | S8/ECBS-F8 plus explicit RQ-06; no external provider effect. |

No additional storage abstraction or provider-client path exists in this synthetic feature. The absence is scoped evidence, not a universal architecture claim. All exact files above appear in the manifest below.

### 3.6 Deduplicated file manifest

**Planned source/test/request changes: five NEW files and three MODIFY files.** Every other file below is inspected and unchanged. The synthetic snapshot has no planned new files already present. Pattern locators below all refer to `SYNTHETIC-preference-v1`. Canonical rule links identify the bundled cards; source section locators retain the original uploaded filenames.

| File | Layer | Exists at target ref? | File action | Symbols / exact change | Related Step / RQ | Pattern + rule + rationale |
|---|---|---|---|---|---|---|
| `functions/src/controller/user/customer/customersController.ts` | Controller / DI | Yes | MODIFY | Add authenticated `router.put("/me/language", ...)`, route-local JSON parser, strict validators, same-transaction DI, prepare/execute calls, post-commit response projection. Retain GET. | HTTP boundary; S01–S03; RQ-01–RQ-08 | Rules: [ECBS-F1](rules-controller.md), [S8](rules-transaction.md). Existing `CustomersController.constructor:L14-L24`; `CustomerMySQLPrisma.constructor:L10` in `functions/src/repository/user/customer/CustomerMySQLPrisma.ts`. `ECB_PROJECT_RULEBOOK.md` §C controller responsibilities and same transaction client. New transaction follows RQ-06; GET is only HTTP/DI pattern evidence. |
| `functions/src/controller/user/customer/customer.format.ts` | HTTP validation / mapper | Yes | MODIFY | Add `PARAMETER_FORMAT_CUSTOMER_UPDATE_LANGUAGE` and `toCustomerUpdateLanguageResponse`; reuse empty-query schema; keep GET projection. | HTTP boundary; RQ-03/RQ-04 | Rules: [ECBS-F2](rules-controller.md), [ECBS-F6](rules-controller.md). Existing `PARAMETER_FORMAT_CUSTOMER_EMPTY_QUERY:L7`, `toCustomerGetResponse:L9-L17`; `controller-layer.mdc` `input-validation`, and `ECB_PROJECT_RULEBOOK.md` §C primitive DTO responses. Narrow output prevents displayName/timestamp disclosure. |
| `functions/src/controller/user/customer/types/CustomerUpdateLanguageUseCase.type.ts` | HTTP types | No | NEW | Declare `BodyCustomerUpdateLanguage`, `ResponseCustomerUpdateLanguage`. | HTTP boundary; RQ-03/RQ-04 | Rules: [ECBS-F6](rules-controller.md), [ECB-R105](rules-coding.md). Existing sibling `functions/src/controller/user/customer/types/CustomerGetUseCase.type.ts#ResponseCustomerGet:L4-L10`; `ECB_PROJECT_RULEBOOK.md` §K exact parameter contracts. HTTP representation has its own boundary. |
| `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.ts` | UseCase | No | NEW | Constructor injects two narrow ports into existing Services. `update` performs S01/S02; `executeUpdate` performs S03 and returns original Outputs. | S01–S03; RQ-02/RQ-04–RQ-07 | Rules: [ECBS-C2](rules-usecase.md), [ECBS-C4](rules-usecase.md), [ECBS-C5](rules-usecase.md), [ECBS-C6](rules-usecase.md). Existing `functions/src/useCase/user/customer/CustomerGetUseCase.ts#constructor:L9-L11`, `#get:L13-L17`; existing update Service methods provide bounded write/preparation evidence. `Review - Rule.md` §Backend > Architecture > UseCase; `ECB_PROJECT_RULEBOOK.md` §D prepare/execute/Outputs. |
| `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.type.ts` | Application types | No | NEW | Declare exact `ParamsCustomerUpdateLanguage` and `OutputsCustomerUpdateLanguage` contracts. | S01–S03 | Rules: [ECBS-C2](rules-usecase.md), [ECB-R105](rules-coding.md). Existing sibling `functions/src/useCase/user/customer/CustomerGetUseCase.type.ts#ParamsCustomerGet:L4-L6`, `#OutputsCustomerGet:L8-L10`; `ECB_PROJECT_RULEBOOK.md` §D named Outputs and §K exact parameter contracts. Reuse existing CustomerLanguage; no duplicated domain type. |
| `functions/src/useCase/user/customer/__tests__/CustomerUpdateLanguageUseCase.test.ts` | UseCase tests | No | NEW | Add query/prepare/execute ordering, no preparation write, missing-customer propagation, precise write input, execution error propagation, and same-Outputs identity assertions. | S01–S03; RQ-08 | Rules: [ECBS-I1](rules-testing.md), [ECBS-I2](rules-testing.md). Existing sibling `functions/src/useCase/user/customer/__tests__/CustomerGetUseCase.test.ts#CustomerGetUseCase:L6-L20`; `unit-test-guideline.mdc` module-local tests, naming, factory usage, layer separation. Test new orchestration, not replicated domain arithmetic. |
| `functions/src/controller/user/customer/__tests__/customersController.test.ts` | HTTP / DB integration tests | Yes | MODIFY | Keep GET tests; add PUT status/body/auth/transaction/field-preservation/replay/concurrency cases listed in §3.7. Use disposable DB fixtures and controlled transaction completion/failure for response timing. | HTTP boundary; S01–S03; RQ-01–RQ-08 | Rules: [ECBS-I2](rules-testing.md), [S13](rules-testing.md). Existing `describe("GET /v1/customers/me"):L9-L44`; centralized fixtures. `controller-integration-test-pattern.mdc` controller integration tests; `ECB_PROJECT_RULEBOOK.md` §L transaction rollback and contract verification. |
| `functions/rest/users/customers/PUT_language.http` | REST request examples | No | NEW | Add described requests with response notes for `en`, `vi`, repeated selection, invalid body/query, missing or invalid credentials, and a valid principal whose customer row is absent. Use local host/api/token placeholders and required User-Agent/Content-Type/Authorization headers; include no secrets. | HTTP boundary; RQ-01–RQ-04/RQ-08; ECBS-F3 | Rules: [ECBS-F3](rules-controller.md). Pattern: `functions/rest/users/customers/GET_me.http#Get current customer:L8-L13` and `#Reject unauthenticated access:L15-L19` @ `SYNTHETIC-preference-v1`. Source: `rest-http.mdc`; `ECB_PROJECT_RULEBOOK.md` ECB-R117. The observed sibling proves the directory and method-prefix convention; the new requests use this endpoint's exact body and response contract. |
| `functions/src/api.ts` | Router composition | Yes | REUSE | Existing `/v1/customers` mount, authentication construction, and error middleware already cover the new route. | HTTP boundary; RQ-01/RQ-02/RQ-04 | Rules: [ECBS-F7](rules-controller.md). `createApi:L9-L15`; `ECB_PROJECT_RULEBOOK.md` §C composition responsibilities. No mount or client-lifetime change needed. |
| `functions/src/controller/shared/authenticateCustomer.ts` | Authentication boundary | Yes | REUSE | `createAuthenticateCustomer`, `requireAuthenticatedCustomerId`, existing verifier contract. | RQ-02 | Rules: [S4](rules-security.md), [ECBS-F2](rules-controller.md). `createAuthenticateCustomer:L22-L40`, `requireAuthenticatedCustomerId:L42-L48`; `ECB_PROJECT_RULEBOOK.md` §C authentication before business UseCase. Principal already comes from verified credentials. |
| `functions/src/controller/shared/validation.ts` | HTTP validation middleware | Yes | REUSE | `validateBody` and `validateQuery`; use new body schema and existing empty-query schema. | RQ-03 | Rules: [ECBS-F2](rules-controller.md). `validateBody:L7-L23`, `validateQuery:L25-L35`; `controller-layer.mdc` `input-validation`. Existing noncoercive behavior matches spec. |
| `functions/src/controller/shared/errorHandler.ts` | Error / HTTP mapping | Yes | REUSE | Existing 400/401/404/500 mappings, including malformed JSON handling. | RQ-04 | Rules: [ECBS-G3-9](rules-coding.md), [ECBS-F2](rules-controller.md). `errorHandler:L6-L21`; `controller-layer.mdc` `error-handling`. Required code-only response shapes already exist. |
| `functions/src/service/shared/ApplicationError.ts` | Application errors | Yes | REUSE | `InvalidRequestError`, `UnauthenticatedError`, `CustomerNotFoundError`, `StorageError`. | S01–S03; RQ-04 | Rules: [OB-02-errors](rules-domain.md). Named classes in this file; `Review - Rule.md` §Backend > Architecture > Domain > DomainObject > Error Boundaries. Existing contextual errors suffice; no new error identifiers. |
| `functions/src/service/shared/Service.ts` | Existing Service bases | Yes | REUSE | Existing `QueryService` and `UpdateService` constructor conventions remain unchanged. | S01–S03 | Rules: [OB-04-service](rules-service.md). `QueryService:L2-L4`, `UpdateService:L6-L8`; `service-layer.mdc` `implementation-pattern`. The reused concrete Services already extend them. |
| `functions/src/service/user/customer/CustomerQueryService.ts` | Query Service | Yes | REUSE | Existing `findById`; no duplicate guard in new UseCase. | S01 | Rules: [OB-04-service](rules-service.md), [ECBS-D5](rules-service.md). `findById:L12-L23`; `ECB_PROJECT_RULEBOOK.md` §E query fetch/guard/return. Exact contract meets actor lookup and 404 behavior. |
| `functions/src/service/user/customer/CustomerUpdateService.ts` | Update Service | Yes | REUSE | Existing `updateLanguage` and `executeUpdate`; no additional wrapper. | S02/S03 | Rules: [ECB-R039](rules-service.md), [SVC-EXEC](rules-service.md). `updateLanguage:L13-L19`, `executeUpdate:L21-L24`; `ECB_PROJECT_RULEBOOK.md` §E domain behavior then persistence. Existing split matches both phases. |
| `functions/src/domain/user/user/customer/ICustomerRepository.ts` | Domain ports | Yes | REUSE | Existing query and language-specific update interfaces. | S01/S03 | Rules: [ECBS-A10](rules-repository.md). `ICustomerQueryRepository:L4-L6`, `ICustomerUpdateRepository:L8-L10`; `ECB_PROJECT_RULEBOOK.md` §G outbound domain ports, no Prisma types. No missing repository contract. |
| `functions/src/domain/user/user/customer/Customer/Customer.ts` | DomainObject | Yes | REUSE | Existing immutable `updateLanguage` and read accessors. | S02; response projection | Rules: [ECBS-A4](rules-domain.md), [ECBS-A5](rules-domain.md). `updateLanguage:L30-L38`; `Review - Rule.md` §Backend > Architecture > Domain > DomainObjectFactory. Transition already belongs to entity; Factory only validates the resulting construction. |
| `functions/src/domain/user/user/customer/Customer/CustomerFactory.ts` | Factory | Yes | REUSE | Existing `CustomerFactory.create` validates construction and copies timestamps. | S01/S02 | Rules: [ECBS-A4](rules-domain.md). `create:L7-L19`; `Review - Rule.md` §Backend > Architecture > Domain > DomainObjectFactory. No new creation rule or factory alias. |
| `functions/src/domain/user/user/customer/Customer/Customer.format.ts` | Domain invariant schema | Yes | REUSE | Existing `CustomerFormat` already admits both supported languages and requires identity/props/timestamps. | S01/S02 | Rules: [ECBS-A1](rules-domain.md), [ECBS-A5](rules-domain.md). `CustomerFormat:L6-L12`; `ECB_PROJECT_RULEBOOK.md` §F Joi invariants. Feature does not expand the domain enum. |
| `functions/src/domain/user/user/customer/Customer/Customer.type.ts` | Domain types | Yes | REUSE | Existing `CUSTOMER_LANGUAGES`, `CustomerLanguage`, `PropsCustomer`, `RawDataCustomer`. | S01–S03; HTTP types | Rules: [ECBS-G3-11](rules-coding.md), [ECB-R017](rules-coding.md). `CustomerLanguage:L4`, `PropsCustomer:L6-L9`, `RawDataCustomer:L11-L15`; `Review - Rule.md` §Backend > Common Rules > Basic Coding Rule > Type Definitions. Avoid duplicate language type. |
| `functions/src/repository/user/customer/CustomerMySQLPrisma.ts` | DB adapter | Yes | REUSE | Existing transaction-client constructor, read, selective language write, and error conversion. | S01/S03 | Rules: [ECBS-E2](rules-repository.md), [ECBS-E3](rules-repository.md). `constructor:L10`, `findById:L12-L23`, `updateLanguage:L25-L39`; `ECB_PROJECT_RULEBOOK.md` §G data-only persistence and domain inputs. No unrelated props are sent in update data. |
| `functions/src/repository/user/customer/mapper/CustomerMySQLPrismaMapper.ts` | DB-to-domain mapper | Yes | REUSE | Existing `toDomain` passes record fields through Factory. | S01 | Rules: [ECBS-E1](rules-repository.md), [ECBS-E5](rules-repository.md). `toDomain:L8-L16`; `ECB_PROJECT_RULEBOOK.md` §G Mapper + Factory. No schema or stored shape changes. |
| `functions/prisma/schema.prisma` | Existing DB schema | Yes | REUSE | Existing `CustomerLanguage` enum and `Customer.language`; timestamps have no automatic update annotation. No migration. | RQ-05/RQ-06 | Rules: [ECB-R003](rules-architecture.md). `CustomerLanguage:L11-L14`, `Customer:L16-L22`; RQ-05 is explicit business authority; `ECB_PROJECT_RULEBOOK.md` §A keep changes in scope. Existing storage supports selective assignment. |
| `functions/src/test/helpers/factories.ts` | Test fixtures | Yes | REUSE | Existing `createCustomer` supplies valid data for both new test suites. | RQ-08 | Rules: [ECBS-I1](rules-testing.md). `createCustomer:L6-L14`; `unit-test-guideline.mdc` `unit-test-factory-usage`. No new fixture framework. |
| `functions/src/domain/user/user/customer/Customer/__tests__/Customer.test.ts` | Existing domain tests | Yes | REUSE | Existing immutability, field preservation, and repeated-assignment expectations remain applicable; run with future implementation validation. | S02; RQ-05/RQ-08 | Rules: [ECBS-I2](rules-testing.md). `Customer.updateLanguage:L4-L18`; `unit-test-guideline.mdc` `layer-responsibility-separation`. Avoid changing existing domain behavior merely to add an endpoint. |

The existing `CustomerGetUseCase.ts`, its application type file, its HTTP response type file, its unit test, and `functions/rest/users/customers/GET_me.http` are **pattern-only references**, unchanged; the new command does not import or call the read UseCase. The manifest lists all runtime dependencies and required planned changes, while the earlier inventory supplies those naming/contract witnesses.



### 3.7 Requirement-to-step and planned verification

| Requirement | Source | Endpoint/Step | Implementation files | Planned verification / expected result |
|---|---|---|---|---|
| RQ-01 | `resolved-spec.md` §RQ-01 | PUT route; S01–S03 | `functions/src/controller/user/customer/customersController.ts`; `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.ts` | Both supported language requests reach the new route; existing GET response remains unchanged. Confirm new symbols have been implemented before calling them IMPLEMENTED. |
| RQ-02 | `resolved-spec.md` §RQ-02 | HTTP auth → S01 | `functions/src/controller/shared/authenticateCustomer.ts`; `functions/src/controller/user/customer/customersController.ts`; `functions/src/service/user/customer/CustomerQueryService.ts` | Missing/invalid/expired token → 401. Invalid body and no token still → 401. Verifier infrastructure failure → 500. A body `customerId` → 400; successful write always targets the verified principal. No other customer's row changes. |
| RQ-03 | `resolved-spec.md` §RQ-03 | HTTP validators | `functions/src/controller/user/customer/customer.format.ts`; `functions/src/controller/user/customer/types/CustomerUpdateLanguageUseCase.type.ts`; `functions/src/controller/shared/validation.ts` | `en` and `vi` pass. Missing/malformed/non-JSON body, null, arrays, missing language, numeric/unsupported/uppercase/padded values, unknown body keys, and query keys → 400 exact error body, no write. |
| RQ-04 | `resolved-spec.md` §RQ-04 | HTTP result; S01/S03 | `functions/src/controller/user/customer/customer.format.ts`; `functions/src/controller/shared/errorHandler.ts`; `functions/src/service/user/customer/CustomerQueryService.ts`; `functions/src/repository/user/customer/CustomerMySQLPrisma.ts` | 200 has exactly customer ID/language, with no class internals or extra fields. Read absence and write-time `P2025` → 404. Persistence/commit/unexpected errors → 500. Inspect exact bodies, not only status or generic rejection. |
| RQ-05 | `resolved-spec.md` §RQ-05 | S02/S03 | `functions/src/domain/user/user/customer/Customer/Customer.ts`; `functions/src/service/user/customer/CustomerUpdateService.ts`; `functions/src/repository/user/customer/CustomerMySQLPrisma.ts` | Prepare produces a different Customer instance and leaves original untouched; only language changes. After real DB execution, identity, displayName, createdAt, updatedAt, and other columns remain equal to their prior values. Existing domain test covers the pure behavior; HTTP/DB tests cover storage. |
| RQ-06 — phase / transaction | `resolved-spec.md` §RQ-06 | S01 → S02 → S03 → commit → HTTP response | `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.ts`; `functions/src/controller/user/customer/customersController.ts` | Unit test observes no write during `update`; `executeUpdate` awaits the write and returns the same Outputs object by identity. Verify both injected ports share the transaction repository. Hold transaction completion: no successful response before resolve. Reject persistence or commit: 500 and no persisted change. |
| RQ-06 — replay / concurrency | `resolved-spec.md` §RQ-06 | S03 | `functions/src/repository/user/customer/CustomerMySQLPrisma.ts`; `functions/src/controller/user/customer/__tests__/customersController.test.ts` | Repeating the same assignment returns 200 and unchanged persisted state. Controlled concurrent successful language writes follow last-database-write semantics. Interleave an unrelated-field update after preparation; the language write preserves it. Do not assert client request/response order is database write order. |
| RQ-07 | `resolved-spec.md` §RQ-07 | Whole scope | `functions/src/useCase/user/customer/CustomerUpdateLanguageUseCase.ts`; `functions/src/controller/user/customer/customersController.ts`; unchanged `functions/prisma/schema.prisma` | Review dependencies and diff: only the existing query/update Services, no provider/Coordinator/migration/new persistence protocol. No per-request client disconnect. This is scope verification, not an unnecessary behavioral test suite. |
| RQ-08 | `resolved-spec.md` §RQ-08 | All prior rows | NEW `functions/src/useCase/user/customer/__tests__/CustomerUpdateLanguageUseCase.test.ts`; MODIFY `functions/src/controller/user/customer/__tests__/customersController.test.ts`; REUSE `functions/src/domain/user/user/customer/Customer/__tests__/Customer.test.ts` | Future test run covers every condition above using valid centralized fixtures. Report actual commands/results once implementation occurs; this planning artifact reports no executed tests. |
| HTTP request artifact | [ECBS-F3](rules-controller.md); `rest-http.mdc`; business expectations from `resolved-spec.md` §§RQ-01–RQ-04/RQ-08 | PUT route | NEW `functions/rest/users/customers/PUT_language.http` | Inspect the request/response annotations and variable/header contract against the new route; execute success, invalid-request, unauthorized, and missing-customer examples against an isolated local fixture after implementation. Both languages and repeated selection yield 200; invalid input 400; invalid/missing token 401; absent authenticated customer 404. Keep transaction failure/rollback assertions in automated tests. |

## 4. What makes the READY result complete

The example resolves the actor, target, allowed values, exact result/errors, state preservation, commit boundary, concurrency, and replay behavior before planning. It verifies reuse all the way through the adapter instead of assuming `executeUpdate` writes the right columns. It marks each new symbol and path, retains full paths in the main table/manifest, includes the required REST request artifact derived from an actual synthetic sibling, and distinguishes source inspection from planned tests and unexecuted requests.

The new UseCase is necessary orchestration for a new endpoint. The domain behavior, guards, narrow ports, mapper, and selective adapter are already sufficient, so those files remain unchanged. A missing exact command UseCase is an engineering task; it is not a business blocker and does not justify adding a Coordinator or persistence framework.

For an actual task, replace every synthetic source, requirement, path, range, signature, rule locator, and ref with newly inspected evidence. If that inspection reveals a material conflict, return the agreed scope to BLOCKED and withhold the implementation plan until it is resolved.

## 5. ECB source example and snapshot-root blocker

Read the [ECB boundary walkthrough](ecb-boundary-example.md) for an actual Prisma/raw/Factory trace and source contracts. It is observational; a feature plan still needs the user's spec, main table, manifest, requirement mapping and zero material blockers. Do not call its rows a READY implementation plan without those inputs.

For the supplied ECB ZIP, selecting a daily-usage method from the outer root and a port from the nested root would synthesize a nonexistent implementation. If the target root remains materially ambiguous, return a blocker with both exact root/contract locators, what decision changes and the precise root-selection question. Observational comparison is allowed; proposed REST/infrastructure tables and a change manifest wait for that decision. No new approval is needed once the user's target is clear.
