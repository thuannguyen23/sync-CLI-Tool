# Fixed Forbes review scoring

## Contents

- [Contract and scope](#contract-and-scope)
- [Fixed rubric](#fixed-rubric)
- [Evidence and statuses](#evidence-and-statuses)
- [Findings and severity](#findings-and-severity)
- [Calculation and verdict](#calculation-and-verdict)
- [CLI and input](#cli-and-input)
- [Illustrative fixture](#illustrative-fixture)
- [Required evidence audit](#required-evidence-audit)

## Contract and scope

Use `assets/review-rubric.json` as this bundle's versioned source of criterion IDs and weights. Use `scripts/score_review.py` for validation and arithmetic. Do not invent a per-review rubric, scale weights to the files available, reward urgency, or resurrect legacy rule-card penalties. A rule's historical numeric wording is not a second deduction.

Record the exact agreed scope, source/file inventory, revision identity, and limitations before assessing criteria. A final score concerns only that scope. Do not silently narrow a request to review a full PR into a review of whichever snippets were accessible.

Set `scope.complete` to `true` only after the entire agreed scope and necessary source inventory are accessible and assessed, with no material unresolved specification, rule-authority, or evidence gaps. A full PR that is unavailable is incomplete even if every supplied snippet has been read. A genuinely agreed focused-layer/design review may be complete for that narrow scope; its score is not a full-PR readiness determination. `limitations` must be empty when `complete` is true. Record contextual notes separately rather than hiding unresolved gaps by deleting their descriptions.

The script can check the declaration's shape and reject `complete: true` with nonempty limitations. It cannot verify that the inventory is complete, that a source was read, or that an assertion is true. An UNKNOWN criterion withholds the final score even if someone declares the scope complete.

## Fixed rubric

The 38 criteria always total **100 points**. The budget is fixed across reviews; exempt criteria retain their weight without becoming verified credit.

| File/layer cluster | Fixed criteria and weights | Total |
|---|---|---:|
| Controller | CTR-01 boundary 4; CTR-02 HTTP/validation 3; CTR-03 composition/client lifecycle 3 | 10 |
| UseCase | UCA-01 orchestration 4; UCA-02 phases/outputs 4; UCA-03 exact comments 1; UCA-04 DI/order 2; UCA-05 spec traceability 3 | 14 |
| Delegator | DEL-01 strategy selection/reachability 2; DEL-02 branch capability/result contracts 2 | 4 |
| Service | SVC-01 queries/guards 3; SVC-02 create/update delegation 3; SVC-03 execution/persistence 2; SVC-04 narrow DI 2 | 10 |
| Domain | DOM-01 construction 3; DOM-02 behavior/immutability 3; DOM-03 collection ownership 2; DOM-04 errors 2; DOM-05 value/type invariants 2 | 12 |
| IRepository | IRP-01 capability segregation 3; IRP-02 framework independence 3 | 6 |
| Repository / Table / Database | DBR-01 persistence/query ownership 3; DBR-02 mapping 3; DBR-03 absence/errors 2; DBR-04 transaction injection 2 | 10 |
| APIRepository | APR-01 client/config 2; APR-02 mapping 2; APR-03 failures/timeouts 2; APR-04 retry/idempotency contract 2 | 8 |
| Integrity | INT-01 money/rounding 3; INT-02 concurrency/atomicity 3; INT-03 side effects/actual transaction boundary 4 | 10 |
| Security | SEC-01 auth/ownership 3; SEC-02 redaction 2; SEC-03 security input/error/allowlists 3 | 8 |
| TestsCoding | TST-01 meaningful regressions/observed checks 4; TST-02 typing/imports 2; TST-03 naming/minimal change 2 | 8 |

The rubric's `inspect` text defines each criterion's assessment focus. Applicable rule cards and scoped decisions define the actual requirements. Read them before concluding that a violation exists. A criterion label is not independent authority to invent a coding restriction.

## Evidence and statuses

Include **every criterion exactly once**, with one uppercase status:

| Status | Meaning | Required assessment evidence |
|---|---|---|
| PASS | All applicable parts of the criterion were verified within the agreed scope. | A concrete reason and source/check evidence showing compliance. Absence of an observed failure is insufficient. |
| FAIL | At least one applicable requirement is demonstrably violated. | A concrete condition, reason, evidence, and one or more linked finding records. A missing file is not itself a code violation. |
| NA | The criterion is established to be inapplicable to the agreed scope. | A reason and inventory/contract evidence proving nonapplicability. Do not use NA to replace unavailable evidence. |
| UNKNOWN | Applicability, source authority, implementation, or verification is materially unresolved. | Explain the gap and the evidence needed to resolve it; retain available evidence when useful. |

`--init` sets all criteria to UNKNOWN, supplies empty evidence/finding arrays, and declares the scope incomplete. There is no all-PASS default or automatic conversion of unknowns to exemptions.

A complete assessment with all 38 criteria marked NA is invalid and is rejected. Exempting every criterion establishes no assessed review, so it cannot produce PASS/100. Legitimate focused-layer exemptions remain supported: a final assessment must contain at least one applicable PASS or FAIL, and the remaining justified NA weights stay visible. An incomplete all-NA declaration remains INCONCLUSIVE with a null score; it is not a completed review.

For PASS, FAIL, and NA, provide nonblank, meaningful reasons and nonempty evidence arrays. Evidence strings should identify exact source files/locations, a diff range and revision, a designated spec section, a rule/decision, or an observed check command/result. Use an accurately identified snippet location when original line numbers are unavailable. Do not invent lines, tests, file existence, approval, or runtime incidents.

The script rejects empty evidence and obvious placeholder text, but it cannot determine whether a generic phrase is meaningful or whether cited evidence supports the status. Human/agent review must make that determination.

For TST-01, distinguish test code review from actually observed execution. Record NOT_RUN for unexecuted checks in the review. If a required relevant check has no observed result, the verification portion remains UNKNOWN. If a check is genuinely inapplicable, evidence the reason. “No test failures observed” does not mean tests passed, and cannot increase the score.

## Findings and severity

Each FAIL references at least one record in the top-level `findings` array. A finding has one unique `id`, one primary `criterion`, one severity, one or more supporting `rules`, a concrete `location`, and a meaningful `summary`. Use `CODE_DEFECT` when the demonstrated defect has no applicable project-rule ID. The full prose review should also state condition, effect, correction, and evidenced change origin.

Assign each root cause to **one primary criterion**. Supporting rule aliases and cross-layer consequences explain the finding without creating extra deductions. Several independent findings may fail the same criterion; the criterion's weight is deducted only once. Another criterion may fail only for a separately demonstrated requirement/condition, not a relabeling of the same root cause. The script enforces one primary criterion per finding; detecting semantic duplicates remains a reviewer obligation.

Examples of primary placement: a direct Controller/Table business write belongs to CTR-01; a Service's concrete infrastructure dependency belongs to SVC-04; unsafe financial arithmetic belongs to INT-01; an external money effect within the actual DB transaction lifetime belongs to INT-03. Do not add a separate deduction solely because a second rule card describes the same operation.

Classify severity by demonstrated impact and applicability, separately from criterion weight:

| Severity | Impact guidance | Readiness effect |
|---|---|---|
| P0 | A demonstrated critical condition such as an exploitable protected-money boundary, unrecoverable financial corruption, or exposed credentials at critical impact. | BLOCK; verdict FAIL regardless of score. |
| P1 | A demonstrated high-impact correctness/security issue or material mandatory architecture/transaction violation that must be corrected before approval. | BLOCK; verdict FAIL regardless of score. |
| P2 | A demonstrated defect or convention violation requiring correction, without established P0/P1 impact. | NEEDS_CHANGES when scope/evidence is complete. |
| P3 | A demonstrated low-impact issue such as an applicable exact comment or minor naming defect. | NEEDS_CHANGES when scope/evidence is complete. |

Do not promote every source rule labeled BLOCK to P1. An exact-comment violation ordinarily has P3 impact; its fixed deduction remains one point. Do not downgrade a money/security blocker to obtain a high-score approval. Uncertainty is not severity: report unproven exposure as UNKNOWN or a bounded question, while retaining any separately demonstrated unsafe condition.

## Calculation and verdict

Let **F** be the sum of failed criterion weights, **U** unknown weights, **V** verified PASS weights, and **E** exempt NA weights. Always report all four; `F + U + V + E = 100`.

- With a complete agreed scope and no UNKNOWN criteria: **score = 100 − F**.
- Otherwise: **score = null**; withhold a final numeric score.
- The arithmetic interval is **[100 − F − U, 100 − F]**.
- NA weight stays in the fixed denominator but is reported as **exempt**, never verified.

Do not publish the upper bound as the score. The interval describes the declared rubric assessments within the supplied scope, not the quality of an unavailable full PR. If the scope is incomplete but all criterion statuses are otherwise resolved, the interval can collapse to one number while `score` still remains null. That number is not a complete-review score.

Verdict precedence is deterministic:

1. Any proven P0/P1 finding → **FAIL**, even when scope is incomplete. The final score still remains null if scope/evidence is incomplete.
2. Otherwise, incomplete scope or any UNKNOWN → **INCONCLUSIVE**.
3. Otherwise, one or more confirmed P2/P3 findings → **NEEDS_CHANGES**.
4. Otherwise, all criteria PASS/NA with at least one PASS → **PASS**, score 100, with exempt weight disclosed. An all-NA complete assessment is rejected before scoring.

PASS is a review result for the declared scope. No result grants automatic PR, merge, deployment, message-sending, or other external-action approval.

## CLI and input

Run from the skill directory, or provide the absolute script path:

```bash
python3 scripts/score_review.py --init
python3 scripts/score_review.py assessment.json
python3 scripts/score_review.py assessment.json --markdown
python3 scripts/score_review.py - < assessment.json
python3 scripts/score_review.py assets/review-score-example.json --markdown
```

`--init` emits JSON to stdout. Save it to the review's working artifact only when needed, then fill it from evidence. The scorer itself reads local JSON and writes only stdout/stderr; it makes no external calls and changes no files or approval states.

Use the generated `rubric_version`. Supply a `scope` object with `id`, `mode`, `base`, `head`, `complete`, `files`, and `limitations`. The accepted modes are exactly `changeset`, `snapshot`, `snippet`, and `layer`; unknown spellings and arbitrary modes are rejected. Use `changeset` for a diff or PR, `snapshot` for an agreed full snapshot audit, `snippet` for an explicitly agreed excerpt review, and `layer` for an agreed focused layer/design assessment. A mode does not authorize silently narrowing a full-PR request.

`base`/`head` may be null when unknown or inapplicable; a complete `changeset` requires both. `files` is the agreed source/file inventory, not an inferred list of changed files. For another accepted mode, describe the actual source identity and completeness in the review. Do not choose a non-changeset mode merely to bypass missing base/head evidence for a changeset request.

Each check has `id`, `status`, `reason`, `evidence` (array of strings), and `findings` (array of IDs, empty except for FAIL). Weights cannot be supplied or overridden in a check. Every global finding must be referenced once, and its primary criterion must match the referring FAIL. Additional prose may remain in the report; the scorer uses the required finding fields above.

Valid assessments return exit code 0 even when the verdict is FAIL: a review finding is not a malformed input. Invalid JSON, duplicate JSON keys, missing/duplicate/unknown criteria, invalid statuses/severities/scope modes, all-NA complete assessments, inconsistent findings, unsupported per-check fields, and missing required evidence return exit code 2 with a concise error on stderr. The exit code is not an approval gate; consume the explicit verdict and coverage fields.

## Illustrative fixture

`assets/review-score-example.json` is an **arithmetic fixture**, not an ECB change review. The fixture stipulates all other criteria PASS solely to demonstrate the format and declares these two violations:

- EX-01 / UCA-01: a UseCase directly performs a material financial repository write across the required Service boundary; P1; weight 4.
- EX-02 / UCA-03: its preparation phase omits the prescribed exact comment block; P3; weight 1.

Its complete fixture calculation is **100 − 4 − 1 = 95/100**. Its verdict is **FAIL / BLOCK** because EX-01 is P1. A high numeric score cannot override that finding. Its PASS reasons are explicitly synthetic; never copy them into a live review as evidence.

For a partial illustration, retain both failures, mark CTR-01 UNKNOWN (weight 4), and set scope incomplete with the actual limitation. Then `F = 5`, `U = 4`, the interval is **91–95/100**, and **score = null**. The proven P1 still makes the verdict FAIL. Without a P0/P1 finding, an incomplete assessment is INCONCLUSIVE, even if its upper bound is high.

## Required evidence audit

Before delivering a scored review, independently inspect whether each PASS/FAIL/NA is supported; whether omitted sources should be UNKNOWN; whether spec/rule conflicts remain; whether the complete flag matches the actual requested scope; and whether each root cause is deducted only once. Reconcile any discrepancies in the assessment and rerun the scorer. Record the reviewed revision and exact observed checks without claiming that arithmetic validation ran application tests.

The script validates declarations and calculation. It does not inspect code, fetch a PR, read cited sources, classify severity, establish test truth, or authorize readiness. These remain evidence-based reviewer responsibilities.

## Cross-project layer coverage

Rubric `forbes-review-v1` contains 38 criteria, 11 groups and a fixed 100-point budget. DEL-01/DEL-02 assess strategy selection and branch contracts; Repository/Table/Database use DBR-01 through DBR-04. Pure application-coordination source rules apply only when that responsibility exists and route to UCA-01; they do not impose no-I/O on Delegators. Provider mapping, effect ordering and retry have their own primary criteria when they are the demonstrated root cause. Never charge one root cause twice. Structural-only coverage is incomplete evidence, not NA or a final score.
