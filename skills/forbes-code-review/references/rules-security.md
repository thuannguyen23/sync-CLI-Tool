# Forbes rules: Security

Apply [authority and evidence](authority.md) and [scoped decisions](decisions.md) before enforcing a card. Read every card in full before assigning applicability; aliases are source lookups, not additional requirements.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `S4` — Verify server authentication, authorization and ownership
- `S7` — Allowlist sensitive output and logs

<!-- rule:S4 -->
## S4 — Verify server authentication, authorization and ownership

**Applies when:** An entrypoint performs protected resource or financial behavior.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R115`.

**Requirement:**

Verify the actual route's authentication middleware, allowed roles, FunctionType and resource ownership/tenant restrictions before protected behavior. A supplied user/account/resource ID is not proof of ownership. Check every entry point, including cron/alternate paths that invoke the same operation. For money operations whose endpoint requires 2FA, verify the actual `validateAuthenticator()` or established equivalent. Do not infer which role or 2FA policy is allowed without the designated endpoint source.

**Schematic before:** a valid session may supply another customer's bankAccountId. **After:** the server's authenticated identity is checked against the target resource before any financial/provider effect. Tests exercise the real route/middleware behavior rather than a dummy 401 handler.

**Evidence:** Real authentication/roles/FunctionType/ownership/tenant/required-2FA path before effects, including alternate entrypoints.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S4; `Improvement_document_v1.xlsx`, Review_Check_List!C12:E14; `ECB_PROJECT_RULEBOOK.md`, ECB-R115, lines 3373–3397.
<!-- endrule:S4 -->

<!-- rule:S7 -->
## S7 — Allowlist sensitive output and logs

**Applies when:** Returning, logging or storing diagnostic/test data that may contain sensitive fields.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Aliases:** `ECB-R094`.

**Requirement:**

Never log or return raw credentials, tokens, OTP, secret keys, private service-account material, card security data, unnecessary KYC/PII, or full provider requests/responses containing them. Use the actual response/log allowlist or proven masking. Preserve enough safe correlation/provider error context for diagnosis without secret disclosure. Check successful and failed paths, error serialization and test fixtures. A helper called mask or safe does not establish effectiveness without inspecting fields.

**Evidence:** Actual allowlisted/masked fields on success/error paths and enough safe correlation without secret or unnecessary PII disclosure.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S7; `Improvement_document_v1.xlsx`, Review_Check_List!C30:E30; `ECB_PROJECT_RULEBOOK.md`, ECB-R083, lines 2457–2484; `ECB_PROJECT_RULEBOOK.md`, ECB-R094, lines 2781–2811.
<!-- endrule:S7 -->
