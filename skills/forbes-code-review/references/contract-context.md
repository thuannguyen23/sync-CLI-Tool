# Contract and roadmap context

## Contents

1. Source classification
2. Use a standalone specification
3. Use adopted contracts when relevant
4. Keep proposed refactoring bounded

## 1. Source classification

The [December 9 meeting thread](https://europecharteredbank.slack.com/archives/C0BPFGMK2VD/p1796273363109539) directly references CONTAaC, Building Evolutionary Architectures (2nd edition), Shift-Up and `202609MOC`. It names ECB/FPB Specs repositories in the agenda. It asks for optional preparation, not adoption of every proposed coding or process gate.

`Review - Rule.md` and `Coding_Rules_Backend.md` are separately supplied technical sources, not direct attachments to that thread. Their precise applicable clauses are incorporated in the canonical layer cards. Research and roadmap documents supply context; they do not set bank business behavior.

This context was checked on 2026-12-06. Pin the task's actual source when relying on newer content. See source-catalog.md for observed identities and limits.

## 2. Use a standalone specification

For `source.zip + spec.md`, establish the selected project/root, read the spec, extract requirements with file/heading/line locators, inspect actual code and map behavior to layer rules and checks. Use local RQ/Step keys when official IDs are absent. No remote connection or governance artifact is inherently necessary.

An unresolved permission, monetary rounding, state transition or provider outcome is a material question because it changes behavior. Missing ADR numbering, feature-file syntax, a C4 diagram or a Specs repository is not a material question by itself. Source authority and conflict handling live in [authority](authority.md); do not duplicate or invent a second precedence hierarchy.

## 3. Use adopted contracts when relevant

When supplied or required by the task, connect acceptance examples, ADR decisions, component boundaries and traceability to the same local requirement/code/verification map. Preserve the distinction between business UseCase, UI flow, BDD scenario, backend class and endpoint. Verify adopted versus draft/discovery/illustrative status before enforcing behavior.

Check affected permission/audit/client contracts when the actual change reaches them. A backend-only scope does not authorize frontend edits. Identify any necessary cross-repository dependency and missing evidence precisely; no whole-system claim from backend inspection.

Existing lint/typecheck/contract/structural tests can provide evidence for the properties they actually check. A traceability dashboard, green mapping check or typecheck does not prove complete business behavior or eliminate the canonical layer review. Do not install hooks, a governance registry, new CI requirements or official IDs merely to follow this skill.

## 4. Keep proposed refactoring bounded

`202609MOC`, Plan (2), lines 1068–1087 describes a minimal shared `QueryRepository<Props, Domain, Collection>` contract and structural-test pilot. The captured status is ECB concept, JCF/FPB not started. Preserve the existing return/ownership rules; do not require that proposed interface or a package migration in ordinary tasks.

The same plan says one Domain first, no old ECB prototype transplant, no premature generic QueryService base class and no simultaneous wholesale three-project migration. Business-specific lookup and permissions remain in each Domain's QueryService. Plan (3) prioritizes a risk-based change contract; Plan (4)'s cancelled-card examples are drafts pending business decisions.

CUR-345 explicitly excludes all-spec migration, all-screen BDD and large generics work. Its 2026-10-22 note closes/splits the large pilot; it is not proof the whole process was implemented. The first concrete MOC eval concerns workspace setup, not a mandatory test list for every banking feature.

Use these limits to avoid expanding the user's task. If the user asks for such a refactor, verify adopted project-specific decisions and compatibility before designing it. No roadmap item silently overrides current technical conventions.
