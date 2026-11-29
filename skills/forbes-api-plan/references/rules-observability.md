# Forbes rules: Observability and alternate entrypoints

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECB-R096` — Make inconsistency logs actionable
- `ECB-R097` — Name scheduled/command work by business action
- `ECB-R098` — Preserve manual-flow guards in alternate paths
- `ECB-R099` — Explain every alert-triggering inconsistency

<!-- rule:ECB-R096 -->
## ECB-R096 — Make inconsistency logs actionable

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `INT-03`. **Aliases:** None.

Report current, expected, source-of-expected and relevant business/provider identifiers safely. Differences need their units/source/time meaning; a generic mismatch message does not identify a reconciliation target. Do not log secrets/PII to achieve detail.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R096, lines 2840–2869.
<!-- endrule:ECB-R096 -->

<!-- rule:ECB-R097 -->
## ECB-R097 — Name scheduled/command work by business action

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-03`. **Aliases:** None.

Keep cron/command responsibilities coherent and reusable through the same application/domain path. Entrypoints perform scheduling, dependency construction and safe reporting; they do not become a second implementation of domain formulas or arbitrary giant workflow files.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R097, lines 2870–2899; `Improvement_document_v1.xlsx`, Claims!B3.
<!-- endrule:ECB-R097 -->

<!-- rule:ECB-R098 -->
## ECB-R098 — Preserve manual-flow guards in alternate paths

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SEC-01`. **Aliases:** `GANO-R13`.

Cron, commands and alternate entry points preserve the canonical manual operation's business eligibility/state guards and required authorization context. Do not bypass cancellation/closed-account/provider-subtype constraints because no HTTP middleware is present.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R098, lines 2900–2923; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R13, lines 242–254.
<!-- endrule:ECB-R098 -->

<!-- rule:ECB-R099 -->
## ECB-R099 — Explain every alert-triggering inconsistency

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `INT-03`. **Aliases:** `GANO-R31`.

If a predicate can detect several inconsistency categories, alert content covers each one. A newly added condition must not produce an empty or misleading alert assembled for only the older conditions. Test that trigger reasons and message fields remain aligned.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R099, lines 2924–2955; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R31, lines 519–533.
<!-- endrule:ECB-R099 -->
