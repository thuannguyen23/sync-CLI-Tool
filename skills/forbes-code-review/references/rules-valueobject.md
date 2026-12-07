# Forbes rules: ValueObject

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-K1` — Model values without Entity identity
- `ECBS-K2` — Preserve immutable value semantics
- `ECBS-K3` — Separate raw and formatted structured IDs
- `ECBS-K4` — Provide the structured-ID Factory contract

<!-- rule:ECBS-K1 -->
## ECBS-K1 — Model values without Entity identity

**Applies when:** Modeling a value without independent Entity identity.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R057`.

**Requirement:**

A ValueObject represents a value such as an address, structured ID, account number or a meaningful group of fields. It has no Entity id and lives in the established `src/value` layout with `{Value}.ts`, `{Value}.type.ts` and `{Value}Factory.ts`. Define Props and Joi PropsFormat. Do not create a repository for a value merely to match Entity structure.

**Evidence:** Established value layout, Props/PropsFormat/Factory and absence of an invented persistence identity or repository.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §K1; `05 Domain Object.pptx`, slides 31–34; `ECB_PROJECT_RULEBOOK.md`, ECB-R057, lines 1664–1691.
<!-- endrule:ECBS-K1 -->

<!-- rule:ECBS-K2 -->
## ECBS-K2 — Preserve immutable value semantics

**Applies when:** Constructing, comparing or changing ValueObject state.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Use private readonly props, no setters and no mutation. Construct a validated complete value through its Factory.

**Schematic before:** public mutable address fields. **After:** an immutable Address with Props/PropsFormat/Factory; a change creates a new Address. Equality follows its value contract.

**Evidence:** Readonly/private state, Factory validation, value equality and new-instance transitions without mutation.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §K2.
<!-- endrule:ECBS-K2 -->

<!-- rule:ECBS-K3 -->
## ECBS-K3 — Separate raw and formatted structured IDs

**Applies when:** Structured/composite identifier ValueObjects; not every plain UUID.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

An ID ValueObject exposes `getRawId()` for stored raw text and `getFormattedId()` for the separator-formatted representation. Use the established separator constant and parser rather than hardcoded repeated split/substring rules. Verify the actual constant path; source variants mention both `src/config/constant.ts` and `src/config/constant/constant.ts`.

**Evidence:** Raw/formatted accessor contracts and verified shared separator/parser paths.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §K3,A6.
<!-- endrule:ECBS-K3 -->

<!-- rule:ECBS-K4 -->
## ECBS-K4 — Provide the structured-ID Factory contract

**Applies when:** Structured/composite identifier ValueObject Factories.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Provide four static methods: `validate(props)`, `validateRawId(id: string)` (parse then validate), `create(props)` (validate then construct), and `createFromRawId(id: string)` (parse then create). Domain Factories reuse these validators for own/foreign structured IDs. Do not parse the same format ad hoc in every caller.

**Evidence:** All four static validate/create entrypoints, parse/validation order and reuse by owning/foreign Domain Factories.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/10-domain-valueobject-rules.md.docx`, §K4,A6.
<!-- endrule:ECBS-K4 -->
