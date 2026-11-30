# Forbes rules: Conditional pure application coordination

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

Load this reference only when the actual Forbes task contains a separate pure cross-domain application coordination responsibility. The audited snapshot has no named Coordinator family. These source-derived constraints do not apply to infrastructure Delegators or effectful composite Services by name alone; they do not require adding a class. Route a demonstrated application-ownership defect to UCA-01, not to the Delegator criteria. Record actual output contracts.

## Contents

- `ECBS-Cp1` — Justify a pure cross-domain Coordinator
- `ECBS-Cp2` — Keep algorithms and infrastructure out
- `ECBS-Cp3` — Name pure coordination by its result

<!-- rule:ECBS-Cp1 -->
## ECBS-Cp1 — Justify a pure cross-domain Coordinator

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-01`. **Aliases:** `OB-03-coordinator`; `ECB-R035`.

Coordinator takes already fetched DomainObjects or explicitly allowed domain RawDataType and coordinates a cross-domain business result. A single-domain algorithm belongs to that Domain/collection. Two objects alone do not justify a new Coordinator; multiple business operations, complex sequencing, three-or-more domain types or genuine reuse can justify one. Do not create an empty abstraction to satisfy a layer checklist.

**Conflict:** workbook Rules AR-08 bans new Coordinator concepts while the archive and Review-Rule allow this scoped class. If the affected design introduces one, identify both sources and resolve applicable authority; do not choose by date or title.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C'1; `Review - Rule.md`, lines 134–147; `Improvement_document_v1.xlsx`, Rules!C11:E11; `ECB_PROJECT_RULEBOOK.md`, ECB-R035, lines 1010–1045.
<!-- endrule:ECBS-Cp1 -->

<!-- rule:ECBS-Cp2 -->
## ECBS-Cp2 — Keep algorithms and infrastructure out

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-01`. **Aliases:** None.

No Repository, QueryService, API client, database/HTTP I/O or transaction ownership inside Coordinator. No `getProps()` arithmetic that reimplements a Domain rule, no collection algorithm that belongs to one collection. Delegate each rule to the owning Domain and combine the results.

**Schematic before:** Coordinator queries a balance, calculates its fee and calls provider. **After:** UseCase supplies fetched account/product; Coordinator asks their business predicates and returns a result to Service orchestration. Domain RawDataType is distinct from provider JSON; accepting the former does not authorize the latter.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C'2; `Review - Rule.md`, lines 134–147.
<!-- endrule:ECBS-Cp2 -->

<!-- rule:ECBS-Cp3 -->
## ECBS-Cp3 — Name pure coordination by its result

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-01`. **Aliases:** None.

Use semantic `build`/`create`/`resolve` verbs for new output or result; predicates use the applicable `is`/`has` contract. Do not call an I/O-free operation `get`/`fetch`/`query`. The archive records a narrow in-memory monitoring `find` exception; prove that scope before applying it. Names must not conceal infrastructure effects.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C'3.
<!-- endrule:ECBS-Cp3 -->
