# Forbes rules: Conditional pure application coordination

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

Read this pack during the complete rule pass. Apply its cards only when the actual Forbes task contains a separate pure cross-domain application coordination responsibility; otherwise record a source-backed NA reason. The bundled snapshot has no named Coordinator family. These source-derived constraints do not apply to infrastructure Delegators or effectful composite Services by name alone and do not require adding a class. Record the actual application owner and output contract.

## Contents

- `ECBS-Cp1` — Justify a pure cross-domain Coordinator
- `ECBS-Cp2` — Keep algorithms and infrastructure out
- `ECBS-Cp3` — Name pure coordination by its result

<!-- rule:ECBS-Cp1 -->
## ECBS-Cp1 — Justify a pure cross-domain Coordinator

**Applies when:** A pure cross-domain Coordinator exists or is proposed for the scoped behavior.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `OB-03-coordinator`; `ECB-R035`.

**Requirement:**

Coordinator takes already fetched DomainObjects or explicitly allowed domain RawDataType and coordinates a cross-domain business result. A single-domain algorithm belongs to that Domain/collection. Two objects alone do not justify a new Coordinator; multiple business operations, complex sequencing, three-or-more domain types or genuine reuse can justify one. Do not create an empty abstraction to satisfy a layer checklist.

**Conflict:** workbook Rules AR-08 bans new Coordinator concepts while the archive and Review-Rule allow this scoped class. If the affected design introduces one, identify both sources and resolve applicable authority; do not choose by date or title.

**Evidence:** Fetched Domain/domain-raw inputs, distinct cross-domain need and applicable authority for introducing the class.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C'1; `Review - Rule.md`, lines 134–147; `Improvement_document_v1.xlsx`, Rules!C11:E11; `ECB_PROJECT_RULEBOOK.md`, ECB-R035, lines 1010–1045.
<!-- endrule:ECBS-Cp1 -->

<!-- rule:ECBS-Cp2 -->
## ECBS-Cp2 — Keep algorithms and infrastructure out

**Applies when:** A pure application Coordinator performs cross-domain coordination.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

No Repository, QueryService, API client, database/HTTP I/O or transaction ownership inside Coordinator. No `getProps()` arithmetic that reimplements a Domain rule, no collection algorithm that belongs to one collection. Delegate each rule to the owning Domain and combine the results.

**Schematic before:** Coordinator queries a balance, calculates its fee and calls provider. **After:** UseCase supplies fetched account/product; Coordinator asks their business predicates and returns a result to Service orchestration. Domain RawDataType is distinct from provider JSON; accepting the former does not authorize the latter.

**Evidence:** Complete dependencies/body and delegated Domain operations; demonstrate no fetching, persistence, client or transaction ownership.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C'2; `Review - Rule.md`, lines 134–147.
<!-- endrule:ECBS-Cp2 -->

<!-- rule:ECBS-Cp3 -->
## ECBS-Cp3 — Name pure coordination by its result

**Applies when:** Naming a pure application Coordinator or its public methods.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Use semantic `build`/`create`/`resolve` verbs for new output or result; predicates use the applicable `is`/`has` contract. Do not call an I/O-free operation `get`/`fetch`/`query`. The archive records a narrow in-memory monitoring `find` exception; prove that scope before applying it. Names must not conceal infrastructure effects.

Use `{UseCaseName}Coordinator` as the standard class name for this pure application responsibility; do not create the class when ECBS-Cp1 does not justify it.

**Evidence:** Class and method names, actual result/effects and any evidenced narrow in-memory naming exception.

**Sources:** `Review - Rule.md`, Coordinator, lines 134–147; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C'3.
<!-- endrule:ECBS-Cp3 -->
