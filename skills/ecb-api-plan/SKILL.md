---
name: ecb-api-plan
description: Use when the user explicitly selects ecb-api-plan to turn Europe Chartered Bank backend specs into REST API architecture tables, identify blockers, map reusable or new methods by ECB layer, and specify exact Prisma, Firestore, Coordinator or provider API paths with rule and pattern evidence.
---

# ECB API Plan

Turn the user's actual specs into a reviewable implementation table grounded in the current codebase and applicable project rules. Work in two stages: resolve blockers, then produce the table. Answer in the user's language. Keep identifiers exact.

This skill is independent: its rule references are bundled. Do not require a workflow, another skill, a registry, ADR, BDD files, hooks or implementation permission to perform read-only analysis.

## Stage 1 — Establish whether the feature can be planned

Verify [ECB scope and source identity](references/project-scope.md), then read [ECB evidence](references/profile-ecb.md). This skill is explicitly selected for ECB only. A different implementation target returns SCOPE_MISMATCH with identity evidence, no implementation table and no change manifest; do not switch profiles or invoke another skill. Keep ECB ZIP roots separate and inspect actual persistence/provider and shared-schema contracts. Then read [planning procedure](references/planning-procedure.md), [source authority](references/authority.md), [blocker triage](references/spec-triage.md) and [rule decisions](references/decisions.md).

1. Read every supplied relevant spec and linked attachment that is accessible. Record source/revision/range and business authority. Uploaded task/spec text can be primary authority; do not insist on one hosting service.
2. Identify the actual target repository and ref/snapshot. Inspect its instructions, architecture, relevant call paths and close siblings. Discover actual paths before naming files.
3. Extract requirements with source locators, contracts, states, permissions, side effects and error behavior. Keep missing facts separate from assumptions.
4. Inventory existing classes/methods with exact signatures, types, paths, exported symbols and relevant code locations. Expand generic ports and follow actual Prisma/Firestore Collection, adapter-selection/provider branches, API clients/mappers and pinned schema reexports where material. Decide REUSE / MODIFY / NEW only after verifying behavior. Similar naming is not proof of reuse.
5. Check each prospective design decision against applicable layer rules and the specific pattern being used. Read the rule files listed below. Existing code may violate a rule; use only its compliant responsibility.
6. Resolve questions answerable from the sources/code yourself. Record material spec/rule/pattern/access conflicts as blockers, with evidence, impact and an exact customer question.
7. Set readiness for the entire agreed feature scope. If any material blocker remains, return the BLOCKED output from [table contract](references/table-contract.md) and STOP before the REST API implementation table or a proposed change manifest. Existing-code inventory may be shown as analysis, clearly marked observational.
8. If there are no blockers, or the user has supplied all necessary decisions, proceed immediately to Stage 2. No extra confirmation is needed. Recheck what changed after each clarification.

The gate is the unresolved facts, not a ceremonial approval step. A missing exact helper is not a blocker when a compliant new method can follow verified architecture. An unresolved business choice or architecture exception is a blocker; do not disguise it as a TODO/assumption in a READY table.

## Stage 2 — Produce the architecture tables

Read [table contract](references/table-contract.md) and [sheet reference](references/sheet-reference.md). Use [table template](assets/rest-api-plan-template.md); consult [examples](references/plan-examples.md) when a complete worked BLOCKED or READY model is useful.

Produce:
1. Source/ref/readiness header and endpoint-to-controller map.
2. The main REST API table, keeping the sheet's method-to-service-to-repository trace, plus Step, Change and Exact path(s).
3. A linked infrastructure/contract trace for every affected persistence/provider path, exposing lower-layer files, return shapes, mapping/validation and effect/commit boundaries.
4. A deduplicated file-change manifest covering all necessary layers, types, mapping, wiring, configuration/schema and tests.
5. Requirement-to-step and verification mapping.

Lead with the tables. Keep explanatory prose limited to decisions, blockers and material caveats; put detailed discovery evidence in a concise appendix instead of repeating it across sections. A small feature may have one meaningful operation row.

Every implementation row must identify its spec requirement, exact method contract, concrete target path, REUSE/MODIFY/NEW decision, applicable rule, and pattern evidence with file + symbol + line/section + ref and the reason it fits. Put the pattern, rule and reasoning in **Remarks**, not only in a separate essay.

Separate prepare/domain work, persistence execution, commit and external effects. A DB Promise.all is not a transaction commit. Express actual dependencies; no artificial layers or methods merely to fill columns.

Return only a plan. Do not implement, publish, change the source spreadsheet, create a PR, deploy, or message customers unless the user separately requests it.

## Rules to load by affected responsibility

| Responsibility | Reference |
|---|---|
| Overall dependency and source boundaries | [Architecture](references/rules-architecture.md), [rule index](references/rule-index.md), [source catalog](references/source-catalog.md) |
| Route, input/output, DI, transactions | [Controller](references/rules-controller.md) |
| Orchestration, two phases, Outputs and exact comments | [UseCase](references/rules-usecase.md) |
| Cross-domain coordination | [Coordinator](references/rules-coordinator.md) |
| Query/Create/Update/Delete/Upsert/Import, specialized and execute services | [Service](references/rules-service.md) |
| Entity, Factory, Props/Format, Collection, policy, value types | [Domain](references/rules-domain.md), [ValueObject](references/rules-valueobject.md) |
| IRepository, ECB Prisma/Firestore repository and mapping | [Repository](references/rules-repository.md) |
| Prisma/Firestore Collection, adapter factory and supporting boundaries | [Infrastructure](references/infrastructure-boundaries.md) |
| Provider client, API repository, ResponseMapper | [External API](references/rules-external-api.md) |
| Money, transaction, idempotency, replay | [Financial](references/rules-financial.md), [Transaction](references/rules-transaction.md), [Webhook](references/rules-webhook.md) |
| Security, coding and test plan | [Security](references/rules-security.md), [Coding](references/rules-coding.md), [Testing](references/rules-testing.md), [Observability](references/rules-observability.md) |

Consult [verified code patterns](references/codebase-patterns.md) as discovery hints; verify them again at the target ref. The provided cross-project spreadsheet is layout evidence only; its project-specific operations are not ECB business requirements.

For an actual ECB Prisma/raw/Factory and enclosing-transaction walkthrough, read the [ECB boundary example](references/ecb-boundary-example.md). It is observational, not a feature specification.

## Final checks

- No open material blocker in a READY result.
- All requirements mapped; no invented endpoint, status, permission, rounding policy, retry or official ID.
- Every proposed path labeled NEW; every claimed existing method verified at the target ref.
- Each method's parameter/return types, provider/subtype coverage, absence/error semantics and effects match its callers; no universal void/raw/Domain assumption.
- Every lower infrastructure hop has a linked trace and exact path; ORM/SDK/client output is distinct from public-port output.
- Every nontrivial row has specific Remarks with pattern, location, rule and reason.
- Every planned change appears in the manifest; reused files are not counted as modified.
- No unrelated migrations or new architecture to imitate legacy code.
- Any unresolved issue discovered while building the table returns the whole affected scope to BLOCKED; withhold the implementation table until resolved.
