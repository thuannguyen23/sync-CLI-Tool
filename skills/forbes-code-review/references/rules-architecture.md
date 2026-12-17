# Forbes rules: Architecture and source applicability

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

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

**Applies when:** Selecting an implementation pattern or claiming reuse in the agreed scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Inspect two or three closest implementations in the same bounded context, action and provider before selecting structure. Record the revision, exact path and relevant method, what is reusable, and known divergences. A matching filename or repeated old code is not proof of approval. Do not copy a transaction, security or provider defect merely to match a sibling.

**Evidence:** Revision, two or three closest relevant paths/symbols where available, reusable responsibility and divergences; explain when fewer relevant siblings exist.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R001, lines 54–80; `api-implementation.mdc`, lines 54–60; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S11.
<!-- endrule:ECB-R001 -->

<!-- rule:ECB-R002 -->
## ECB-R002 — Separate source authority from source format

**Applies when:** Interpreting specifications, rule sources, amendments or conflicts for this task.

**Source status:** Conflict-handling policy; the original compilation hierarchy is recorded, not adopted automatically.

**Aliases:** None.

**Requirement:**

Identify the designated business source and any confirmed amendment. A supplied compilation may propose a hierarchy; neither its timestamp nor the label “owner extract” establishes that it governs another attachment. When two applicable sources disagree materially, state both locators and the question to resolve. Follow the main skill authority procedure.

Accept the user's designated `spec.md`, document, spreadsheet, issue or task text independently of where it is hosted. Apply the [source-independence policy](authority.md); the absence of an optional Specs Repository, ADR, BDD or formal registry is not itself a missing business requirement or a rule violation.

**Evidence:** Designated source and exact locator/revision; scope of each applicable requirement and any unresolved contradiction.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R002, lines 81–111; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/23-source-of-truth-applicability.md.docx`, §Source precedence by decision type; Conflict handling.
<!-- endrule:ECB-R002 -->

<!-- rule:ECB-R003 -->
## ECB-R003 — Implement the requested business scope

**Applies when:** Determining requested behavior and the files or operations included in the change/audit.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R004`.

**Requirement:**

Trace each change to the requested endpoint/behavior. Include validation, errors, required dependencies, .http cases and relevant tests needed for that behavior. Do not create every CRUD operation when the request explicitly limits endpoints. Avoid unrelated cleanup, new wrappers, or deleting retained behavior under a refactor.

**Session clarification (user-confirmed coding conventions, 2026-12-17):**

Before adding a shared authentication method/factory, error class/response mechanism, helper, configuration export or abstraction, inspect an actual peer in the target operation family and show why existing capabilities cannot satisfy the requested behavior. A local endpoint change is not authority to change unrelated callers' semantics. Do not invent `Read`, `ResponseProps`, Catalog or similar naming families without a distinct contract and verified project vocabulary; neither these words nor type operations such as Omit/Pick are blanket prohibitions. If established behavior conflicts with the designated contract, identify the exact mismatch and smallest scoped remedy; reusing existing behavior does not make a known contract violation compliant.

**Evidence:** Requirement-to-change map, retained behavior and exact scope boundaries; account for validation, errors, request examples and tests.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R003, lines 112–135; `ECB_PROJECT_RULEBOOK.md`, ECB-R004, lines 136–161; `api-implementation.mdc`, lines 24–78; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S12.
<!-- endrule:ECB-R003 -->

<!-- rule:S1 -->
## S1 — Enforce inward dependency direction

**Applies when:** Tracing imports, runtime calls or composition across application, domain and infrastructure boundaries.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECBS-J5`; `UCA-005`; `GANO-R01`.

**Requirement:**

Domain/ValueObject and domain repository ports do not import Express, Prisma clients, axios/provider transport, concrete repository, controller, cron or middleware. UseCase/Service depend on framework-independent capabilities. Controllers or the verified entrypoint/composition owner construct concrete adapters and inject them. Include cron, webhook, CLI, factory/initializer and DIContainer roles where applicable; distinguish construction from business orchestration even when they share a directory. A provider port already established under `src/api` is not moved solely to satisfy a generic folder slogan. Adapter-local IDelegator/Table interfaces are not Domain ports merely because their names start with I; inspect which boundary their infrastructure types cross. Trace imports and actual call sites, not folder names alone.

**Schematic before:** `UseCase → MySQLDatabase.execute`. **After:** runtime calls follow `Controller → UseCase → Service → port-backed adapter`. Separately, the controller composition root constructs the concrete repository and injects it through its abstract IRepository capability. The strict service chain conflicts with the limited direct-adapter exception in ECB-R045; see DEC-BYPASS.

**Evidence:** Imports and actual call/DI path, including alternate entrypoints and inward consumers of each port.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S1; `Improvement_document_v1.xlsx`, Rules!C4:E10; `ECB_PROJECT_RULEBOOK.md`, ECB-R019, lines 537–576; `ECB_PROJECT_RULEBOOK.md`, ECB-R027, lines 761–788; `ECB_PROJECT_RULEBOOK.md`, ECB-R045, lines 1308–1339; `ECB_PROJECT_RULEBOOK.md`, ECB-R067, lines 1957–1984; `ECB_PROJECT_RULEBOOK.md`, ECB-R073, lines 2148–2178; `ECB_PROJECT_RULEBOOK.md`, ECB-R078, lines 2305–2330; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R01, lines 75–88.
<!-- endrule:S1 -->

<!-- rule:ECBS-J1 -->
## ECBS-J1 — Keep one coherent responsibility

**Applies when:** Assigning a class, method or module its architectural responsibility.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECBS-J6`; `ECB-R006`; `ECB-R042`; `GANO-R03`; `GANO-R12`.

**Requirement:**

Split classes by a concrete business, persistence or transport responsibility. Keep one domain source of truth for formulas. Do not create a Coordinator, Policy, DTO, generic plan or wrapper that merely renames an existing DomainObject operation. Apply the concrete wrapper/type test in [ECBS-G3-11](rules-coding.md#ecbs-g3-11--avoid-pass-through-wrappers-and-synonymous-types). In this project, logic means calculation, transformation or condition; assign its owner separately from fetching/persistence.

**Evidence:** One concrete responsibility per abstraction and the owner of each calculation, transformation, condition or effect.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §J1,J6; `Review - Rule.md`, lines 507–526; `ECB_PROJECT_RULEBOOK.md`, ECB-R006, lines 194–225; `ECB_PROJECT_RULEBOOK.md`, ECB-R042, lines 1227–1255; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R03, lines 102–117; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R06, lines 148–160; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R07, lines 161–173; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R12, lines 228–241.
<!-- endrule:ECBS-J1 -->

<!-- rule:ECBS-J2 -->
## ECBS-J2 — Use extension where a real variation exists

**Applies when:** An in-scope variation or extension design is introduced, changed or assessed; require an actual variation problem before prescribing abstraction.

**Source status:** Architectural guidance; broad original wording requires concrete applicability evidence.

**Aliases:** None.

**Requirement:**

Do not treat every `if` or provider distinction as evidence that a new abstraction is required. Check an actual extension/substitution problem and the approved provider/domain contract. Keep provider branching out of domain business algorithms. A stylistic polymorphism suggestion alone is not a material violation.

**Evidence:** Concrete extension/substitution need and approved variant contract; a branch keyword alone is insufficient.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §J2.
<!-- endrule:ECBS-J2 -->

<!-- rule:ECBS-J3 -->
## ECBS-J3 — Preserve substitution contracts

**Applies when:** Implementing, inheriting, substituting or mocking an abstract capability.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Implement the full declared repository/service contract, including absence, errors, input type, cardinality and side effects. Mock and real adapters obey the same contract. Do not narrow a subtype silently or return fake success for unsupported behavior.

**Evidence:** Expanded interface, all relevant implementations/callers and matching input, output, absence, error and effect semantics.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §J3; `ECB_PROJECT_RULEBOOK.md`, ECB-R074, lines 2179–2208; `ECB_PROJECT_RULEBOOK.md`, ECB-R086, lines 2546–2571.
<!-- endrule:ECBS-J3 -->

<!-- rule:ECBS-J4 -->
## ECBS-J4 — Inject the capabilities a service needs

**Applies when:** Choosing the abstract capabilities injected into a Service or application consumer.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Inject only the capability subset actually consumed. Use [ECBS-A10](rules-repository.md#ecbs-a10--keep-repository-ports-segregated-and-documented) for the canonical Query/Create/Update/Delete port layout and segregation contract. Lookup keys can be scalar when the method contract names that key; a domain operation should retain its DomainObject input when its behavior or context is needed. Interface segregation does not authorize replacing every Domain input with primitives.

**Evidence:** Consumer call sites and its injected narrow capabilities; justify Domain/VO versus scalar input by actual semantics.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §J4; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A10; `ECB_PROJECT_RULEBOOK.md`, ECB-R042, lines 1227–1255; `ECB_PROJECT_RULEBOOK.md`, ECB-R081, lines 2398–2431.
<!-- endrule:ECBS-J4 -->
