# Forbes rules: Webhook

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `S6` — Verify authenticity, replay and terminal-state safety

<!-- rule:S6 -->
## S6 — Verify authenticity, replay and terminal-state safety

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SEC-03`. **Aliases:** None.

Check the provider's exact webhook authentication/signature contract, signed bytes/headers and freshness requirement where the provider specifies one. Validate event ID, event type/schema and target resource before effects. Prevent duplicate/reordered callbacks from repeating money movement or reversing a terminal state. Preserve safe event correlation/audit evidence; do not log secret signature material or entire sensitive payloads.

**Schematic before:** trust JSON `status: success` and create another credit on each delivery. **After:** verify signature/schema, resolve the event/target under the stable identity contract, and perform an atomic idempotent transition. Do not invent an HMAC algorithm or allowed clock window from this generic rule.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S6; `ECB_PROJECT_RULEBOOK.md`, ECB-R088, lines 2607–2633; `ECB_PROJECT_RULEBOOK.md`, ECB-R114, lines 3345–3372.
<!-- endrule:S6 -->
