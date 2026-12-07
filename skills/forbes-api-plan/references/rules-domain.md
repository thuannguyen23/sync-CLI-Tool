# Forbes rules: Domain, Factory and collection

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-A1` — Represent Entity identity and complete types
- `ECBS-A2` — Put static construction in Factory
- `ECBS-A3` — Own algorithms in the appropriate Domain
- `ECBS-A4` — Validate creation; distinguish existing-state behavior
- `ECBS-A5` — Keep complete, immutable, valid state
- `OB-02-errors` — Separate contextual errors from invariant failures
- `ECBS-A6` — Validate structured identifiers centrally
- `ECBS-A7` — Expose business predicates, not raw status decisions
- `ECBS-A8` — Use first-class collections and semantic verbs
- `ECBS-A9` — Use one positive equality predicate
- `ECBS-A11` — Name transitions by their business event
- `ECBS-B1` — Keep predicate and assertion contracts distinct
- `ECB-R054` — Choose method syntax for real override behavior
- `ECB-R062` — Use a composite only for its real domain behavior

<!-- rule:ECBS-A1 -->
## ECBS-A1 — Represent Entity identity and complete types

**Applies when:** An Entity, its identity, Props/raw type, Factory or schema is in scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `DOM-001`; `ECB-R047`; `ECB-R048`; `ECB-R049`; `ECB-R056`.

**Requirement:**

Identify the actual Entity family, identity, Props/raw contract, Factory and persistence capability. Use the existing standalone/base/subtype structure; neither supplied project has one universal Entity superclass or getter set. Common id+props/getId/getProps shapes are not grounds to invent a base class, getter or literal id field: Forbes SavingsAccount raw data uses `{accountNumber, props}`. Follow the applicable construction and complete-type requirements without fabricating an unused repository/collection for a ValueObject or nonpersisted result.

The local `.type.ts` may define or reexport Props, RawDataType and runtime PropsFormat/Joi schemas. Follow relevant package exports at the lockfile-resolved ref and local extensions before claiming a schema is missing or complete. Validate meaningful constraints and identity under the actual schema; do not mirror an entire persistence relation graph into one Entity. See [profiles](project-scope.md) for source locators and limits.

**Evidence:** Actual Entity family and complete local/locked-package types, runtime schema, identity and relevant extensions at the task ref.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A1; `domain-objects-layer.mdc`, required-files/implementation-pattern/domain-object-validation; `05 Domain Object.pptx`, slides 5,8–9,13–16; `ECB_PROJECT_RULEBOOK.md`, ECB-R047, lines 1370–1405; `ECB_PROJECT_RULEBOOK.md`, ECB-R048, lines 1406–1427; `ECB_PROJECT_RULEBOOK.md`, ECB-R049, lines 1428–1456; `ECB_PROJECT_RULEBOOK.md`, ECB-R056, lines 1633–1663.
<!-- endrule:ECBS-A1 -->

<!-- rule:ECBS-A2 -->
## ECBS-A2 — Put static construction in Factory

**Applies when:** Adding or inspecting static methods on Entities, collections or Factories.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Do not add static business/utility methods to Entity or first-class collection. Factory owns static validate/create entry points. Instance behavior belongs to the instance whose state/rules it uses. This does not prohibit static Factory methods required by the three-file pattern.

**Evidence:** Static method owner and construction versus instance-business purpose.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A2.
<!-- endrule:ECBS-A2 -->

<!-- rule:ECBS-A3 -->
## ECBS-A3 — Own algorithms in the appropriate Domain

**Applies when:** An operation calculates, transforms or decides using Domain state.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `DOM-012`; `ECB-R053`; `ECB-R055`; `ECB-R063`; `GANO-R06`.

**Requirement:**

Entity behavior uses its own state; a first-class collection owns algorithms over its items. Do not process a foreign collection or reimplement another Domain's calculation through raw props. Ordinary scalar inputs, equality and an instance operation accepting another Domain are explicitly present in Review-Rule. For the latter, require one additional operation with a clear returned target Domain; this scope conflicts with archive A3's blanket “only this.props/this.items” language. A caller that extracts props to make the same state decision is still leaking the algorithm.

**Schematic before:** `UseCase` filters a Domain collection by raw status and sums financial values. **After:** the owning collection returns the permitted subset and domain-defined sum through named behavior.

**Evidence:** Owning instance/collection, inputs and caller behavior; identify any affected foreign-Domain responsibility conflict.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A3; `Review - Rule.md`, lines 52–79; `ECB_PROJECT_RULEBOOK.md`, ECB-R053, lines 1544–1569; `ECB_PROJECT_RULEBOOK.md`, ECB-R055, lines 1606–1632; `ECB_PROJECT_RULEBOOK.md`, ECB-R063, lines 1825–1853; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R04, lines 118–131; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R06, lines 148–160.
<!-- endrule:ECBS-A3 -->

<!-- rule:ECBS-A4 -->
## ECBS-A4 — Validate creation; distinguish existing-state behavior

**Applies when:** Constructing an Entity, defining Factory defaults or transforming an existing Entity.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `DOM-008`; `OB-02-factory`; `ECB-R061`; `GANO-R05`.

**Requirement:**

Factory exposes static validation and creation, validates before constructing, and owns defaults for `createDefault` rather than being a pass-through. Construct complete instances; do not scatter `new Entity` through Services, repositories and UseCases. Preserve the applicable Factory error format: `Creation of {Domain} is rejected. The reason is ...`.

Same-identity state transformation belongs to the Entity and returns a new validated instance. Review-Rule forbids Factory logic over an existing Entity, while rulebook R061 and curated R05 place derived/new-entity creation in Factory. For distinct successor identity, document the identity and resolved business design; do not pretend this conflict has a global priority rule.

**Forbes construction schemas:** `Review - Rule.md` explicitly requires `{DomainObjectName}PropsFormat` to validate the `id` supplied to the Factory, following `UserPropsFormat`; do not introduce an isolated incompatible format for one Domain. When a parent nests child Props without the child identity, derive the child schema by omitting only `id` from the child `PropsFormat`; do not redeclare the child field validations. Inspect the actual Factory and any locked schema reexports. A raw identity named `accountNumber` does not require renaming its public contract to `id`: distinguish the raw representation from the Factory validation input. A different existing implementation is evidence to inspect, not automatic permission to ignore this convention or invent an identity field. When the requirement clearly applies and the required validation is missing, record the violation; only a genuinely incompatible applicable source contract creates an unresolved authority question.

**Visual source evidence:** Domain deck slides 16 and 19 show `id` in the schema and Factory validation of `{ ...props, id }` before construction. Slide 19 raises a structured Factory error with Domain name and Joi reason. Validate identity as well as Props according to the applicable schema. Exact `ErrorIdType.INVALID_PROPS_DOMAIN_OBJECT_FACTORY`/SystemErrorFactory symbols in that historical screenshot require live verification. Do not transplant its unanchored last-digit regex, fixed minimum year or Date.now defaults as canonical validation/time rules.

**Evidence:** Factory validation-before-construction, Forbes PropsFormat identity validation, child-schema reuse omitting only id where nested, named defaults/error contract and same-identity versus successor behavior.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A4; `05 Domain Object.pptx`, slides 16,18–21; `Review - Rule.md`, DomainObjectFactory, lines 52–67 and review checklist lines 97–98; `ECB_PROJECT_RULEBOOK.md`, ECB-R048, lines 1406–1427; `ECB_PROJECT_RULEBOOK.md`, ECB-R061, lines 1772–1797; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R05, lines 132–147; `05 Domain Object.pptx`, slides 16,19 (embedded code images).
<!-- endrule:ECBS-A4 -->

<!-- rule:ECBS-A5 -->
## ECBS-A5 — Keep complete, immutable, valid state

**Applies when:** Defining Domain state, invariants, transition results or redundant dependent inputs.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `DOM-009`; `OB-02-invariants`; `ECB-R050`; `ECB-R051`; `ECB-R059`; `ECB-R095`; `GANO-R14`; `GANO-R30`.

**Requirement:**

All state is established at construction and remains private/protected as appropriate; no setters, public mutable props, or later `this.props` mutation. Return a new validated instance for a transition. Validation should enforce real enum/category, range, format and lifecycle requirements, not just permissive generic strings. Do not clamp impossible state to zero, hide it with empty arrays, or silently remove duplicates when those represent invariant violations.

**Schematic before:** `this.props.balance = amount`. **After:** a domain-named method derives valid new props and returns a new Factory-validated account; use the appropriate decimal helper inside the owning Domain. Contextual service errors and absolute construction validation are separate responsibilities.

When multiple parameters must always agree and one is uniquely derivable from another, accept the canonical value and derive the rest internally. Do not make that inconsistency representable in the method signature. Keep and explicitly validate multiple values when they vary independently, represent different times, or the UseCase intentionally detects a mismatch.

**Evidence:** Construction completeness, mutation sites, validation constraints and canonical-input derivation or justified independent-input validation.

**Sources:** `Review - Rule.md`, Domain invariants, lines 29–32; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A5; `domain-objects-layer.mdc`, lines 13–14 and immutable-domain-objects; `05 Domain Object.pptx`, slides 23–25; `ECB_PROJECT_RULEBOOK.md`, ECB-R050, lines 1457–1485; `ECB_PROJECT_RULEBOOK.md`, ECB-R051, lines 1486–1516; `ECB_PROJECT_RULEBOOK.md`, ECB-R059, lines 1717–1744; `ECB_PROJECT_RULEBOOK.md`, ECB-R095, lines 2812–2839; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R14, lines 255–268; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R30, lines 502–518; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R34, lines 564–578.
<!-- endrule:ECBS-A5 -->

<!-- rule:OB-02-errors -->
## OB-02-errors — Separate contextual errors from invariant failures

**Applies when:** A Domain decision or construction invariant can produce an error.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R066`.

**Requirement:**

Domain behavior returns a boolean, value or new DomainObject for the owning Service to interpret in the request context. Do not call contextual ClientError/ServerError factories from ordinary Entity methods. Factory/collection construction can reject universal invariant violations. `Review - Rule.md` explicitly allows absolute construction invariants; the older “no checks” Domain instruction must not suppress creation validation. Keep invalid state distinct from ordinary not-found or a denied business operation.

**Schematic before:** `account.canWithdraw()` throws an HTTP-facing error ID. **After:** the Domain answers the predicate and the QueryService converts false to the correct contextual error. An invalid amount at Factory construction still fails validation.

**Evidence:** Predicate/value return, contextual Service translation and universal invariant rejection at its guaranteed construction boundary.

**Sources:** `Review - Rule.md`, lines 36–41; `domain-objects-layer.mdc`, lines 13–14; `ECB_PROJECT_RULEBOOK.md`, ECB-R066, lines 1911–1956; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R14, lines 255–268.
<!-- endrule:OB-02-errors -->

<!-- rule:ECBS-A6 -->
## ECBS-A6 — Validate structured identifiers centrally

**Applies when:** An Entity owns or references a structured/composite identifier.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

For structured/composite identifiers, use an ID ValueObject rather than repeated substring/split validation. The Entity Factory validates its own structured ID and relevant foreign structured IDs using the corresponding ID Factory. Use a domain parser helper and shared separator/length constants. The rule is not a requirement to wrap every plain UUID in a newly invented identifier class. See the ValueObject pack for the exact four Factory methods.

**Evidence:** Actual ID ValueObject/Factory, own/foreign ID validation and shared parser/constants; plain UUIDs do not imply this class requirement.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A6.
<!-- endrule:ECBS-A6 -->

<!-- rule:ECBS-A7 -->
## ECBS-A7 — Expose business predicates, not raw status decisions

**Applies when:** Defining or calling a Domain boolean predicate for state, eligibility or capability.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-02-predicates`; `GANO-R04`; `GANO-R16`.

**Requirement:**

Put state/eligibility predicates on the owning Domain and use them instead of re-comparing raw status in a caller. Review-Rule restricts new Domain booleans to `is`/`can`. Older Policy guidance also includes `has`/`should`; do not treat void assertions as booleans or bulk-rename unrelated legacy APIs without the applicable convention. Keep business meaning independent of incidental metadata such as creation timestamps unless the specification defines that relationship.

**Evidence:** Predicate ownership, is/can naming, caller semantics and relevant domain rule rather than incidental metadata.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A7; `Review - Rule.md`, lines 36–48; `ECB_PROJECT_RULEBOOK.md`, ECB-R055, lines 1606–1632; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R04, lines 118–131; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R16, lines 282–296.
<!-- endrule:ECBS-A7 -->

<!-- rule:ECBS-A8 -->
## ECBS-A8 — Use first-class collections and semantic verbs

**Applies when:** Working with multiple DomainObjects of one type or first-class collection behavior.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-02-collections`; `ECB-R013`; `ECB-R058`; `ECB-R060`; `GANO-R07`; `GANO-R19`; `GANO-R32`.

**Requirement:**

Use the established first-class collection base, e.g. DomainObjects<T>. Same-type filtering/selection/aggregation/lookup belongs to the collection, not Factory or caller. `filter` preserves the item type (subset/single selection under the applicable collection contract); `collect`/`build` denotes a different result type. Reserve repository `find` for data retrieval; archive A8 forbids `find` on collections. Avoid needless collection→array→collection churn and one-off maps/DTOs that leak intermediate representations. Invalid duplicate/empty state must fail when the domain invariant requires it; do not silently deduplicate with Set.

**Evidence:** Established collection base, algorithm owner, result type, semantic verbs and explicit duplicate/empty invariants.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A8; `Review - Rule.md`, lines 76–79; `ECB_PROJECT_RULEBOOK.md`, ECB-R013, lines 380–413; `ECB_PROJECT_RULEBOOK.md`, ECB-R058, lines 1692–1716; `ECB_PROJECT_RULEBOOK.md`, ECB-R060, lines 1745–1771; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R07, lines 161–173; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R19, lines 330–345; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R32, lines 534–548.
<!-- endrule:ECBS-A8 -->

<!-- rule:ECBS-A9 -->
## ECBS-A9 — Use one positive equality predicate

**Applies when:** Exposing Domain or ValueObject equality predicates.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `GANO-R26`.

**Requirement:**

Expose `isEqual` and negate it at the call site when needed. Avoid paired `isEqual`/`isNotEqual` methods that can drift. Equality must use the Domain/VO value or identity contract, not incidental object reference equality.

**Evidence:** Positive isEqual API, negation at callers and actual identity/value comparison semantics.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A9; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R26, lines 442–456.
<!-- endrule:ECBS-A9 -->


<!-- rule:ECBS-A11 -->
## ECBS-A11 — Name transitions by their business event

**Applies when:** Naming transitions in the cancellation/reissuance/replacement completion families.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

For cancellation/reissuance/replacement completion families, use meaningful `complete...`/`reject...` events such as `completeCancellation`, rather than generic setter names such as `setStatus`/`changeStatus`. Keep sibling transition and repository signatures consistent where the same contract applies. The family example is not sufficient authority to rename every unrelated `cancel` or `close` operation.

**Evidence:** Business event, state effect and consistent sibling/port contracts; prove this family's scope before requiring a rename.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A11.
<!-- endrule:ECBS-A11 -->

<!-- rule:ECBS-B1 -->
## ECBS-B1 — Keep predicate and assertion contracts distinct

**Applies when:** A predicate/assertion Policy contract exists or its class placement is proposed.

**Source status:** Method contract is explicit; separate Policy class placement is an unresolved source conflict.

**Aliases:** None.

**Requirement:**

Policy predicate methods use semantic `is`/`can`/`has`/`should` and return boolean. An `ensure` assertion returns void or throws a meaningful contextual exception; do not return a disguised value. **Unresolved placement:** the archive's original Group B says not to create a separate Policy class, while `policy-guidelines.mdc` defines Policy classes and rulebook R063 permits Domain/Policy. Resolve this before requiring creation/deletion of such a class. Ordinary Domain boolean naming remains separately scoped.

**Evidence:** Boolean versus void/throw semantics and source applicability for any separate Policy class.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/99-original-skill-verbatim.md.docx`, §Group B / B1; `policy-guidelines.mdc`, lines 20–37; `ECB_PROJECT_RULEBOOK.md`, ECB-R063, lines 1825–1853.
<!-- endrule:ECBS-B1 -->

<!-- rule:ECB-R054 -->
## ECB-R054 — Choose method syntax for real override behavior

**Applies when:** Choosing method syntax for a method with inheritance/override or an explicit module syntax rule.

**Source status:** Context-dependent convention; evidence of inheritance or affected-module rule is required.

**Aliases:** None.

**Requirement:**

Use method syntax where inheritance/override requires it. The supplied rulebook favors it, while many examples use arrow methods. Do not auto-convert the project from mixed source examples alone; verify the base class and actual substitution behavior.

**Evidence:** Actual base class, override/substitution behavior and applicable module convention.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R054, lines 1570–1605.
<!-- endrule:ECB-R054 -->

<!-- rule:ECB-R062 -->
## ECB-R062 — Use a composite only for its real domain behavior

**Applies when:** Using or proposing a composite DomainObject across aggregate inputs.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

A composite Domain may own a fixed combined behavior involving multiple aggregate inputs. Do not use it merely to carry a Prisma relation graph or pull unrelated data. If a caller needs only two specific aggregates, fetch those capabilities rather than an unrelated richer composite. Apply this responsibility without importing the upstream example's concrete classes into Forbes.

**Evidence:** Real combined behavior, required component data and evidence that unrelated relation graphs are not fetched merely for transport.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R062, lines 1798–1824; `Coding_Rules_Backend.md`, lines 119–150.
<!-- endrule:ECB-R062 -->
