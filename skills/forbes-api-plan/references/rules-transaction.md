# Forbes rules: Transaction and concurrency

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-G2` — Keep banking/provider effects outside DB transactions
- `S5` — Protect retryable financial commands from replay
- `S8` — Preserve atomic and concurrent invariants
- `ECB-R091` — Report committed outcomes only

<!-- rule:ECBS-G2 -->
## ECBS-G2 — Keep banking/provider effects outside DB transactions

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `INT-03`. **Aliases:** `S3`; `ECB-R087`; `ECB-R090`.

Trace the transaction callback through UseCase → Service → Repository/client and every awaited promise. Banking/crypto/payment-provider side effects cannot be rolled back by MySQL. An API call after DB Promise.all is still inside the transaction if the enclosing callback has not returned. Constructing a dependency alone is not an external effect.

**Schematic before:** begin a MySQL transaction, await local writes, call a transfer provider, and only then commit. The provider effect cannot be rolled back with that database. **After:** separate the DB atomic unit from the provider step with the explicitly designed stable operation identity, durable status and reconciliation/compensation behavior. Do not invent an irreversible sequence from a generic sketch.

The original critical table explicitly exempts the established mail Service that writes a Firestore mails document after DB write promises for a background trigger. Preserve that narrow convention when applicable, but do not claim cross-store atomic rollback or extend it to banking/crypto calls.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G2; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S3; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/20-critical-auto-fail.md.docx`, §TX-UNSAFE / MailService exception; `ECB_PROJECT_RULEBOOK.md`, ECB-R087, lines 2572–2606; `ECB_PROJECT_RULEBOOK.md`, ECB-R090, lines 2669–2695.
<!-- endrule:ECBS-G2 -->

<!-- rule:S5 -->
## S5 — Protect retryable financial commands from replay

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `INT-02`. **Aliases:** `ECB-R088`.

Identify a stable business/provider operation key, uniqueness/state constraint and duplicate/retry result. An accepted event or timeout retry must not create a second debit, credit, transfer, settlement or terminal transition. Reject or safely return the established result for duplicate/reordered requests according to the contract. Distinguish local idempotency from the provider's retry guarantee. Rulebook R088 includes architecture-derived guidance; original S5 explicitly adds replay safety, so still prove the operation is replay-sensitive.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S5; `ECB_PROJECT_RULEBOOK.md`, ECB-R088, lines 2607–2633.
<!-- endrule:S5 -->

<!-- rule:S8 -->
## S8 — Preserve atomic and concurrent invariants

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `INT-02`. **Aliases:** `ECB-R023`.

Dependent writes in one database atomic unit either commit together or roll back together. Every participating Repository/Table must use the same intended transaction-bound MySQLDatabase/connection, or the same Firestore transaction for that separate store; no pool/global-client write escapes. A MySQL transaction and a Firestore transaction do not establish distributed atomicity merely because both exist. Read-modify-write financial/state changes need the actual approved lock, unique constraint, version check or conditional update strategy. An earlier QueryService check alone does not prevent concurrent change. Promise.all is for genuinely independent operations; ordering a dependency incorrectly can violate a business invariant even inside a transaction.

**Schematic before:** one Repository uses the intended transaction-bound MySQLDatabase while another uses a different pool; the writes do not share atomic ownership. **After:** both receive the same intended database/connection; a controlled second-write failure verifies rollback of the first, and concurrency checks exercise the actual transition contract.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S8; `ECB_PROJECT_RULEBOOK.md`, ECB-R022, lines 632–659; `ECB_PROJECT_RULEBOOK.md`, ECB-R023, lines 660–690; `Improvement_document_v1.xlsx`, Review_Check_List!C5:E5.
<!-- endrule:S8 -->

<!-- rule:ECB-R091 -->
## ECB-R091 — Report committed outcomes only

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `INT-02`. **Aliases:** None.

Increment result counters, publish success and record success logs only after the operation is durably successful under its transaction/provider contract. A prepared object or started promise is not a committed outcome. On rollback or provider ambiguity, record the actual failure/pending state rather than a false successful count.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R091, lines 2696–2720.
<!-- endrule:ECB-R091 -->
