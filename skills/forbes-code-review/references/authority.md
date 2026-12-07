# Source authority and scope

## Source roles

| Role | Accepted evidence | Use |
|---|---|---|
| Task authority | User-designated spec.md, task/conversation text, issue, document, PDF, spreadsheet, ZIP or linked source | Required business behavior |
| Engineering requirements | Applicable project instructions and supplied technical conventions, with their explicit exceptions | Permitted implementation forms; canonical cards summarize the clauses |
| Implementation evidence | Actual selected repository/ref or snapshot, interfaces, callers, schemas and tests | Existing paths, contracts, effects and reuse candidates |
| Supporting context | Historical reviews, examples, research, roadmaps and process proposals | Motivation and investigation; adoption must be established before enforcement |
| Skill procedure | Reading, coverage, evidence and report requirements | How to perform this task; never an invented customer requirement |

## Specification source independence

Accept the source the user actually supplies. A standalone `spec.md` plus a source ZIP is sufficient when their contents resolve the task. No Specs repository, connector, other skill, ADR, BDD file, C4 model, registry, hook or official identifier is a prerequisite. Do not search for such artifacts merely to fill a template.

Use an adopted ADR, acceptance scenario, architecture boundary or traceability contract when the user supplies/designates it or the task's authoritative source makes it applicable. Apply the same semantic checks to ordinary prose: actors, conditions, result, errors, permissions, state and effects. Missing **optional** artifacts alone never cause FAIL, UNKNOWN, BLOCKED or additional work. Mark their artifact rows NOT_APPLICABLE and explain briefly; still evaluate the underlying requirements that do apply.

Read every relevant supplied source fully, preserving its locator and revision/hash when available. Distinguish accepted requirements, draft/discovery questions, examples and observed behavior. Do not infer authority from hosting service, filename, age, upload order, default branch, merge status or a repeated example. Do not invent source contents, official IDs, approvals or decisions. Local `RQ-01` / `S01` keys are analytical labels, not official UseCase/Scenario IDs.

## Resolve applicable conflicts

1. Apply the user's explicit current scope and decisions; record their exact source.
2. Check responsibility and applicability before calling two clauses contradictory. Construction invariants and contextual Service errors can coexist; internal adapter contracts and Domain ports are different boundaries.
3. Apply a documented exception only within its stated scope. A pure-build dependent query does not permit persistence in preparation. A new-method naming clause does not authorize a whole-file migration.
4. Consult [decisions](decisions.md). Its 37 CFX entries are conditional source disagreements, not 37 automatic task blockers. Reconcile only with evidence; do not silently declare one attachment superior.
5. Expose a genuinely material unresolved conflict with both locators, the affected design/behavior and the smallest question needed. Plan: BLOCKED. Review: UNKNOWN for that rule, while reporting independent proven violations.
6. Follow complete callers and boundaries. A provider call after `Promise.all` can still precede transaction commit; an observed pattern can therefore be a counterexample.

## Project and change scope

Use only Forbes implementation evidence and this bundle's [project scope](project-scope.md). Source IDs containing another project's name preserve provenance; they do not authorize architecture or code reuse across projects. A different implementation target returns SCOPE_MISMATCH. Investigate missing identity before asking a precise question.

For changesets, distinguish introduced defects, existing behavior newly exposed or relied upon, unrelated legacy observations and origin undetermined. Gate on all proven applicable violations in the agreed scope; report unrelated debt separately. A snapshot/full-module audit includes existing in-scope behavior, subject to each clause's stated applicability. Do not widen a rename into unrelated migrations.

## Evidence quality

Record exact path + symbol/lines + selected ref; for attachments use filename + internal path/section, and for spreadsheets tab/cell/range. Do not invent line numbers. Label schematic examples and proposed NEW paths. A source not needed by the task is not an access blocker; a necessary unread contract is UNKNOWN or a planning blocker. Never substitute public web guesses for private requirements.

Code establishes what exists; it does not waive an applicable engineering requirement. A pattern is reusable only for its verified compliant responsibility. When no suitable method exists, propose a minimal new method using the confirmed architecture instead of inventing existing reuse.

See [contract context](contract-context.md) for the meeting-thread sources and their adoption limits.
