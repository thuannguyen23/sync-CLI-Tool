# Forbes rules: API Repository and client

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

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

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `APR-01`. **Aliases:** `ECB-R078`.

Use the established provider module for framework-independent outbound interface, client, mock client, transport types/constants and request builders; repository layer implements the adapter. Archive layout is `src/api/{domain}/{provider}/I{APIName}APIRepository.ts`, `client/{APIName}ApiClient.ts`, `Mock{APIName}ApiClient.ts`, `types/`, `constant/`, optional `parameter/`, with repository implementation under its existing Domain folder. Verify actual files and casing; do not invent missing exports.

Generic “all ports in Domain” guidance conflicts with the explicit provider-port layout. Preserve independent contracts and the verified existing location; a required relocation needs resolved authority. No provider client is used directly by Service/UseCase.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E'1; `ECB_PROJECT_RULEBOOK.md`, ECB-R078, lines 2305–2330.
<!-- endrule:ECBS-Ep1 -->

<!-- rule:ECBS-Ep2 -->
## ECBS-Ep2 — Keep the client private and configuration explicit

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `APR-01`. **Aliases:** `ECB-R079`; `ECB-R083`; `ECB-R086`.

Keep the concrete API client a private adapter field. Real/mock mode is deliberate, testable and cannot silently fall back to fake success in production. Environment choice occurs in one clear branch/composition seam; verify that the intended mode, provider, currency pair and forbidden client calls are enforced.

The repository supplement R1 requires injected config/client and forbids repository globals, while archive E'2 and Review-Rule allow repository environment selection. Do not falsely declare one location universally authoritative. Injection or an established provider factory is a valid design candidate only when it matches the resolved module contract. Store secrets in established configuration, not hardcoded credentials.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E'2; `rule_bổ_sung_từ_nhận_xét_về_repository_layer.md`, Rule 1, lines 12–84; `Review - Rule.md`, lines 345–357,436,459–462,659–661; `ECB_PROJECT_RULEBOOK.md`, ECB-R079, lines 2331–2369; `ECB_PROJECT_RULEBOOK.md`, ECB-R083, lines 2457–2484; `ECB_PROJECT_RULEBOOK.md`, ECB-R086, lines 2546–2571.
<!-- endrule:ECBS-Ep2 -->

<!-- rule:ECBS-Ep3 -->
## ECBS-Ep3 — Do not leak provider representations

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `APR-02`. **Aliases:** `ECB-R080`; `ECB-R081`.

Inputs represent the actual port operation: pass a Domain/VO when its behavior/context is needed; a named scalar lookup key is valid under an explicit lookup contract. The archive's blanket primitive-input prohibition conflicts with its own string-key example. Outputs are the declared DomainObject/ValueObject/domain RawDataType or explicit command result, never raw provider JSON. Do not flatten required domain context into unrelated primitives or leak an anonymous intermediate map/DTO upward.

**Schematic before:** Service imports axios response type; repository returns `response.data`. **After:** client owns transport response; mapper returns Domain Props; repository returns the port's domain raw/Entity contract.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/13-repository-rules.md.docx`, §E'3; `Review - Rule.md`, lines 326–340; `ECB_PROJECT_RULEBOOK.md`, ECB-R080, lines 2370–2397; `ECB_PROJECT_RULEBOOK.md`, ECB-R081, lines 2398–2431.
<!-- endrule:ECBS-Ep3 -->

<!-- rule:OB-05-api -->
## OB-05-api — Map provider response to Props; own identity in Repository

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `APR-02`. **Aliases:** None.

For new/modified mapping, introduce or use the provider-specific `APINameResponseMapper`: response → Domain Props only. It must not call API/DB, choose workflow, allocate identity, build RawDataType or construct the DomainObject. The Repository establishes identity and returns domain RawDataType, or invokes Factory for DomainObject output. Mixed-source adapters keep DB and API mapping in their respective modules. Renaming a mapping function to a generic helper or making it private does not change its responsibility.

A single-resource client whose upstream endpoint returns a list must enforce requested-ID match and cardinality; the repository must not select arbitrary `[0]`. A true collection operation returns a collection under its own contract.

**Schematic before:** repository `return mapper.toDomain(rawList[0])`. **After:** `client.findOneById(id)` enforces the provider response contract; `ResponseMapper.toProps(response)` shapes Props; repository adds the intended id, validates and constructs/returns the declared domain representation.

**Scope/path:** Review-Rule explicitly applies incrementally to new/modified mapping, not a blanket untouched-file migration. It specifies `api/{provider}/mapper`; the archived extract says `infrastructure/api/{provider}/mapper`. Verify the target tree and resolve the path conflict before declaring an exact new path.

**Sources:** `Review - Rule.md`, lines 297–321; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/27-gano-obsidian-review-rules.md.docx`, §OB-05 External API Repository & ResponseMapper.
<!-- endrule:OB-05-api -->

<!-- rule:S10 -->
## S10 — Make provider failures explicit and recoverable

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `APR-03`. **Aliases:** `ECB-R084`.

Check finite timeout/cancellation, provider transport/error contract, malformed-success handling, safe retry policy and real/mock branch behavior. A non-idempotent financial operation must not be blindly retried. Stable operation identity/reconciliation must cover ambiguous timeout or partial success. Do not collapse auth failure, timeout, 5xx or malformed payload into missing data.

Provider errors preserve safe operation context and the true code/message. Request rejection and successful-but-incomplete response are different failures. Tests must assert the correct environment branch/currency pair and absence of forbidden calls; a generic “throws” test cannot establish those details.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S10; `Review - Rule.md`, lines 648–661; `ECB_PROJECT_RULEBOOK.md`, ECB-R084, lines 2485–2518.
<!-- endrule:S10 -->

<!-- rule:OB-06-errors -->
## OB-06-errors — Preserve error semantics and field names

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `APR-03`. **Aliases:** None.

Separate request, response mapping and error translation. Name the actual invalid upstream field and operation; keep the provider's meaningful code/context without disclosing secret payloads. Do not return an unrelated error ID or the same copied buy/sell/last field for different financial meanings. An error wrapper needs a real contract rather than simply renaming the same call.

**Sources:** `Review - Rule.md`, lines 326–340,387–393,648–652; `ECB_PROJECT_RULEBOOK.md`, ECB-R084, lines 2485–2518.
<!-- endrule:OB-06-errors -->

<!-- rule:ECB-R082 -->
## ECB-R082 — Check provider/subtype applicability before effects

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `APR-02`. **Aliases:** None.

Validate the expected provider/card/product subtype and relevant state before an external operation. Do not cast a generic Domain to a provider subtype just to satisfy the client. Distinguish missing provider settings from unsupported business operation; retain the approved error contract.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R082, lines 2432–2456.
<!-- endrule:ECB-R082 -->

<!-- rule:ECB-R085 -->
## ECB-R085 — Avoid avoidable remote N+1 work

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `APR-01`. **Aliases:** None.

Use an available provider batch/aggregate operation when it preserves the business contract. Otherwise bound concurrency and respect provider limits; do not fire unbounded requests or move provider I/O into a DB transaction. Preserve item identity and partial-failure handling.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R085, lines 2519–2545.
<!-- endrule:ECB-R085 -->

<!-- rule:API-RETRY -->
## API-RETRY — Define the provider retry and operation identity contract

**Applies when:** Provider calls with material effects, ambiguous retries or replay-sensitive behavior.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `APR-04`. **Aliases:** None.

For an effectful provider operation, verify the provider accepts a stable idempotency key or an equivalent operation-identity contract, how duplicate requests are answered, and what an ambiguous timeout means. Reuse the original operation identity on a permitted retry; do not generate a new key and create another charge. Distinguish rejected requests from unknown outcome, and preserve provider references for inquiry/reconciliation. Local unique constraints alone do not prove the remote effect is idempotent. Test the actual adapter/caller retry contract. This is separate from local atomicity in S5/S8; describe distinct evidence rather than counting one defect under aliases.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S5,S10; `ECB_PROJECT_RULEBOOK.md`, ECB-R088, lines 2607–2633; `ECB_PROJECT_RULEBOOK.md`, ECB-R089, lines 2634–2668; `ECB_PROJECT_RULEBOOK.md`, ECB-R114, lines 3345–3372.
<!-- endrule:API-RETRY -->
