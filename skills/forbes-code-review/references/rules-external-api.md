# Forbes rules: API Repository and client

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

Classify response/request/status mapping, API ports and concrete client methods separately using [infrastructure passes](infrastructure-boundaries.md). An existing provider envelope exposed by a port must be recorded honestly and checked against the applicable boundary rule; it is not hidden as a client-only result or automatically approved for new code. A missing ResponseMapper filename does not prove mapping is absent; follow the actual Forbes helper/import and conversion call.

## Contents

- `ECBS-Ep1` — Keep provider port, client and adapter separate
- `ECBS-Ep2` — Keep the client private and configuration explicit
- `ECBS-Ep3` — Do not leak provider representations
- `OB-05-api` — Map provider response to Props; own identity in Repository
- `S10` — Make provider failures explicit and recoverable
- `OB-06-errors` — Preserve error semantics and field names
- `ECB-R082` — Check provider/subtype applicability before effects
- `ECB-R085` — Avoid avoidable remote N+1 work
- `API-RETRY` — Define the provider retry and operation identity contract

<!-- rule:ECBS-Ep1 -->
## ECBS-Ep1 — Keep provider port, client and adapter separate

**Applies when:** An outbound provider port, client or API repository is in scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R078`.

**Requirement:**

Use the established provider module for framework-independent outbound interface, client, mock client, transport types/constants and request builders; repository layer implements the adapter. Archive layout is `src/api/{domain}/{provider}/I{APIName}APIRepository.ts`, `client/{APIName}ApiClient.ts`, `Mock{APIName}ApiClient.ts`, `types/`, `constant/`, optional `parameter/`, with repository implementation under its existing Domain folder. Verify actual files and casing; do not invent missing exports.

Generic “all ports in Domain” guidance conflicts with the explicit provider-port layout. Preserve independent contracts and the verified existing location; a required relocation needs resolved authority. No provider client is used directly by Service/UseCase.

**Evidence:** Verified provider module paths/exports, abstract contract and actual client/adapter/caller dependency direction.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E'1; `ECB_PROJECT_RULEBOOK.md`, ECB-R078, lines 2305–2330.
<!-- endrule:ECBS-Ep1 -->

<!-- rule:ECBS-Ep2 -->
## ECBS-Ep2 — Keep the client private and configuration explicit

**Applies when:** Selecting/configuring a concrete provider client or real/mock/environment branch.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R079`; `ECB-R083`; `ECB-R086`.

**Requirement:**

Keep the concrete API client a private adapter field. Real/mock mode is deliberate, testable and cannot silently fall back to fake success in production. Environment choice occurs in one clear branch/composition seam; verify that the intended mode, provider, currency pair and forbidden client calls are enforced.

The repository supplement R1 requires injected config/client and forbids repository globals, while archive E'2 and Review-Rule allow repository environment selection. Do not falsely declare one location universally authoritative. Injection or an established provider factory is a valid design candidate only when it matches the resolved module contract. Store secrets in established configuration, not hardcoded credentials.

**Evidence:** Client visibility, verified config owner and each environment's selected provider, currency pair and forbidden calls.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E'2; `rule_bổ_sung_từ_nhận_xét_về_repository_layer.md`, Rule 1, lines 12–84; `Review - Rule.md`, lines 345–357,436,459–462,659–661; `ECB_PROJECT_RULEBOOK.md`, ECB-R079, lines 2331–2369; `ECB_PROJECT_RULEBOOK.md`, ECB-R083, lines 2457–2484; `ECB_PROJECT_RULEBOOK.md`, ECB-R086, lines 2546–2571.
<!-- endrule:ECBS-Ep2 -->

<!-- rule:ECBS-Ep3 -->
## ECBS-Ep3 — Do not leak provider representations

**Applies when:** Data crosses the public provider adapter port into application/domain consumers.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R080`; `ECB-R081`.

**Requirement:**

Inputs represent the actual port operation: pass a Domain/VO when its behavior/context is needed; a named scalar lookup key is valid under an explicit lookup contract. The archive's blanket primitive-input prohibition conflicts with its own string-key example. Outputs are the declared DomainObject/ValueObject/domain RawDataType or explicit command result, never raw provider JSON. Do not flatten required domain context into unrelated primitives or leak an anonymous intermediate map/DTO upward.

**Schematic before:** Service imports axios response type; repository returns `response.data`. **After:** client owns transport response; mapper returns Domain Props; repository returns the port's domain raw/Entity contract.

For a provider/capability-named API Repository that handles multiple Domains, use `find[Raw]{DomainObjectName}[Many|All][By...]`. Examples from the source syntax are `findRawCryptoCurrencyRateByCurrencyPair` (one named Domain raw value), `find{DomainObjectName}ManyBy...` (named Domain collection), and `findRaw{DomainObjectName}ManyBy...` (named raw array). The port explicitly declares that Domain/raw type and its actual absence contract. The shared cardinality rules remain in [ECBS-E2](rules-repository.md#ecbs-e2--preserve-query-cardinality-and-write-contracts). Select raw versus Domain by required behavior/invariants, not by the HTTP verb alone.

**Evidence:** Input semantics, explicit Domain/VO/raw/command result, provider representation containment and multi-Domain naming where applicable.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E'3; `Review - Rule.md`, lines 326–340,363–382; `ECB_PROJECT_RULEBOOK.md`, ECB-R080, lines 2370–2397; `ECB_PROJECT_RULEBOOK.md`, ECB-R081, lines 2398–2431.
<!-- endrule:ECBS-Ep3 -->

<!-- rule:OB-05-api -->
## OB-05-api — Map provider response to Props; own identity in Repository

**Applies when:** An API ResponseMapper, provider-client cardinality contract or repository identity/assembly boundary is in scope. Apply the explicit new/modified condition only to the Props-returning migration clause below; the no-I/O/workflow and responsibility boundaries also govern existing in-scope code.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

For new/modified mapping, introduce or use the provider-specific `APINameResponseMapper`: response → Domain Props only. It must not call API/DB, choose workflow, allocate identity, build RawDataType or construct the DomainObject. The Repository establishes identity and returns domain RawDataType, or invokes Factory for DomainObject output. Mixed-source adapters keep DB and API mapping in their respective modules. Renaming a mapping function to a generic helper or making it private does not change its responsibility.

A single-resource client whose upstream endpoint returns a list must enforce requested-ID match and cardinality; the repository must not select arbitrary `[0]`. A true collection operation returns a collection under its own contract.

**Schematic before:** repository `return mapper.toDomain(rawList[0])`. **After:** `client.findOneById(id)` enforces the provider response contract; `ResponseMapper.toProps(response)` shapes Props; repository adds the intended id, validates and constructs/returns the declared domain representation.

**Scope/path:** The Props-returning migration requirement in Review-Rule applies incrementally to new/modified API response mapping, not a blanket untouched-file migration. It specifies `api/{provider}/mapper`; the archived extract says `infrastructure/api/{provider}/mapper`. Verify the target tree and resolve the path conflict before declaring an exact new path.

Place provider-independent numeric parsing, string conversion and similar general transformations in the responsible shared Helper. Keep provider field semantics and response validation in the ResponseMapper; a generic helper must not hide provider workflow or duplicate an existing conversion contract.

**Evidence:** Response-to-Props mapper, repository identity/Factory owner, pure helper boundaries and requested-ID/cardinality validation for singular methods only.

**Sources:** `Review - Rule.md`, lines 297–321; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/27-gano-obsidian-review-rules.md.docx`, §OB-05 External API Repository & ResponseMapper.
<!-- endrule:OB-05-api -->

<!-- rule:S10 -->
## S10 — Make provider failures explicit and recoverable

**Applies when:** A provider request can time out, reject or return malformed success data.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R084`.

**Requirement:**

Check finite timeout/cancellation, provider transport/error contract, malformed-success handling, safe retry policy and real/mock branch behavior. A non-idempotent financial operation must not be blindly retried. Stable operation identity/reconciliation must cover ambiguous timeout or partial success. Do not collapse auth failure, timeout, 5xx or malformed payload into missing data.

Provider errors preserve safe operation context and the true code/message. Request rejection and successful-but-incomplete response are different failures. Tests must assert the correct environment branch/currency pair and absence of forbidden calls; a generic “throws” test cannot establish those details.

**Evidence:** Timeout/cancellation and distinct failure paths; inspect error translation, branch tests and operation-identity handling through their owning rules.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S10; `Review - Rule.md`, lines 648–661; `ECB_PROJECT_RULEBOOK.md`, ECB-R084, lines 2485–2518.
<!-- endrule:S10 -->

<!-- rule:OB-06-errors -->
## OB-06-errors — Preserve error semantics and field names

**Applies when:** Translating provider request, response-validation or field-level errors.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Separate request, response mapping and error translation. Name the actual invalid upstream field and operation; keep the provider's meaningful code/context without disclosing secret payloads. Do not return an unrelated error ID or the same copied buy/sell/last field for different financial meanings. An error wrapper needs a real contract rather than simply renaming the same call.

**Evidence:** Actual upstream cause/code, operation/context, real field names and safe serialization, including distinct financial field semantics.

**Sources:** `Review - Rule.md`, lines 326–340,387–393,648–652; `ECB_PROJECT_RULEBOOK.md`, ECB-R084, lines 2485–2518.
<!-- endrule:OB-06-errors -->

<!-- rule:ECB-R082 -->
## ECB-R082 — Check provider/subtype applicability before effects

**Applies when:** An external operation is limited to a provider, product, card or other Domain subtype.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Validate the expected provider/card/product subtype and relevant state before an external operation. Do not cast a generic Domain to a provider subtype just to satisfy the client. Distinguish missing provider settings from unsupported business operation; retain the approved error contract.

**Evidence:** Verified provider/subtype/state guard before effects and declared unsupported/missing-setting error behavior.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R082, lines 2432–2456.
<!-- endrule:ECB-R082 -->

<!-- rule:ECB-R085 -->
## ECB-R085 — Avoid avoidable remote N+1 work

**Applies when:** A flow makes repeated remote requests for multiple items.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Use an available provider batch/aggregate operation when it preserves the business contract. Otherwise bound concurrency and respect provider limits; do not fire unbounded requests or move provider I/O into a DB transaction. Preserve item identity and partial-failure handling.

**Evidence:** Available batch semantics or bounded concurrency, provider limits, item identity and partial-failure behavior.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R085, lines 2519–2545.
<!-- endrule:ECB-R085 -->

<!-- rule:API-RETRY -->
## API-RETRY — Define the provider retry and operation identity contract

**Applies when:** Provider calls with material effects, ambiguous retries or replay-sensitive behavior.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

For an effectful provider operation, verify the provider accepts a stable idempotency key or an equivalent operation-identity contract, how duplicate requests are answered, and what an ambiguous timeout means. Reuse the original operation identity on a permitted retry; do not generate a new key and create another charge. Distinguish rejected requests from unknown outcome, and preserve provider references for inquiry/reconciliation. Local unique constraints alone do not prove the remote effect is idempotent. Test the actual adapter/caller retry contract. This is separate from local atomicity in S5/S8; describe distinct evidence rather than counting one defect under aliases.

**Evidence:** Provider operation-key contract, duplicate/timeout/retry responses, stable references and actual adapter/caller recovery tests.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S5,S10; `ECB_PROJECT_RULEBOOK.md`, ECB-R088, lines 2607–2633; `ECB_PROJECT_RULEBOOK.md`, ECB-R089, lines 2634–2668; `ECB_PROJECT_RULEBOOK.md`, ECB-R114, lines 3345–3372.
<!-- endrule:API-RETRY -->
