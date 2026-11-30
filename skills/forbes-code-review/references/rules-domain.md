# Forbes rules: Domain and IRepository

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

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
- `ECBS-A10` — Keep repository ports segregated and documented
- `ECBS-A11` — Name transitions by their business event
- `ECBS-B1` — Keep predicate and assertion contracts distinct
- `ECB-R054` — Choose method syntax for real override behavior
- `ECB-R062` — Use a composite only for its real domain behavior

<!-- rule:ECBS-A1 -->
## ECBS-A1 — Represent Entity identity and complete types

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-01`. **Aliases:** `DOM-001`; `ECB-R047`; `ECB-R048`; `ECB-R049`; `ECB-R056`.

Identify the actual Entity family, identity, Props/raw contract, Factory and persistence capability. Use the existing standalone/base/subtype structure; neither supplied project has one universal Entity superclass or getter set. Common id+props/getId/getProps shapes are not grounds to invent a base class, getter or literal id field: Forbes SavingsAccount raw data uses `{accountNumber, props}`. Follow the applicable construction and complete-type requirements without fabricating an unused repository/collection for a ValueObject or nonpersisted result.

The local `.type.ts` may define or reexport Props, RawDataType and runtime PropsFormat/Joi schemas. Follow relevant package exports at the lockfile-resolved ref and local extensions before claiming a schema is missing or complete. Validate meaningful constraints and identity under the actual schema; do not mirror an entire persistence relation graph into one Entity. See [profiles](project-scope.md) for source locators and limits.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A1; `domain-objects-layer.mdc`, required-files/implementation-pattern/domain-object-validation; `05 Domain Object.pptx`, slides 5,8–9,13–16; `ECB_PROJECT_RULEBOOK.md`, ECB-R047, lines 1370–1405; `ECB_PROJECT_RULEBOOK.md`, ECB-R048, lines 1406–1427; `ECB_PROJECT_RULEBOOK.md`, ECB-R049, lines 1428–1456; `ECB_PROJECT_RULEBOOK.md`, ECB-R056, lines 1633–1663.
<!-- endrule:ECBS-A1 -->

<!-- rule:ECBS-A2 -->
## ECBS-A2 — Put static construction in Factory

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-01`. **Aliases:** None.

Do not add static business/utility methods to Entity or first-class collection. Factory owns static validate/create entry points. Instance behavior belongs to the instance whose state/rules it uses. This does not prohibit static Factory methods required by the three-file pattern.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A2.
<!-- endrule:ECBS-A2 -->

<!-- rule:ECBS-A3 -->
## ECBS-A3 — Own algorithms in the appropriate Domain

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-02`. **Aliases:** `DOM-012`; `ECB-R053`; `ECB-R055`; `ECB-R063`; `GANO-R06`.

Entity behavior uses its own state; a first-class collection owns algorithms over its items. Do not process a foreign collection or reimplement another Domain's calculation through raw props. Ordinary scalar inputs, equality and a clearly named single-instance operation accepting another Domain are explicitly present in Review-Rule; this scope conflicts with archive A3's blanket “only this.props/this.items” language. A caller that extracts props to make the same state decision is still leaking the algorithm.

**Schematic before:** `UseCase` filters a Domain collection by raw status and sums financial values. **After:** the owning collection returns the permitted subset and domain-defined sum through named behavior.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A3; `Review - Rule.md`, lines 52–79; `ECB_PROJECT_RULEBOOK.md`, ECB-R053, lines 1544–1569; `ECB_PROJECT_RULEBOOK.md`, ECB-R055, lines 1606–1632; `ECB_PROJECT_RULEBOOK.md`, ECB-R063, lines 1825–1853; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R04, lines 118–131; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R06, lines 148–160.
<!-- endrule:ECBS-A3 -->

<!-- rule:ECBS-A4 -->
## ECBS-A4 — Validate creation; distinguish existing-state behavior

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-01`. **Aliases:** `DOM-008`; `OB-02-factory`; `ECB-R061`; `GANO-R05`.

Factory exposes static validation and creation, validates before constructing, and owns defaults for `createDefault` rather than being a pass-through. Construct complete instances; do not scatter `new Entity` through Services, repositories and UseCases. Preserve the applicable Factory error format: `Creation of {Domain} is rejected. The reason is ...`.

Same-identity state transformation belongs to the Entity and returns a new validated instance. Review-Rule forbids Factory logic over an existing Entity, while rulebook R061 and curated R05 place derived/new-entity creation in Factory. For distinct successor identity, document the identity and resolved business design; do not pretend this conflict has a global priority rule.

Forbes-specific nested-schema advice includes an id in PropsFormat and reuses an omit-id nested schema; do not promote that provider example to every Entity when its established schema places id separately.

**Visual source evidence:** Domain deck slides 16 and 19 show `id` in the schema and Factory validation of `{ ...props, id }` before construction. Slide 19 raises a structured Factory error with Domain name and Joi reason. Validate identity as well as Props according to the applicable schema. Exact `ErrorIdType.INVALID_PROPS_DOMAIN_OBJECT_FACTORY`/SystemErrorFactory symbols in that historical screenshot require live verification. Do not transplant its unanchored last-digit regex, fixed minimum year or Date.now defaults as canonical validation/time rules.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A4; `05 Domain Object.pptx`, slides 16,18–21; `Review - Rule.md`, lines 52–67; `ECB_PROJECT_RULEBOOK.md`, ECB-R048, lines 1406–1427; `ECB_PROJECT_RULEBOOK.md`, ECB-R061, lines 1772–1797; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R05, lines 132–147; `05 Domain Object.pptx`, slides 16,19 (embedded code images).
<!-- endrule:ECBS-A4 -->

<!-- rule:ECBS-A5 -->
## ECBS-A5 — Keep complete, immutable, valid state

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-02`. **Aliases:** `DOM-009`; `OB-02-invariants`; `ECB-R050`; `ECB-R051`; `ECB-R059`; `ECB-R095`; `GANO-R14`; `GANO-R30`.

All state is established at construction and remains private/protected as appropriate; no setters, public mutable props, or later `this.props` mutation. Return a new validated instance for a transition. Validation should enforce real enum/category, range, format and lifecycle requirements, not just permissive generic strings. Do not clamp impossible state to zero, hide it with empty arrays, or silently remove duplicates when those represent invariant violations.

**Schematic before:** `this.props.balance = amount`. **After:** a domain-named method derives valid new props and returns a new Factory-validated account; use the appropriate decimal helper inside the owning Domain. Contextual service errors and absolute construction validation are separate responsibilities.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A5; `domain-objects-layer.mdc`, lines 13–14 and immutable-domain-objects; `05 Domain Object.pptx`, slides 23–25; `ECB_PROJECT_RULEBOOK.md`, ECB-R050, lines 1457–1485; `ECB_PROJECT_RULEBOOK.md`, ECB-R051, lines 1486–1516; `ECB_PROJECT_RULEBOOK.md`, ECB-R059, lines 1717–1744; `ECB_PROJECT_RULEBOOK.md`, ECB-R095, lines 2812–2839; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R14, lines 255–268; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R30, lines 502–518; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R34, lines 564–578.
<!-- endrule:ECBS-A5 -->

<!-- rule:OB-02-errors -->
## OB-02-errors — Separate contextual errors from invariant failures

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-04`. **Aliases:** `ECB-R066`.

Domain behavior returns a boolean, value or new DomainObject for the owning Service to interpret in the request context. Do not call contextual ClientError/ServerError factories from ordinary Entity methods. Factory/collection construction can reject universal invariant violations. `Review - Rule.md` explicitly allows absolute construction invariants; the older “no checks” Domain instruction must not suppress creation validation. Keep invalid state distinct from ordinary not-found or a denied business operation.

**Schematic before:** `account.canWithdraw()` throws an HTTP-facing error ID. **After:** the Domain answers the predicate and the QueryService converts false to the correct contextual error. An invalid amount at Factory construction still fails validation.

**Sources:** `Review - Rule.md`, lines 36–41; `domain-objects-layer.mdc`, lines 13–14; `ECB_PROJECT_RULEBOOK.md`, ECB-R066, lines 1911–1956; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R14, lines 255–268.
<!-- endrule:OB-02-errors -->

<!-- rule:ECBS-A6 -->
## ECBS-A6 — Validate structured identifiers centrally

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-05`. **Aliases:** None.

For structured/composite identifiers, use an ID ValueObject rather than repeated substring/split validation. The Entity Factory validates its own structured ID and relevant foreign structured IDs using the corresponding ID Factory. Use a domain parser helper and shared separator/length constants. The rule is not a requirement to wrap every plain UUID in a newly invented identifier class. See the ValueObject pack for the exact four Factory methods.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A6.
<!-- endrule:ECBS-A6 -->

<!-- rule:ECBS-A7 -->
## ECBS-A7 — Expose business predicates, not raw status decisions

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-02`. **Aliases:** `OB-02-predicates`; `GANO-R04`; `GANO-R16`.

Put state/eligibility predicates on the owning Domain and use them instead of re-comparing raw status in a caller. Review-Rule restricts new Domain booleans to `is`/`can`. Older Policy guidance also includes `has`/`should`; do not treat void assertions as booleans or bulk-rename unrelated legacy APIs without the applicable convention. Keep business meaning independent of incidental metadata such as creation timestamps unless the specification defines that relationship.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A7; `Review - Rule.md`, lines 36–48; `ECB_PROJECT_RULEBOOK.md`, ECB-R055, lines 1606–1632; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R04, lines 118–131; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R16, lines 282–296.
<!-- endrule:ECBS-A7 -->

<!-- rule:ECBS-A8 -->
## ECBS-A8 — Use first-class collections and semantic verbs

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-03`. **Aliases:** `OB-02-collections`; `ECB-R013`; `ECB-R058`; `ECB-R060`; `GANO-R07`; `GANO-R19`; `GANO-R32`.

Use the established first-class collection base, e.g. DomainObjects<T>. Same-type filtering/selection/aggregation/lookup belongs to the collection, not Factory or caller. `filter` preserves the item type (subset/single selection under the applicable collection contract); `collect`/`build` denotes a different result type. Reserve repository `find` for data retrieval; archive A8 forbids `find` on collections. Avoid needless collection→array→collection churn and one-off maps/DTOs that leak intermediate representations. Invalid duplicate/empty state must fail when the domain invariant requires it; do not silently deduplicate with Set.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A8; `Review - Rule.md`, lines 76–79; `ECB_PROJECT_RULEBOOK.md`, ECB-R013, lines 380–413; `ECB_PROJECT_RULEBOOK.md`, ECB-R058, lines 1692–1716; `ECB_PROJECT_RULEBOOK.md`, ECB-R060, lines 1745–1771; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R07, lines 161–173; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R19, lines 330–345; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R32, lines 534–548.
<!-- endrule:ECBS-A8 -->

<!-- rule:ECBS-A9 -->
## ECBS-A9 — Use one positive equality predicate

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-02`. **Aliases:** `GANO-R26`.

Expose `isEqual` and negate it at the call site when needed. Avoid paired `isEqual`/`isNotEqual` methods that can drift. Equality must use the Domain/VO value or identity contract, not incidental object reference equality.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A9; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R26, lines 442–456.
<!-- endrule:ECBS-A9 -->

<!-- rule:ECBS-A10 -->
## ECBS-A10 — Keep repository ports segregated and documented

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `IRP-01`. **Aliases:** `ECB-R067`; `ECB-R073`.

The Domain repository interface file declares method capabilities, Service-specific capability groups, then the combined default repository interface. Preserve the five-line JSDoc `Methods`, `Service`, `Repository` blocks and Query/Create/Update/Delete method-group comments for applicable capabilities. A Service injects its narrow interface, not the full repository merely for convenience. Ports contain Domain names/types; no Prisma.TransactionClient, Prisma filters or provider HTTP payloads. The domain .mdc also requires the IDomainObjectRepository base contract, while the archive illustrates intersected capability types. Verify and preserve the actual base capabilities instead of inventing a syntactic extends clause for a nonexistent type; resolve a material contract difference.

```ts
/**
 *
 * Methods
 *
 */
// Query
export type IAccountFindById = {
  findById: (id: string) => Promise<Account | undefined>;
};
// Update
export type IAccountUpdate = {
  update: (account: Account) => Promise<void>;
};
/**
 *
 * Service
 *
 */
export type IAccountQueryRepository = IAccountFindById;
export type IAccountUpdateRepository = IAccountUpdate;
/**
 *
 * Repository
 *
 */
type IAccountRepository = IAccountQueryRepository & IAccountUpdateRepository;
export default IAccountRepository;
```

**Schematic before:** one Domain interface leaking SQL driver fields and a connection handle. **After:** the domain capability contract above. Add Create/Delete groups only when those capabilities exist; this is not authority to invent unused endpoints.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A10; `ECB_PROJECT_RULEBOOK.md`, ECB-R067, lines 1957–1984; `ECB_PROJECT_RULEBOOK.md`, ECB-R073, lines 2148–2178.
<!-- endrule:ECBS-A10 -->

<!-- rule:ECBS-A11 -->
## ECBS-A11 — Name transitions by their business event

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-02`. **Aliases:** None.

For cancellation/reissuance/replacement completion families, use meaningful `complete...`/`reject...` events such as `completeCancellation`, rather than generic setter names such as `setStatus`/`changeStatus`. Keep sibling transition and repository signatures consistent where the same contract applies. The family example is not sufficient authority to rename every unrelated `cancel` or `close` operation.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §A11.
<!-- endrule:ECBS-A11 -->

<!-- rule:ECBS-B1 -->
## ECBS-B1 — Keep predicate and assertion contracts distinct

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Method contract is explicit; separate Policy class placement is an unresolved source conflict.

**Default primary review criterion:** `DOM-04`. **Aliases:** None.

Policy predicate methods use semantic `is`/`can`/`has`/`should` and return boolean. An `ensure` assertion returns void or throws a meaningful contextual exception; do not return a disguised value. **Unresolved placement:** the archive's original Group B says not to create a separate Policy class, while `policy-guidelines.mdc` defines Policy classes and rulebook R063 permits Domain/Policy. Resolve this before requiring creation/deletion of such a class. Ordinary Domain boolean naming remains separately scoped.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/99-original-skill-verbatim.md.docx`, §Group B / B1; `policy-guidelines.mdc`, lines 20–37; `ECB_PROJECT_RULEBOOK.md`, ECB-R063, lines 1825–1853.
<!-- endrule:ECBS-B1 -->

<!-- rule:ECB-R054 -->
## ECB-R054 — Choose method syntax for real override behavior

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Context-dependent convention; evidence of inheritance or affected-module rule is required.

**Default primary review criterion:** `TST-02`. **Aliases:** None.

Use method syntax where inheritance/override requires it. The supplied rulebook favors it, while many examples use arrow methods. Do not auto-convert the project from mixed source examples alone; verify the base class and actual substitution behavior.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R054, lines 1570–1605.
<!-- endrule:ECB-R054 -->

<!-- rule:ECB-R062 -->
## ECB-R062 — Use a composite only for its real domain behavior

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-02`. **Aliases:** None.

A composite Domain may own a fixed combined behavior involving multiple aggregate inputs. Do not use it merely to carry a Prisma relation graph or pull unrelated data. If a caller needs only two specific aggregates, fetch those capabilities rather than an unrelated richer composite. Apply this responsibility without importing the upstream example's concrete classes into Forbes.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R062, lines 1798–1824; `Coding_Rules_Backend.md`, lines 119–150.
<!-- endrule:ECB-R062 -->
