# Complete rule coverage protocol

## Contents

1. Read the complete selected bundle
2. Initialize the ledger
3. Assess every rule and its clauses
4. Close the scope
5. Validate the result
6. Evidence and limits
7. Ledger field reference

## 1. Read the complete selected bundle

Read SKILL.md and every mandatory reference in the inventory returned by `scripts/rule_gate.py inventory`. This includes **every canonical rules-*.md file**, authority, source catalog, decisions, project scope/profile, infrastructure passes, critical checks and the mode's procedure/output contract. Read full file contents; truncated previews, searches and headings do not count. Paginate until complete. Do not infer a rule from its title or memory, or skip a pack because its layer initially seems absent.

Read optional worked examples and historical pattern catalogs only when useful; they do not replace actual task evidence. Progressive disclosure keeps the entrypoint small while the full normative text remains available and mandatory. Only load this selected project's bundle.

## 2. Initialize the ledger

Use the actual installed skill directory, and write task output outside it:

```bash
python3 /absolute/path/to/selected-skill/scripts/rule_gate.py inventory
python3 /absolute/path/to/selected-skill/scripts/rule_gate.py init --output /absolute/task/workspace/rule-ledger.json
```

Substitute discovered absolute paths; do not treat the example as an existing location. `init` refuses to overwrite a ledger. It inventories canonical rule markers, adds one UNKNOWN row per rule and one UNREAD row per mandatory reference, and fingerprints the current bundle. It uses Python 3 standard library only. No application import, network call, database call or source mutation occurs.

Fill source/snapshot/root, agreed scope, actual file inventory, requirements, reading, per-rule evidence, findings and check results. Mark a reference READ only after fully reading it. The supplied hashes bind the ledger to this rule version; copying a hash is not proof of reading. After a material rule/source/scope change, recheck affected conclusions and regenerate the ledger when the bundle fingerprint changes.

## 3. Assess every rule and its clauses

| Status | Meaning | Required support |
|---|---|---|
| PASS | Every applicable clause is satisfied in the agreed scope | Exact code/contract evidence; in a plan, explicit proposed design and verification mapping |
| FAIL | At least one applicable clause is demonstrably violated | Evidence and a finding with location, violated clause, impact and smallest correction |
| NA | The rule's responsibility or explicit activation condition is absent | Concrete scope evidence and a rule-specific reason; no invented exemptions |
| UNKNOWN | A material clause cannot be decided from the available evidence | Specific missing/conflicting fact and how it affects the conclusion |

One row per **canonical** rule, never one row per source alias or only per layer. For a card with multiple clauses, assess all clauses; evidence may be multiple exact locators. Any failed clause makes its rule FAIL. If none fails but a material clause is unresolved, use UNKNOWN. Do not use PASS based on one representative method, an alias count, a cast, a comment, or absence of an observed failure.

Layer summaries are navigation, not substitutes for the complete ledger. A single finding can link several violated canonical rules when one root cause explains them. Preserve every affected rule row and location; do not repeat the same prose finding. Legacy observations outside scope belong in a separate notes section, not in gating findings.

Only canonical engineering requirements are counted. The source catalog, historical examples and conflict register do not introduce extra rules by repetition. A formally optional Specs/ADR/BDD artifact can be absent while the applicable semantic rule passes with ordinary spec/code evidence.

## 4. Close the scope

List every in-scope file separately, including necessary unchanged callers/contracts and supporting layers. Use FULL_READ, PARTIAL or UNAVAILABLE. Record cross-layer traces and executed checks separately. In planning only, a proposed NEW file can be PROPOSED with its verified parent/pattern evidence; never claim to have read future content.

Set `scope_complete` true only when all agreed files, relevant branches and material dependencies are accounted for. A structural scan, representative sample, unavailable pinned schema or partial diff cannot establish full semantic completion. If the user requested only a snippet or naming review, keep that exact limit explicit; do not claim whole-feature readiness.

Map every provided business requirement to source and evidence. `spec_status: PROVIDED` includes task/conversation text, not only attachments. For review without a behavior spec, state the limit and assess the engineering scope. For planning, requirements must be extractable from the task/spec; unresolved business decisions remain blockers.

Record checks as PASSED, FAILED, NOT_RUN, UNAVAILABLE or (plan only) PLANNED. `required` means necessary for this task's requested conclusion or an applicable gate, not every conceivable test. An unexecuted necessary review check stays unresolved. A plan may specify PLANNED verification without pretending it executed. Mark no runtime result from inspecting test source.

## 5. Validate the result

```bash
python3 /absolute/path/to/selected-skill/scripts/rule_gate.py validate /absolute/task/workspace/rule-ledger.json
```

The validator rejects missing/duplicate/unknown rule IDs, stale fingerprints/read hashes, missing evidence or NA reasons, incomplete reading/file coverage, inconsistent finding links, all-NA certification and mismatched skill/project/mode. It never awards points.

| Result | Eligibility | Reporting |
|---|---|---|
| COMPLIANT | Eligible within the declared scope | All applicable rules/requirements verified and scope complete; plan can be READY |
| NON_COMPLIANT | Not eligible | Any proven in-scope violation, including a precise convention violation, prevents acceptance; disclose remaining unknowns too |
| INCONCLUSIVE | Not yet established | No proven violation, but necessary evidence/reading/scope remains incomplete; plan stays BLOCKED |
| INVALID | Not established | Repair the malformed/stale ledger; do not present it as certification |

For review, any FAIL blocks COMPLIANT regardless of severity, counts or other passing rules. Severity only communicates impact. For planning, repair a rule-violating proposal before READY; an unresolved applicable decision keeps the agreed scope BLOCKED. There is no score, percentage, weighted rubric, bonus, threshold or averaging.

If Python execution is unavailable, produce the identical complete ledger and manually apply these conditions. Label validator NOT_RUN and its actual reason. Tool unavailability alone does not fabricate a business/engineering defect; missing material evidence still prevents compliance. Do not claim automatic validation occurred.

## 6. Evidence and limits

Keep the full ledger available in the task deliverable or report appendix. Summaries may compress repeated evidence into clearly referenced exact rows; never silently omit rule IDs. Preserve source identifiers and actual command/ref/output evidence.

This tool validates completeness and internal consistency of **declared evidence**. It cannot prove the agent read or understood a file, that a claimed source locator is true, that code meets a rule, or that a test ran. Perform semantic review and verification before filling PASS. A compliant scoped review is not automatic merge, deployment or production approval.

## 7. Ledger field reference

Keep the generated schema_version, skill, project, mode and fingerprint unchanged. Set source, revision_or_snapshot and scope to actual evidence. Use source ZIP hash or supplied snapshot identifier when no commit exists. spec_status accepts PROVIDED (including task text), NOT_PROVIDED or NOT_APPLICABLE; use spec_note to explain a missing or inapplicable behavior spec.

The following are row-shape examples only. Replace placeholders with actual evidence; retain every generated rule and reading row. Findings contain proven in-scope violations only; unrelated observations belong in report notes.

```json
{
  "files": [{"path": "actual/repo/path.ts", "status": "FULL_READ", "evidence": ["snapshot:path#symbol, inspected full file"]}],
  "rules": [{"id": "canonical-id-from-inventory", "status": "UNKNOWN", "evidence": [], "reason": "Exact unresolved fact", "finding_ids": []}],
  "requirements": [{"id": "RQ-01", "source": ["spec.md#heading:lines"], "status": "PASS", "evidence": ["code location or plan step"], "reason": ""}],
  "findings": [{"id": "F-01", "rule_ids": ["canonical-id-from-inventory"], "location": "actual file#symbol:lines @ ref", "violation": "Exact failed clause and observed condition", "impact": "Demonstrated consequence", "correction": "Smallest compliant correction"}],
  "checks": [{"name": "actual relevant check", "required": true, "status": "NOT_RUN", "evidence": []}],
  "open_items": [{"detail": "Material unresolved fact and required answer"}]
}
```

A FAIL rule must link a finding through finding_ids; that finding's rule_ids must link back to all affected FAIL rows. NA needs both evidence and a specific reason. PASS/FAIL need evidence. UNKNOWN needs its specific missing/conflicting reason. A proposed file uses PROPOSED only in a plan, with verified parent/naming/pattern evidence. Empty findings/open_items are correct when none exist; never invent rows to match the example. For a complete result, scope_complete must be true and reading entries must all say READ after actual full reading.
