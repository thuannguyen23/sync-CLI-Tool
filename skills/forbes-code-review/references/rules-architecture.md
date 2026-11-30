# Forbes rules: Architecture and source applicability

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECB-R001` — Verify the closest relevant pattern
- `ECB-R002` — Separate source authority from source format
- `ECB-R003` — Implement the requested business scope
- `S1` — Enforce inward dependency direction
- `ECBS-J1` — Keep one coherent responsibility
- `ECBS-J2` — Use extension where a real variation exists
- `ECBS-J3` — Preserve substitution contracts
- `ECBS-J4` — Inject the capabilities a service needs

<!-- rule:ECB-R001 -->
## ECB-R001 — Verify the closest relevant pattern

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-05`. **Aliases:** None.

Inspect two or three closest implementations in the same bounded context, action and provider before selecting structure. Record the revision, exact path and relevant method, what is reusable, and known divergences. A matching filename or repeated old code is not proof of approval. Do not copy a transaction, security or provider defect merely to match a sibling.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R001, lines 54–80; `api-implementation.mdc`, lines 54–60; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S11.
<!-- endrule:ECB-R001 -->

<!-- rule:ECB-R002 -->
## ECB-R002 — Separate source authority from source format

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Conflict-handling policy; the original compilation hierarchy is recorded, not adopted automatically.

**Default primary review criterion:** `UCA-05`. **Aliases:** None.

Identify the designated business source and any confirmed amendment. A supplied compilation may propose a hierarchy; neither its timestamp nor the label “owner extract” establishes that it governs another attachment. When two applicable sources disagree materially, state both locators and the question to resolve. Follow the main skill authority procedure.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R002, lines 81–111; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/23-source-of-truth-applicability.md.docx`, §Source precedence by decision type; Conflict handling.
<!-- endrule:ECB-R002 -->

<!-- rule:ECB-R003 -->
## ECB-R003 — Implement the requested business scope

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-03`. **Aliases:** `ECB-R004`.

Trace each change to the requested endpoint/behavior. Include validation, errors, required dependencies, .http cases and relevant tests needed for that behavior. Do not create every CRUD operation when the request explicitly limits endpoints. Avoid unrelated cleanup, new wrappers, or deleting retained behavior under a refactor.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R003, lines 112–135; `ECB_PROJECT_RULEBOOK.md`, ECB-R004, lines 136–161; `api-implementation.mdc`, lines 24–78; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S12.
<!-- endrule:ECB-R003 -->

<!-- rule:S1 -->
## S1 — Enforce inward dependency direction

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `IRP-02`. **Aliases:** `ECBS-J5`; `UCA-005`; `GANO-R01`.

Domain/ValueObject and domain repository ports do not import Express, Prisma clients, axios/provider transport, concrete repository, controller, cron or middleware. UseCase/Service depend on framework-independent capabilities. Controllers or the verified entrypoint/composition owner construct concrete adapters and inject them. Include cron, webhook, CLI, factory/initializer and DIContainer roles where applicable; distinguish construction from business orchestration even when they share a directory. A provider port already established under `src/api` is not moved solely to satisfy a generic folder slogan. Adapter-local IDelegator/Table interfaces are not Domain ports merely because their names start with I; inspect which boundary their infrastructure types cross. Trace imports and actual call sites, not folder names alone.

**Schematic before:** `UseCase → MySQLDatabase.execute`. **After:** runtime calls follow `Controller → UseCase → Service → port-backed adapter`. Separately, the controller composition root constructs the concrete repository and injects it through its abstract IRepository capability. The strict service chain conflicts with the limited direct-adapter exception in ECB-R045; see DEC-BYPASS.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S1; `Improvement_document_v1.xlsx`, Rules!C4:E10; `ECB_PROJECT_RULEBOOK.md`, ECB-R019, lines 537–576; `ECB_PROJECT_RULEBOOK.md`, ECB-R027, lines 761–788; `ECB_PROJECT_RULEBOOK.md`, ECB-R045, lines 1308–1339; `ECB_PROJECT_RULEBOOK.md`, ECB-R067, lines 1957–1984; `ECB_PROJECT_RULEBOOK.md`, ECB-R073, lines 2148–2178; `ECB_PROJECT_RULEBOOK.md`, ECB-R078, lines 2305–2330; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R01, lines 75–88.
<!-- endrule:S1 -->

<!-- rule:ECBS-J1 -->
## ECBS-J1 — Keep one coherent responsibility

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-03`. **Aliases:** `ECBS-J6`; `ECB-R006`; `ECB-R042`; `GANO-R03`; `GANO-R12`.

Split classes by a concrete business, persistence or transport responsibility. Keep one domain source of truth for formulas. Do not create a Coordinator, Policy, DTO, generic plan or wrapper that merely renames an existing DomainObject operation. A real abstraction needs a distinct contract, behavior, error boundary, reuse, override or test seam.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §J1,J6; `Review - Rule.md`, lines 517–526; `ECB_PROJECT_RULEBOOK.md`, ECB-R006, lines 194–225; `ECB_PROJECT_RULEBOOK.md`, ECB-R042, lines 1227–1255; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R03, lines 102–117; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R06, lines 148–160; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R07, lines 161–173; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R12, lines 228–241.
<!-- endrule:ECBS-J1 -->

<!-- rule:ECBS-J2 -->
## ECBS-J2 — Use extension where a real variation exists

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Architectural guidance; broad original wording requires concrete applicability evidence.

**Default primary review criterion:** `TST-03`. **Aliases:** None.

Do not treat every `if` or provider distinction as evidence that a new abstraction is required. Check an actual extension/substitution problem and the approved provider/domain contract. Keep provider branching out of domain business algorithms. A stylistic polymorphism suggestion alone is not a material violation.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §J2.
<!-- endrule:ECBS-J2 -->

<!-- rule:ECBS-J3 -->
## ECBS-J3 — Preserve substitution contracts

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `IRP-01`. **Aliases:** None.

Implement the full declared repository/service contract, including absence, errors, input type, cardinality and side effects. Mock and real adapters obey the same contract. Do not narrow a subtype silently or return fake success for unsupported behavior.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §J3; `ECB_PROJECT_RULEBOOK.md`, ECB-R074, lines 2179–2208; `ECB_PROJECT_RULEBOOK.md`, ECB-R086, lines 2546–2571.
<!-- endrule:ECBS-J3 -->

<!-- rule:ECBS-J4 -->
## ECBS-J4 — Inject the capabilities a service needs

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `IRP-01`. **Aliases:** None.

Split Query/Create/Update/Delete repository capabilities and inject the required subset. Lookup keys can be scalar when the method contract names that key; a domain operation should retain its DomainObject input when its behavior or context is needed. Interface segregation does not authorize replacing every Domain input with primitives.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §J4; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A10; `ECB_PROJECT_RULEBOOK.md`, ECB-R042, lines 1227–1255; `ECB_PROJECT_RULEBOOK.md`, ECB-R081, lines 2398–2431.
<!-- endrule:ECBS-J4 -->
