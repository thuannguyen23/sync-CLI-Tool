# Authority and evidence

## Source roles

| Role | Accepted evidence | Use |
|---|---|---|
| Task authority | User-designated spec: uploaded file, sheet, issue, approved task text or linked source | Required behavior |
| Engineering requirements | Applicable project instructions and supplied rule documents; bundled rules summarize them | Permitted implementation forms |
| Current implementation | Actual repository/ref or source snapshot, interfaces/callers/tests | Behavior, reusable methods and paths |
| Supporting context | Historical discussion/review comments or another repository's example sheet | Motivation, candidates and questions |
| Skill policy | Score weights, procedure, evidence requirements and output templates | How to produce the assessment, not customer requirements |

Accept user-designated attachments as business authority. Do not require a GitHub Issue or Google Sheet because an old governance workflow did. Record revision/range/hash when available. Do not infer source contents from names or memory.

## Resolve, or expose, conflict

1. Apply current explicit user scope/decisions and record their source.
2. Check whether apparently different rules govern different contexts. A Factory may reject universally invalid construction while a Service maps a context-dependent result to an application error.
3. Apply a documented specific exception only within its stated scope. A pure-build-dependent-query exception does not permit persistence during preparation.
4. Filename, upload order, date, default branch or existing implementation alone does not establish supersession. “Already merged” is not enough.
5. For an unresolved material conflict, give both requirements with locators, the affected decision and the smallest clarification needed. Planning returns BLOCKED before an implementation table. Review marks affected criteria UNKNOWN and still reports independent proven defects.
6. Explain technical contradictions established by tracing code. For example, API after Promise.all does not establish API after transaction commit. Show the enclosing callback rather than copying an unsafe example.

Meet both strict rules and existing patterns: select a compliant responsibility from a proven pattern. If none exists, label a new design proposal and its exact proposed paths. Do not fabricate reuse or waive a rule.

## Project and responsibility scope

Read [Forbes project scope](project-scope.md) before choosing a concrete pattern. Bundled ECB-prefixed source IDs preserve rule provenance; they neither select another project nor make a technology-specific clause a Forbes requirement. Match each clause to the actual responsibility and project source. The supplied `Review - Rule.md` explicitly describes Forbes Table/Database and combined-source adapters; use those scoped clauses where applicable. Shared boundary, identity, security and integrity obligations remain enforceable.

Code can establish a return type, path, dependency or effect; it cannot waive a contradictory applicable rule. Distinguish an explicit method contract from an arbitrary return, a lower infrastructure interface from a Domain port, and a legacy observation from a new-code template. Resolve different-role wording before declaring a conflict; expose genuinely incompatible material requirements without inventing precedence.

## Evidence quality

Use paths and symbol/line ranges at pinned refs when possible. Cite an uploaded snapshot as filename + relative path + line/symbol, not a live branch. Cite sheet/tab/range for spreadsheet evidence. Rule provenance lives in the source catalog. Label schematic examples.

An inaccessible source is UNKNOWN. Do not replace private specs with broad web search. Official technical documentation can establish semantics; it cannot decide customer business behavior.

## Scope discipline

Separate introduced defects, existing behavior newly exposed/relied upon, unrelated legacy observations, and origin undetermined without a base diff. Unrelated legacy does not reduce a changeset score. A requested full-module/snapshot audit may score existing in-scope defects.
