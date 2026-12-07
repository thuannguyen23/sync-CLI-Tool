# Forbes rules: Observability and alternate entrypoints

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECB-R096` — Make inconsistency logs actionable
- `ECB-R097` — Name scheduled/command work by business action
- `ECB-R098` — Preserve manual-flow guards in alternate paths
- `ECB-R099` — Explain every alert-triggering inconsistency

<!-- rule:ECB-R096 -->
## ECB-R096 — Make inconsistency logs actionable

**Applies when:** Reporting an operational/financial inconsistency.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Report current, expected, source-of-expected and relevant business/provider identifiers safely. Differences need their units/source/time meaning; a generic mismatch message does not identify a reconciliation target. Do not log secrets/PII to achieve detail.

**Evidence:** Safe current/expected values, units/time/source of expectation and actionable correlation/target identifiers.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R096, lines 2840–2869.
<!-- endrule:ECB-R096 -->

<!-- rule:ECB-R097 -->
## ECB-R097 — Name scheduled/command work by business action

**Applies when:** A cron/job/CLI or scheduled command is in scope.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Keep cron/command responsibilities coherent and reusable through the same application/domain path. Entrypoints perform scheduling, dependency construction and safe reporting; they do not become a second implementation of domain formulas or arbitrary giant workflow files.

**Evidence:** Business-action responsibility and reused application/domain path; scheduling/composition remains distinct from domain algorithms.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R097, lines 2870–2899; `Improvement_document_v1.xlsx`, Claims!B3.
<!-- endrule:ECB-R097 -->

<!-- rule:ECB-R098 -->
## ECB-R098 — Preserve manual-flow guards in alternate paths

**Applies when:** An alternate entrypoint invokes behavior also available through a canonical/manual flow.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `GANO-R13`.

**Requirement:**

Cron, commands and alternate entry points preserve the canonical manual operation's business eligibility/state guards and required authorization context. Do not bypass cancellation/closed-account/provider-subtype constraints because no HTTP middleware is present.

**Evidence:** Matched business/state/provider/authorization guards across entrypoints, including paths without HTTP middleware.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R098, lines 2900–2923; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R13, lines 242–254.
<!-- endrule:ECB-R098 -->

<!-- rule:ECB-R099 -->
## ECB-R099 — Explain every alert-triggering inconsistency

**Applies when:** An inconsistency predicate can trigger an operational alert.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `GANO-R31`.

**Requirement:**

If a predicate can detect several inconsistency categories, alert content covers each one. A newly added condition must not produce an empty or misleading alert assembled for only the older conditions. Test that trigger reasons and message fields remain aligned.

**Evidence:** Every trigger category mapped to accurate alert fields/content and regression cases for new conditions.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R099, lines 2924–2955; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R31, lines 519–533.
<!-- endrule:ECB-R099 -->
