# Worked decision examples

These are schematic output fragments, not complete reports, verified project symbols or business requirements. A real report must include the full rule/file ledger required by coverage-protocol.md.

## A. A convention violation is sufficient

An in-scope command has the required phases but uses a three-line marker where ECBS-C4 requires the exact five-line JSDoc. The source and applicability are established.

- ECBS-C4: FAIL, with exact location and required shape.
- Result: NON_COMPLIANT, even if every other assessed rule passes.
- Severity: P3 when the demonstrated impact is convention compliance only.
- Do not compute a grade, discount the rule, or call the change eligible because it is 'minor'.

## B. A necessary boundary is unread

A Repository maps data correctly, but the material locked schema defining validation is unavailable. No violated invariant is yet demonstrated.

- Relevant schema/construction rule: UNKNOWN with exact missing export/ref.
- Result: INCONCLUSIVE until the necessary source is inspected.
- Other proven findings, if any, still make the result NON_COMPLIANT.
- Reading a local reexport or copying an old profile is insufficient evidence of the dependency's current behavior.

## C. Standalone specification

The user supplies spec.md and a project source ZIP. The feature's requirements and relevant code are available; no ADR, BDD or Specs repository is supplied or required.

- Extract local RQ keys from actual headings/lines.
- Review all applicable cards, with NA justified for absent responsibilities.
- Missing optional artifacts create no UNKNOWN or failure.
- Do not invent official IDs or demand a migration before reviewing.

## D. Actual project architecture

An infrastructure Delegator reads a Table and hydrates the same Domain from a provider under an applicable contract. I/O alone is not a pure-Coordinator violation. Inspect each selected branch, identity, mapping, return shape and actual effects. A separate application helper, if present, has the conditional pure-coordination rules.

## E. Source-defined legacy scope

An existing filtered findAllBy method is outside an explicit naming migration. The source's new-method ManyBy clause alone does not make that historical name a failure. Inspect actual filtering/cardinality/return shape under the applicable contract; a wrong result still fails. A newly introduced method must follow the new-method naming rule. Report uncertainty about newness only when it changes that assessment.

## F. Validation is not semantic proof

A syntactically complete ledger claims PASS with invented source locators. The validator may accept its structure; the review is still invalid as evidence. Reopen real files, verify every claim and correct the ledger. Never describe rule_gate.py as an AST analyzer, architectural test, automated code review or proof of actual reading.
