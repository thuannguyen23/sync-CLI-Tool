# Forbes rules: Webhook

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `S6` — Verify authenticity, replay and terminal-state safety

<!-- rule:S6 -->
## S6 — Verify authenticity, replay and terminal-state safety

**Applies when:** Receiving or processing a provider webhook/callback.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** None.

**Requirement:**

Check the provider's exact webhook authentication/signature contract, signed bytes/headers and freshness requirement where the provider specifies one. Validate event ID, event type/schema and target resource before effects. Prevent duplicate/reordered callbacks from repeating money movement or reversing a terminal state. Preserve safe event correlation/audit evidence; do not log secret signature material or entire sensitive payloads.

**Schematic before:** trust JSON `status: success` and create another credit on each delivery. **After:** verify signature/schema, resolve the event/target under the stable identity contract, and perform an atomic idempotent transition. Do not invent an HMAC algorithm or allowed clock window from this generic rule.

**Evidence:** Provider-defined signed bytes/headers, authenticity/schema/target checks and duplicate/reordered terminal-state protection.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S6; `ECB_PROJECT_RULEBOOK.md`, ECB-R088, lines 2607–2633; `ECB_PROJECT_RULEBOOK.md`, ECB-R114, lines 3345–3372.
<!-- endrule:S6 -->
