# Forbes rules: ValueObject

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-K1` — Model values without Entity identity
- `ECBS-K2` — Preserve immutable value semantics
- `ECBS-K3` — Separate raw and formatted structured IDs
- `ECBS-K4` — Provide the structured-ID Factory contract

<!-- rule:ECBS-K1 -->
## ECBS-K1 — Model values without Entity identity

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-05`. **Aliases:** `ECB-R057`.

A ValueObject represents a value such as an address, structured ID, account number or a meaningful group of fields. It has no Entity id and lives in the established `src/value` layout with `{Value}.ts`, `{Value}.type.ts` and `{Value}Factory.ts`. Define Props and Joi PropsFormat. Do not create a repository for a value merely to match Entity structure.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §K1; `05 Domain Object.pptx`, slides 31–34; `ECB_PROJECT_RULEBOOK.md`, ECB-R057, lines 1664–1691.
<!-- endrule:ECBS-K1 -->

<!-- rule:ECBS-K2 -->
## ECBS-K2 — Preserve immutable value semantics

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-05`. **Aliases:** None.

Use private readonly props, no setters and no mutation. Construct a validated complete value through its Factory.

**Schematic before:** public mutable address fields. **After:** an immutable Address with Props/PropsFormat/Factory; a change creates a new Address. Equality follows its value contract.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §K2.
<!-- endrule:ECBS-K2 -->

<!-- rule:ECBS-K3 -->
## ECBS-K3 — Separate raw and formatted structured IDs

**Applies when:** Structured/composite identifier ValueObjects; not every plain UUID.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-05`. **Aliases:** None.

An ID ValueObject exposes `getRawId()` for stored raw text and `getFormattedId()` for the separator-formatted representation. Use the established separator constant and parser rather than hardcoded repeated split/substring rules. Verify the actual constant path; source variants mention both `src/config/constant.ts` and `src/config/constant/constant.ts`.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §K3,A6.
<!-- endrule:ECBS-K3 -->

<!-- rule:ECBS-K4 -->
## ECBS-K4 — Provide the structured-ID Factory contract

**Applies when:** Structured/composite identifier ValueObject Factories.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `DOM-05`. **Aliases:** None.

Provide four static methods: `validate(props)`, `validateRawId(id: string)` (parse then validate), `create(props)` (validate then construct), and `createFromRawId(id: string)` (parse then create). Domain Factories reuse these validators for own/foreign structured IDs. Do not parse the same format ad hoc in every caller.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §K4,A6.
<!-- endrule:ECBS-K4 -->
