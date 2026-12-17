# Forbes rules: Coding and imports

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-G3-1` — Use guard clauses instead of else
- `ECBS-G3-2` — Do not use Partial to erase the domain contract
- `ECBS-G3-3` — Do not hide type errors with as never
- `ECBS-G3-5` — Use exact domain vocabulary and meaningful names
- `ECBS-G3-6` — Name methods by their actual operation
- `ECBS-G3-7` — Do not reconstruct domain behavior from props
- `ECBS-G3-8` — Distinguish an absent key from an undefined value
- `ECBS-G3-9` — Use distinct, stable, semantically correct errors
- `ECBS-G3-10` — Make semantic processing stages readable
- `ECBS-G3-11` — Avoid pass-through wrappers and synonymous types
- `ECBS-G3-12` — Keep domain enum values exact and boundary-mapped
- `ECBS-G3-13` — Reuse established date behavior
- `ECBS-H1` — Preserve explicit import groups and ordering
- `ECBS-H2` — Verify supported import resolution before choosing style
- `ECBS-H3` — Sort applicable enum keys without changing values
- `ECB-R017` — Name and reuse meaningful constants
- `ECB-R100` — Keep type conversion at real boundaries
- `ECB-R105` — Keep names and exact paths consistent
- `ECB-R106` — Remove debug and dead implementation

<!-- rule:ECBS-G3-1 -->
## ECBS-G3-1 — Use guard clauses instead of else

**Applies when:** A scoped method contains or introduces conditional control flow.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R102`.

**Requirement:**

Do not introduce else/else-if chains under the explicit coding convention. Use early-return/guard clauses while preserving business sequence, error precedence and cleanup. Do not “fix” the keyword by moving a forbidden business branch into another layer without changing its owner.

**Evidence:** Guard/early-return structure with preserved sequencing, error precedence, cleanup and correct logic owner.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-1; `coding-guidelines.mdc`, lines 18–20; `ECB_PROJECT_RULEBOOK.md`, ECB-R102, lines 3007–3033.
<!-- endrule:ECBS-G3-1 -->

<!-- rule:ECBS-G3-2 -->
## ECBS-G3-2 — Do not use Partial to erase the domain contract

**Applies when:** Defining production/test types or fixtures with required fields.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R101`.

**Requirement:**

Do not introduce `Partial<T>`, including in tests, to bypass required fields. Construct the actual valid type via established factories or define the deliberately different input shape. Prefer a type operation for a genuine subset over a redundant synonymous exported type, where that operation preserves requiredness and meaning.

**Evidence:** Actual complete type/factory or deliberately distinct subset contract; no Partial escape from requiredness.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-2; `coding-guidelines.mdc`, lines 78–80; `Review - Rule.md`, lines 517–526; `ECB_PROJECT_RULEBOOK.md`, ECB-R101, lines 2980–3006.
<!-- endrule:ECBS-G3-2 -->

<!-- rule:ECBS-G3-3 -->
## ECBS-G3-3 — Do not hide type errors with as never

**Applies when:** Type assertions occur in production or test code.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

No `as never` escape hatch in production or tests. Correct the declared contract, test double or boundary conversion; do not silence an incompatibility by a cast. Do not replace it with any/double assertions that hide the same defect.

**Evidence:** Assertions and underlying contract/test-double compatibility; no as never or equivalent cast concealing the defect.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-3; `coding-guidelines.mdc`, lines 84–86.
<!-- endrule:ECBS-G3-3 -->

<!-- rule:ECBS-G3-5 -->
## ECBS-G3-5 — Use exact domain vocabulary and meaningful names

**Applies when:** Naming variables, collections or financial values in the agreed scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-01`; `ECB-R009`; `ECB-R015`; `ECB-R016`; `ECB-R018`; `GANO-R20`; `GANO-R22`.

**Requirement:**

Name a single value after its Domain/type in lower camel case and expose cardinality in its name. Use noun/object first with later qualifiers for state/data form under the explicit source convention; plural for collections. A raw variable keeps its Domain noun without a `Raw` or `RawData` suffix; type annotations and `find...`/`findRaw...` methods express the representation. Qualify only when multiple same-domain values require distinction. Prefer the exact Forbes Domain vocabulary over generic aliases that hide the business meaning; names quoted in upstream review cases are not verified Forbes classes. Financial names expose amount/rate/units, provenance, time and sign rather than generic total/value.

Review-Rule's applicantSavingsAccount/beneficiarySavingsAccount examples conflict with its noun-first prose; record that ambiguity when deciding exact renamed forms.

**Evidence:** Actual Domain/type/cardinality vocabulary, object-first qualifiers and distinct amount/rate/unit/time/provenance meanings.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-5; `Review - Rule.md`, lines 7–12,586–605; `Coding_Rules_Backend.md`, lines 5–20; `ECB_PROJECT_RULEBOOK.md`, ECB-R009, lines 274–297; `ECB_PROJECT_RULEBOOK.md`, ECB-R015, lines 438–461; `ECB_PROJECT_RULEBOOK.md`, ECB-R016, lines 462–485; `ECB_PROJECT_RULEBOOK.md`, ECB-R018, lines 511–536; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R20, lines 346–362; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R22, lines 379–396.
<!-- endrule:ECBS-G3-5 -->

<!-- rule:ECBS-G3-6 -->
## ECBS-G3-6 — Name methods by their actual operation

**Applies when:** Naming a function/method or defining an intent-dependent API contract.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R008`; `GANO-R23`; `GANO-R24`.

**Requirement:**

Begin function names with a meaningful verb; preserve Domain+Action UseCase names. Query names expose cardinality/criteria; build/create, find/filter/collect and operation completion names have their defined meanings. Avoid flag-dependent API methods that silently change the business intent; use explicit intent methods or a meaningful discriminated contract. Do not use setter-like or generic verbs to hide a business action.

**Evidence:** Meaningful verb, actual input/effect/result and explicit intent method or discriminated contract for different business meanings.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-6; `coding-guidelines.mdc`, lines 48–50; `Review - Rule.md`, lines 102–130,499–501; `ECB_PROJECT_RULEBOOK.md`, ECB-R008, lines 250–273; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R23, lines 397–413; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R24, lines 414–428.
<!-- endrule:ECBS-G3-6 -->

<!-- rule:ECBS-G3-7 -->
## ECBS-G3-7 — Do not reconstruct domain behavior from props

**Applies when:** Accessing Entity props/getters in Domain code or callers.

**Source status:** Algorithm ownership enforceable; ordinary getter-use convention has an explicit source conflict.

**Aliases:** `ECB-R052`; `GANO-R25`.

**Requirement:**

Apply the behavior-ownership rule [ECBS-A3](rules-domain.md#ecbs-a3--own-algorithms-in-the-appropriate-domain) when props access reconstructs a Domain decision. No tiny getter per ordinary property solely to avoid getProps.

**Conflict:** coding-guidelines/archive G3-7 allow getProps only for passing data to another Domain/infrastructure; rulebook R052 and curated R25 prefer getProps for regular Entity properties. Domain behavior ownership remains clear, but a blanket ban on ordinary props access is unresolved when both apply. Do not declare the conflict solved merely by saying a newer source wins.

**Evidence:** Behavior ownership under ECBS-A3, genuine data-transfer/ordinary-access purpose and any applicable getter-policy conflict.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-7; `coding-guidelines.mdc`, lines 60–62; `ECB_PROJECT_RULEBOOK.md`, ECB-R052, lines 1517–1543; `ECB_PROJECT_RULEBOOK.md`, ECB-R053, lines 1544–1569; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R25, lines 429–441.
<!-- endrule:ECBS-G3-7 -->

<!-- rule:ECBS-G3-8 -->
## ECBS-G3-8 — Distinguish an absent key from an undefined value

**Applies when:** Declaring optional properties/arguments or serializing absent/undefined values.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R065`; `GANO-R35`.

**Requirement:**

Use `property: T | undefined` when the contract requires the key to be present with a possibly undefined value; use `property?: T` only when absence itself is permitted. Do not add optional method arguments without a concrete need. Preserve runtime/schema/serialization behavior and provide complete test fixtures for required-present keys.

**Evidence:** Required-present versus absent contract, runtime/schema behavior and complete fixtures.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-8; `coding-guidelines.mdc`, lines 42–44,118–123; `ECB_PROJECT_RULEBOOK.md`, ECB-R065, lines 1879–1910; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R35, lines 579–594.
<!-- endrule:ECBS-G3-8 -->

<!-- rule:ECBS-G3-9 -->
## ECBS-G3-9 — Use distinct, stable, semantically correct errors

**Applies when:** Defining, translating or assigning application error IDs/statuses.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R093`.

**Requirement:**

Use the error ID for the actual cause, not a copied neighboring error or generic fallback. Client/request errors and infrastructure/system errors have different contracts; do not assume every error must be 400/500 without the endpoint's declared semantics. New numeric codes follow the existing domain sequence and stay unique; never renumber deployed IDs for formatting. Preserve safe error context without leaking payloads.

**Session clarification (user-confirmed coding conventions, 2026-12-17):**

Reuse the established error ID/class/factory and response translation when they express the actual cause. A new error class or global response/authentication mechanism needs evidence of necessity, not merely a desire to normalize one endpoint. Messages must reflect current configured values: when thresholds become configurable, replace stale hardcoded numbers through the existing message-parameter mechanism or accurate threshold-independent wording. Add a regression using non-default configuration; assert message and code, not just rejection.

**Evidence:** Actual cause, stable unique code/sequence, client/system meaning and safe context under the endpoint contract.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-9; `ECB_PROJECT_RULEBOOK.md`, ECB-R093, lines 2753–2780; `ECB_PROJECT_RULEBOOK.md`, ECB-R094, lines 2781–2811.
<!-- endrule:ECBS-G3-9 -->

<!-- rule:ECBS-G3-10 -->
## ECBS-G3-10 — Make semantic processing stages readable

**Applies when:** Structuring method processing stages or maintaining comments.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-06-structure`; `GANO-R27`.

**Requirement:**

Keep related preparation, main processing and post-processing physically adjacent and separated by meaningful blank lines. Preprocessing holds guards, normalization, parameter construction and required value extraction; the main block holds the purpose-defining query/command/API request/Domain operation; postprocessing holds mapping, result validation and return. Comments explain business reasons, constraints and contracts, not placeholders or a restatement of each expression. Remove completed `Add Validation` placeholders; move genuinely outstanding work with unclear completion criteria to a traceable task. Do not mix unrelated logic under an old comment after a refactor.

**Session clarification (user-confirmed coding conventions, 2026-12-17):**

Match representative peers for spacing between Props fields/groups, class members and functional blocks. Remove trailing whitespace and redundant consecutive blank lines in touched code; do not reformat unrelated files. A passing linter alone does not prove these peer conventions were checked.

**Evidence:** Preparation/main/postprocessing boundaries and comments explaining actual reasons, constraints or contracts without placeholders.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-10; `Review - Rule.md`, lines 531–548; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R27, lines 457–471.
<!-- endrule:ECBS-G3-10 -->

<!-- rule:ECBS-G3-11 -->
## ECBS-G3-11 — Avoid pass-through wrappers and synonymous types

**Applies when:** Introducing or assessing wrappers, extracted methods or new named/exported types.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-06-wrappers`.

**Requirement:**

A new wrapper needs a distinct contract, meaningful domain name, error boundary, reuse, override or test seam. Private/public visibility alone does not create a responsibility. Do not add a generic helper that merely renames a mapper/API call or export a new type synonymous with an existing one. Preserve an intentional typed port even when its implementation delegates one call; its abstraction is the contract. A new named type needs independent semantics, invariants, validation, a security boundary or a reused contract. For a construction-only subset, first consider an existing type operation or method-local shape instead of another exported type.

**Evidence:** Independent semantics/invariants/validation/boundary/reuse/override/test seam, or reuse of an adequate existing/local type.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-11; `Review - Rule.md`, lines 517–526.
<!-- endrule:ECBS-G3-11 -->

<!-- rule:ECBS-G3-12 -->
## ECBS-G3-12 — Keep domain enum values exact and boundary-mapped

**Applies when:** Defining Domain string enums or mapping external/legacy enum representations.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-06-enums`; `GANO-R34`.

**Requirement:**

For new domain string enums under the source convention, key and value match exactly. Map provider-specific/external formats at the adapter boundary. Validate enum/category values in the Domain schema, not merely as arbitrary strings. Stable persisted/API numeric or legacy values are not silently renamed or migrated to satisfy a formatting example.

**Evidence:** Exact new key/value spelling/case, schema validation, boundary mapping and preservation of deployed values.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-12; `Review - Rule.md`, lines 479–492; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R34, lines 564–578.
<!-- endrule:ECBS-G3-12 -->

<!-- rule:ECBS-G3-13 -->
## ECBS-G3-13 — Reuse established date behavior

**Applies when:** Parsing, formatting, extracting or calculating date/time business values.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-06-dates`.

**Requirement:**

Use the existing date helper/time ValueObjects for date manipulation and business time semantics; do not scatter formatting/time calculations or duplicate a helper solely because a source calls it `dateHelper`. Verify actual export/path, timezone and boundary meaning at the target revision. A Date.now default in a training screenshot is not a required business timestamp source.

**Evidence:** Actual shared helper/time ValueObject exports, timezone and boundary semantics; justify shared extension where needed.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-13; `Review - Rule.md`, lines 228–229.
<!-- endrule:ECBS-G3-13 -->

<!-- rule:ECBS-H1 -->
## ECBS-H1 — Preserve explicit import groups and ordering

**Applies when:** Adding or assessing imports and test mock placement.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R104`.

**Requirement:**

Use only groups that exist, with the project comments: external packages, Error, Helper, Middleware, Type, Constant, UseCase, Service, IRepository, Repository, DomainObject, with the applicable repository MySQL/Firestore/Mapper groups. Keep Factory immediately after its Entity; Policy in the Domain group. Source guidance puts `jest.mock` before affected imports, with the actual framework/import hoisting constraints verified. Named/default import ordering and `each` priority follow the applicable source convention.

**Unresolved details:** archive H1 sorts class names, import-guidelines sorts module paths; repository E1's Mapper placement prose conflicts with its displayed list. Do not mark two incompatible orders as simultaneously required. Identify the exact affected convention and module configuration; avoid unrelated source-wide reorder churn.

**Evidence:** Applicable group labels, Factory/Entity adjacency and resolved sort/hoisting convention for the target module.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/16-import-rules.md.docx`, §H1; `import-guidelines.mdc`, lines 13–43,139–159; `ECB_PROJECT_RULEBOOK.md`, ECB-R104, lines 3058–3092.
<!-- endrule:ECBS-H1 -->

<!-- rule:ECBS-H2 -->
## ECBS-H2 — Verify supported import resolution before choosing style

**Applies when:** Import resolution or path style is inspected in scope; apply actual compiler, test, lint and runtime configuration.

**Source status:** Material style/configuration conflict; compatibility must be evidenced at the target revision.

**Aliases:** None.

**Requirement:**

`import-guidelines.mdc` mandates relative paths and says @/ is not configured; its example nevertheless uses aliases. `Review - Rule.md` recommends absolute imports by default but requires compiler/test/lint/runtime resolution first and forbids unilateral aliases in an unconfigured repository. This is unresolved source text, not automatic permission to choose the newest style.

Inspect tsconfig, test resolver, build/runtime and actual affected siblings. A configured baseUrl import such as `domain/...` is not the same as `@/...`. Preserve working resolution; do not invent aliases or bulk-rewrite unrelated files.

**Evidence:** Compiler, test, lint and runtime resolution plus current module/source policy; distinguish baseUrl imports from @ aliases.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/16-import-rules.md.docx`, §H2; `import-guidelines.mdc`, lines 49–72,81–130; `Review - Rule.md`, lines 621–636.
<!-- endrule:ECBS-H2 -->

<!-- rule:ECBS-H3 -->
## ECBS-H3 — Sort applicable enum keys without changing values

**Applies when:** Ordering enum/ErrorId keys under the applicable project convention.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Apply the stated alphabetic enum-key ordering where the domain convention requires it, including ErrorId keys. Preserve stable numeric/string values and business-ordered sequences. Sorting source keys does not authorize reassigning persisted/API codes. Resolve a concrete ordered-domain contract before treating source order as purely cosmetic.

**Evidence:** Key order and unchanged persisted/API values; identify any business-defined order that must be retained.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/16-import-rules.md.docx`, §H3; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G3-9.
<!-- endrule:ECBS-H3 -->

<!-- rule:ECB-R017 -->
## ECB-R017 — Name and reuse meaningful constants

**Applies when:** Using domain constants, thresholds, status/role/currency values or time/amount limits.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R103`; `ECBS-G3-4`.

**Requirement:**

A constant name includes domain meaning and units, e.g. amount/seconds/currency, where needed. Reuse existing constants/status/role/currency/route limits; do not hardcode a domain threshold or magic string in another layer. Do not promote a feature-specific BTC threshold or one review's min/max values to a global rule. Verify constant path/export rather than copying conflicting path examples.

**Session clarification (user-confirmed coding conventions, 2026-12-17):**

Distinguish reusable business configuration from a technical constraint local to a validator or storage adapter. Do not export a single-use implementation detail from business config merely to avoid an explained local literal. Conversely, do not inline a reused business threshold or duplicate an existing constant. Place the value at its actual responsibility and document units/storage meaning where needed; frequency of use alone does not decide the boundary.

**Evidence:** Verified constant exports and semantic units; actual spec for thresholds rather than a feature-specific historical example.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R017, lines 486–510; `ECB_PROJECT_RULEBOOK.md`, ECB-R103, lines 3034–3057; `coding-guidelines.mdc`, lines 24–32; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/99-original-skill-verbatim.md.docx`, §G3-4.
<!-- endrule:ECB-R017 -->

<!-- rule:ECB-R100 -->
## ECB-R100 — Keep type conversion at real boundaries

**Applies when:** Converting unknown data, satisfying abstract methods or changing types at a boundary.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `GANO-R36`.

**Requirement:**

Do not introduce any, broad casts or double assertions to hide mismatched contracts. Map and validate unknown provider/DB input at its boundary into explicit types; after a typed mapper, remove redundant casts. Implement actual base-class abstract methods and avoid unnecessary inherited-method/constructor duplication.

**Evidence:** Typed/validated conversion, compatible contracts and genuine required overrides without broad casts or redundant inheritance wrappers.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R100, lines 2956–2979; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R36, lines 595–610; `coding-guidelines.mdc`, lines 36–38; `api-implementation.mdc`, lines 72–78.
<!-- endrule:ECB-R100 -->

<!-- rule:ECB-R105 -->
## ECB-R105 — Keep names and exact paths consistent

**Applies when:** Defining, locating, importing or proposing a scoped class/type/schema/initializer file.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Class, filename, folder casing and import path must agree with the target tree and established Domain vocabulary. Enumerate the exact touched/new paths; generic templates are not evidence that the file exists. Place type/schema/initializer files under the applicable resolved convention; workbook path suggestions marked inferred are not customer approvals.

**Evidence:** Exact case-sensitive path, class/export name and applicable target-tree convention; label proposed paths NEW.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R105, lines 3093–3116; `domain-implementation-template.mdc`; `Improvement_document_v1.xlsx`, Rules!E16,E20.
<!-- endrule:ECB-R105 -->

<!-- rule:ECB-R106 -->
## ECB-R106 — Remove debug and dead implementation

**Applies when:** Changing or auditing debug/dead/commented implementation and wiring.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Remove debug output, dead code, obsolete commented implementation and orphan wiring introduced or exposed by the change. Keep meaningful business-reason comments. Do not delete retained behavior or unrelated files under a cleanup label; demonstrate caller/migration impact where removal changes behavior.

**Evidence:** No scoped debug/dead/orphan implementation; caller/migration evidence before removing retained behavior.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R106, lines 3117–3142; `coding-guidelines.mdc`, lines 146–147.
<!-- endrule:ECB-R106 -->
