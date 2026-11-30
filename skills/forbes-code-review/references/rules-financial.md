# Forbes rules: Financial integrity

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-G1` — Use decimal arithmetic and resolve rounding explicitly
- `S9` — Persist evidence for reconciliation and causal movements

<!-- rule:ECBS-G1 -->
## ECBS-G1 — Use decimal arithmetic and resolve rounding explicitly

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `INT-01`. **Aliases:** `ECB-R064`; `ECB-R112`; `GANO-R37`; `GANO-R38`.

For money, balances, prices, rates and decimal amounts, use the existing decimal helpers; do not use JavaScript `+ - * /`, Math.round, toFixed or parseInt to implement monetary arithmetic/rounding. Integer loop/counter operations are outside this rule. Inspect operand meaning before reporting a financial violation. Source G1 names `addByDecimal`, `minusByDecimal`, `timesByDecimal`, `divideByDecimal`; rulebook R064 uses plus/multiply variants. Verify exact current exports and never invent a helper.

**Schematic before:** `const balanceUpdated = balance + amount`. **After:** `const balanceUpdated = addByDecimal(balance, amount)` in the owning Domain; verify the import and business sign. Do not encode subtraction by hiding a negated amount in an addition if the domain contract calls for explicit subtraction.

**Material rounding conflict:** archive G1 says default HALF_UP at currency precision; curated R38 says round down currency calculations; workbook Review_Check_List row26 explicitly chooses `convertMoneyRoundDown` or `convertMoneyGeneralRound` by business. Do not select by date/title or assume a helper name proves its mode. Confirm currency precision, positive/negative behavior, mode, operation order and rounding stage, with an independent expected value. Unresolved money-affecting rounding remains a question, not a silent default. USD=2/JPY=0 in the archive are illustrative, not authority for every currency/product.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/15-financial-coding-oop-rules.md.docx`, §G1; `coding-guidelines.mdc`, lines 66–68; `ECB_PROJECT_RULEBOOK.md`, ECB-R064, lines 1854–1878; `ECB_PROJECT_RULEBOOK.md`, ECB-R112, lines 3291–3314; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R37, lines 611–623; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R38, lines 624–635; `Improvement_document_v1.xlsx`, Review_Check_List!C26:E27.
<!-- endrule:ECBS-G1 -->

<!-- rule:S9 -->
## S9 — Persist evidence for reconciliation and causal movements

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `INT-03`. **Aliases:** `ECB-R089`; `ECB-R092`; `GANO-R28`; `GANO-R29`.

A material provider/money flow persists the business/common operation ID, provider reference, actor/source, state and retry/reconciliation information needed to restore correctness. Remote success followed by DB failure needs an explicit compensation/reconciliation path, not log-only handling. Keep required immutable movement/history. Derived balances/units must be reconstructable from causal records, not unexplained totals.

Do not create dependent money-movement work when the causal withdrawal/transaction cannot be produced. Persist reconciliation-critical rejected events durably and idempotently where the business flow requires them; do not confuse a rejected command with a missing record.

**Schematic before:** catch a provider-success/local-failure mismatch, log and return success. **After:** preserve the stable reference and recoverable state so the designated reconciliation operation can complete/compensate exactly once.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S9; `ECB_PROJECT_RULEBOOK.md`, ECB-R089, lines 2634–2668; `ECB_PROJECT_RULEBOOK.md`, ECB-R092, lines 2721–2752; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R28, lines 472–486; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R29, lines 487–501.
<!-- endrule:S9 -->
