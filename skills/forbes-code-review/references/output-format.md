# Review report contract

Answer in the user's language. Preserve exact identifiers and source locators.

## 1. Verdict and scope

```text
Result: COMPLIANT / NON_COMPLIANT / INCONCLUSIVE
Eligibility: eligible within the declared scope / not eligible / not established
Scope: repository + ref or snapshot/root + feature/layer boundaries
Rule coverage: total canonical rules; PASS / FAIL / NA / UNKNOWN counts
Code coverage: fully read / in-scope files; incomplete dependencies disclosed
Validation: actual rule_gate.py result, or manual check + NOT_RUN reason
```

Any proven applicable violation means NON_COMPLIANT, regardless of severity. Disclose unknowns alongside that result; do not let an incomplete review hide known violations. With no proved violation but material missing evidence, use INCONCLUSIVE. INVALID is a malformed/stale ledger to repair, never a compliance claim. An explicitly wrong target returns SCOPE_MISMATCH with identity evidence instead of a substantive assessment.

## 2. Layer and file coverage

| Layer | Fully reviewed / in-scope files | PASS | FAIL | NA | UNKNOWN | Findings / remaining evidence |
|---|---|---|---|---|---|---|

Show Controller, UseCase, Service, Domain/VO, ports, Repository/Mapper, Table/Database/Collection, Delegator and provider distinctly when present. Counts describe coverage, not a grade. Include the individual file inventory and exact rule mapping; do not hide unreviewed files behind a directory total.

| Feature | Layer | Exact file + symbol | Scope role | Read depth / trace | Rule IDs | State / findings |
|---|---|---|---|---|---|---|

For nontrivial infrastructure/provider paths, include the actual call chain with each branch, public versus private return types, mapping/identity/validation owner, real DB handle and commit/effect boundary.

## 3. Findings by layer

| ID | Severity | Location + source ref | Rule IDs + source clauses | Demonstrated violation / impact | Smallest correction |
|---|---|---|---|---|---|

Group related locations in one root-cause finding. Keep separate rule ledger rows for every violated rule. Explain origin and whether the behavior is in scope. Put unrelated legacy suggestions in notes, never an invented failure. Preserve exact source formatting requirements as findings when applicable.

## 4. Complete rule ledger

| Canonical ID | Layer / card | Status | Exact evidence | NA/UNKNOWN reason or finding IDs |
|---|---|---|---|---|

Account for **every** ID exactly once. Keep the full ledger in the report appendix or an available task artifact; a count, selection of failures or 'all other rules pass' is insufficient. An available file must follow the environment's artifact-saving rules. Do not claim a file exists or is saved without verification.

## 5. Requirements and checks

| Requirement | Source / accepted status | Behavior + paths | Evidence | Status |
|---|---|---|---|---|

| Check | Actual command / inspection | Target ref | Result | Limit / why necessary |
|---|---|---|---|---|

Use PASSED/FAILED only for observed execution, NOT_RUN/UNAVAILABLE for unperformed checks. Code inspection is identified separately. Copy no status from a historical pattern or Specs dashboard.

## 6. Remaining questions and remediation

| ID | Missing/conflicting fact | Source evidence | Affected rule/requirement | Exact needed answer |
|---|---|---|---|---|

Name only material unresolved questions after using available evidence. Optional governance artifacts need no request. Finish with the concrete correction order and the declared scope of the result; no automatic merge/deploy/production claim.
