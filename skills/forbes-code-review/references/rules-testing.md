# Forbes rules: Testing

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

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

**Applies when:** Adding, changing or assessing test files/fixtures for the scoped behavior.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Keep tests in the affected module's `__tests__` directory with `{Target}.test.ts` or the established controller integration suffix. Use the centralized project test factories; verify the real path/export rather than inventing one. Keep mocks reset, deterministic time/fixtures and only the necessary setup. Test files follow the same type/import rules, including no Partial/as never.

The unit-test guide suggests functional positive/negative, boundary, equivalence, integrity, error, configuration, integration, performance and security dimensions. Select the dimensions the change actually requires; a boilerplate test for every label is not evidence of correctness.

**Evidence:** Verified test placement/factories, deterministic setup and applicable coverage dimensions rather than copied labels.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/17-testing-rules.md.docx`, §I1; `unit-test-guideline.mdc`, lines 10–40; `controller-integration-test-pattern.mdc`, test location and setup.
<!-- endrule:ECBS-I1 -->

<!-- rule:ECBS-I2 -->
## ECBS-I2 — Test each layer's actual responsibility

**Applies when:** Assigning verification responsibilities across layers.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Domain/Factory/collection tests prove business behavior, invariants and validation. Service tests prove orchestration, parameters, absence/context guards, error translation and persistence delegation; do not duplicate the entire Domain algorithm suite there. Repository tests prove actual query/mapping/absence contract; provider tests prove config branch, cardinality, error translation and safe retry. Controller tests exercise request/auth/roles/ownership/Joi/response/error/lifecycle at the actual route.

**Schematic before:** Service test recalculates the same domain formula while stubbing all guards. **After:** Domain test supplies an independent expected result; Service test asserts the permitted Domain call, thrown contextual error and repository effect.

**Evidence:** Actual assertions at each owning boundary and independent Domain oracles; distinguish delegation tests from repeated algorithm tests.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/17-testing-rules.md.docx`, §I2; `unit-test-guideline.mdc`, lines 40–43,114–145; `Review - Rule.md`, lines 659–661.
<!-- endrule:ECBS-I2 -->

<!-- rule:S13 -->
## S13 — Exercise the material risk, not only happy-path mocks

**Applies when:** The scoped behavior has financial, transaction, concurrency, provider or security risks.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R113`; `ECB-R114`; `ECB-R116`.

**Requirement:**

When applicable, cover monetary rounding/zero/negative/precision cases with independent oracles; a second-write failure that proves earlier writes roll back; same-client usage; concurrent state changes; duplicate/reordered idempotent events; provider timeout/rejection/malformed success/ambiguous retry; webhook authenticity; role/ownership denial; secret masking; reconciliation after partial success. Do not claim passing checks without actual output at the reviewed revision. Unit tests use in-memory/mocked boundaries, integration tests an isolated DB/environment, never shared production state.

The supplied controller integration recipe mocks authentication and Joi as pass-through and has a dummy unauthorized router; these do not prove the real endpoint's authorization or validation. A mocked transaction callback does not demonstrate DB rollback. The index's coverage labels cannot upgrade these tests. Use actual package scripts; copied npm/watch commands are not proof of the project's runnable verification gate.

**Session clarification (user-confirmed coding conventions, 2026-12-17):**

When authenticated local API/DB verification is explicitly authorized and material to the change, compare actual response fields, identities, nullability, masking and list/detail consistency with SQL or the actual backing store. Seed only established schema/fixture formats, inspect already-applied migrations before running DDL, track disposable records and restore test configuration; disclose retained audit records. Separate mocked/fixture authentication, actual identity-provider verification, real local persistence and live provider effects in the report. Read-only review does not authorize login, seeding, migration or provider calls; plan mode lists these as conditional future checks, not executed results. Do not turn every small formatting change into a mandatory live integration exercise.

**Evidence:** Risk-to-check mapping, actual command/ref/output when run, isolation, and limits of mocks versus real route/rollback behavior.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S13; `controller-integration-test-pattern.mdc`, auth/validate mocks, unauthorized test, lines 342–378; `ECB_PROJECT_RULEBOOK.md`, ECB-R112, lines 3291–3314; `ECB_PROJECT_RULEBOOK.md`, ECB-R113, lines 3315–3344; `ECB_PROJECT_RULEBOOK.md`, ECB-R114, lines 3345–3372; `ECB_PROJECT_RULEBOOK.md`, ECB-R115, lines 3373–3397; `ECB_PROJECT_RULEBOOK.md`, ECB-R116, lines 3398–3423.
<!-- endrule:S13 -->

<!-- rule:ECB-R108 -->
## ECB-R108 — Keep test intent and execution readable

**Applies when:** Organizing unit tests and describing their intent.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Organize meaningful tests into Preparation, Expectation, Execution and Assertion according to the source convention. Give each test a business-relevant name and a clear expected outcome. Do not let a copied test skeleton conceal missing assertions or an assertion that merely repeats the implementation.

**Evidence:** Preparation/Expectation/Execution/Assertion structure, business-relevant name and meaningful independent expected outcome.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R108, lines 3174–3210.
<!-- endrule:ECB-R108 -->

<!-- rule:ECB-R109 -->
## ECB-R109 — Trace acceptance cases to the source

**Applies when:** Mapping applicable specifications or acceptance cases to verification.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Map applicable specification/endpoint cases to actual test behavior: success, invalid input, permissions, error states and provider/financial consequences. Record the actual execution state; do not call unrun tests passing. Where a material conclusion requires execution, missing execution evidence remains UNKNOWN. A plan maps the required future verification and must not claim that it ran. A test file existing beside an endpoint is not evidence that the acceptance case is exercised.

For a standalone spec, map its heading, paragraph or other stable locator directly to the relevant case. Locally assigned analysis labels are allowed when labeled as such; never invent official UseCase, ADR or Scenario IDs, or require formal BDD files merely to create this mapping.

**Evidence:** Source locator-to-test/assertion mapping and honest execution status; optional governance files are not prerequisites.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R109, lines 3211–3237.
<!-- endrule:ECB-R109 -->

<!-- rule:ECB-R110 -->
## ECB-R110 — Cover allowed and forbidden state transitions

**Applies when:** A state transition, lifecycle or provider/domain subtype is changed or audited.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Test relevant statuses and provider/domain subtypes, including prohibited transitions and already-completed/replayed operations. Verify that denied transitions create no dependent financial records or external effect. Include construction/category invalid cases when types/schemas change.

**Evidence:** Allowed/forbidden/replayed transition cases and absence of dependent records/effects on denial.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R110, lines 3238–3263; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R29, lines 487–501; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R34, lines 564–578.
<!-- endrule:ECB-R110 -->

<!-- rule:ECB-R111 -->
## ECB-R111 — Assert collection content and business identity

**Applies when:** Verifying collection or financial results.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Assert collection length, IDs, relevant Props and order where business-defined; `toBeDefined()` alone is inadequate. Include empty/duplicate behavior according to its actual contract. Avoid using the same production helper to generate the supposedly independent expected financial result.

**Evidence:** Length, business IDs, relevant Props, business-defined order and explicit empty/duplicate behavior with independent monetary oracles.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R111, lines 3264–3290; `ECB_PROJECT_RULEBOOK.md`, ECB-R112, lines 3291–3314.
<!-- endrule:ECB-R111 -->
