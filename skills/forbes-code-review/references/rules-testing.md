# Forbes rules: Testing

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-I1` — Use project test placement and shared factories
- `ECBS-I2` — Test each layer's actual responsibility
- `S13` — Exercise the material risk, not only happy-path mocks
- `ECB-R108` — Keep test intent and execution readable
- `ECB-R109` — Trace acceptance cases to the source
- `ECB-R110` — Cover allowed and forbidden state transitions
- `ECB-R111` — Assert collection content and business identity

<!-- rule:ECBS-I1 -->
## ECBS-I1 — Use project test placement and shared factories

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-01`. **Aliases:** None.

Keep tests in the affected module's `__tests__` directory with `{Target}.test.ts` or the established controller integration suffix. Use the centralized project test factories; verify the real path/export rather than inventing one. Keep mocks reset, deterministic time/fixtures and only the necessary setup. Test files follow the same type/import rules, including no Partial/as never.

The unit-test guide suggests functional positive/negative, boundary, equivalence, integrity, error, configuration, integration, performance and security dimensions. Select the dimensions the change actually requires; a boilerplate test for every label is not evidence of correctness.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/17-testing-rules.md.docx`, §I1; `unit-test-guideline.mdc`, lines 10–40; `controller-integration-test-pattern.mdc`, test location and setup.
<!-- endrule:ECBS-I1 -->

<!-- rule:ECBS-I2 -->
## ECBS-I2 — Test each layer's actual responsibility

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-01`. **Aliases:** None.

Domain/Factory/collection tests prove business behavior, invariants and validation. Service tests prove orchestration, parameters, absence/context guards, error translation and persistence delegation; do not duplicate the entire Domain algorithm suite there. Repository tests prove actual query/mapping/absence contract; provider tests prove config branch, cardinality, error translation and safe retry. Controller tests exercise request/auth/roles/ownership/Joi/response/error/lifecycle at the actual route.

**Schematic before:** Service test recalculates the same domain formula while stubbing all guards. **After:** Domain test supplies an independent expected result; Service test asserts the permitted Domain call, thrown contextual error and repository effect.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/17-testing-rules.md.docx`, §I2; `unit-test-guideline.mdc`, lines 40–43,114–145; `Review - Rule.md`, lines 659–661.
<!-- endrule:ECBS-I2 -->

<!-- rule:S13 -->
## S13 — Exercise the material risk, not only happy-path mocks

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-01`. **Aliases:** `ECB-R113`; `ECB-R114`; `ECB-R116`.

When applicable, cover monetary rounding/zero/negative/precision cases with independent oracles; a second-write failure that proves earlier writes roll back; same-client usage; concurrent state changes; duplicate/reordered idempotent events; provider timeout/rejection/malformed success/ambiguous retry; webhook authenticity; role/ownership denial; secret masking; reconciliation after partial success. Do not claim passing checks without actual output at the reviewed revision. Unit tests use in-memory/mocked boundaries, integration tests an isolated DB/environment, never shared production state.

The supplied controller integration recipe mocks authentication and Joi as pass-through and has a dummy unauthorized router; these do not prove the real endpoint's authorization or validation. A mocked transaction callback does not demonstrate DB rollback. The index's coverage labels cannot upgrade these tests. Use actual package scripts; copied npm/watch commands are not proof of the project's runnable verification gate.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S13; `controller-integration-test-pattern.mdc`, auth/validate mocks, unauthorized test, lines 342–378; `ECB_PROJECT_RULEBOOK.md`, ECB-R112, lines 3291–3314; `ECB_PROJECT_RULEBOOK.md`, ECB-R113, lines 3315–3344; `ECB_PROJECT_RULEBOOK.md`, ECB-R114, lines 3345–3372; `ECB_PROJECT_RULEBOOK.md`, ECB-R115, lines 3373–3397; `ECB_PROJECT_RULEBOOK.md`, ECB-R116, lines 3398–3423.
<!-- endrule:S13 -->

<!-- rule:ECB-R108 -->
## ECB-R108 — Keep test intent and execution readable

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-01`. **Aliases:** None.

Organize meaningful tests into Preparation, Expectation, Execution and Assertion according to the source convention. Give each test a business-relevant name and a clear expected outcome. Do not let a copied test skeleton conceal missing assertions or an assertion that merely repeats the implementation.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R108, lines 3174–3210.
<!-- endrule:ECB-R108 -->

<!-- rule:ECB-R109 -->
## ECB-R109 — Trace acceptance cases to the source

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-01`. **Aliases:** None.

Map applicable specification/endpoint cases to actual test behavior: success, invalid input, permissions, error states and provider/financial consequences. Record unavailable or unrun validation as unknown. A test file existing beside an endpoint is not evidence that the acceptance case is exercised.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R109, lines 3211–3237.
<!-- endrule:ECB-R109 -->

<!-- rule:ECB-R110 -->
## ECB-R110 — Cover allowed and forbidden state transitions

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-01`. **Aliases:** None.

Test relevant statuses and provider/domain subtypes, including prohibited transitions and already-completed/replayed operations. Verify that denied transitions create no dependent financial records or external effect. Include construction/category invalid cases when types/schemas change.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R110, lines 3238–3263; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R29, lines 487–501; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R34, lines 564–578.
<!-- endrule:ECB-R110 -->

<!-- rule:ECB-R111 -->
## ECB-R111 — Assert collection content and business identity

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-01`. **Aliases:** None.

Assert collection length, IDs, relevant Props and order where business-defined; `toBeDefined()` alone is inadequate. Include empty/duplicate behavior according to its actual contract. Avoid using the same production helper to generate the supposedly independent expected financial result.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R111, lines 3264–3290; `ECB_PROJECT_RULEBOOK.md`, ECB-R112, lines 3291–3314.
<!-- endrule:ECB-R111 -->
