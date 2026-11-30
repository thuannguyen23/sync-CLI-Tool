---
name: forbes-api-plan
description: Use when the user explicitly selects Forbes Private Bank backend planning from specifications, asks for blockers before REST API architecture tables, or needs exact file and method changes across MySQL Tables, Firestore, providers and Delegators.
---

# Forbes API Plan

Turn the user's actual Forbes specs into reviewable implementation tables grounded in the current Forbes source and applicable rules. Resolve material blockers first, then produce the tables immediately. Answer in the user's language and preserve exact identifiers. This bundle is self-contained.

## Establish target and readiness

Read [Forbes project scope](references/project-scope.md), [Forbes profile](references/profile-forbes.md), [planning procedure](references/planning-procedure.md), [authority](references/authority.md), [blocker triage](references/spec-triage.md) and [rule decisions](references/decisions.md). If the supplied target is another project, return **SCOPE_MISMATCH** with evidence and no implementation table; do not select another profile or invoke another skill.

1. Read the supplied relevant specs and accessible attachments. Record source/revision/range and designated business authority. Uploaded task text is valid; no mandatory hosting service, governance registry or approval ritual is required.
2. Identify the actual Forbes root/ref and relevant instructions, route/job wiring, source families and lockfile. Installed Prisma dependencies do not establish runtime Prisma usage.
3. Extract requirements, actors/permissions, input/output/error contracts, states, effects and acceptance cases. Separate missing material facts from observations.
4. Inventory existing methods, exact signatures and paths. Expand generic ports and follow Repository → Table/Database/Collection or Delegator/client branches, every relevant mapper direction, identity/Factory owner and material locked-schema reexports.
5. Classify methods and files as REUSE/MODIFY/NEW only after checking semantics and callers. Verify the proposed design against applicable layer rules and bounded source patterns; existing defects are not approved templates.
6. Resolve questions answerable from code/spec yourself. For remaining material blockers, show evidence, affected decision and the exact customer question. Missing business decisions or truly incompatible applicable rules block; a compliant new method can be designed without pretending it already exists.
7. With any material blocker, return BLOCKED and the observational evidence needed to explain it. Withhold the proposed REST/infrastructure tables and change manifest. No blocker means proceed directly to the ready tables; no extra confirmation.

## Produce the architecture tables

Read [table contract](references/table-contract.md), [sheet reference](references/sheet-reference.md), [table template](assets/rest-api-plan-template.md) and [worked examples](references/plan-examples.md).

Produce in this order:

1. READY plus source identity, resolved decisions and endpoint/trigger-to-controller map.
2. The **16-column main REST API table**, tracing UseCase → Service → port → adapter, with Step, Change and Exact path(s).
3. The **9-column linked infrastructure trace**, connected to main Step, exposing Table/Database/Collection, Delegator/interface/factory, each relevant provider branch, request/response/status mappers, identity/validation and commit/effect boundaries.
4. A deduplicated exact file-change manifest covering interfaces, methods, types/schemas, mapping, wiring, support files and test doubles/tests where affected.
5. Requirement-to-step and verification mapping.

Each nontrivial main row has six explicit Remarks labels: **Spec, Pattern, Rule, Why, Contract, Depends**. Pattern contains a verified file + symbol + position + ref and the bounded responsibility being reused. Exact paths are repository-relative and case-sensitive. Label a proposed file NEW; never cite a future symbol as existing reuse.

Keep the tables central. A small feature can have one meaningful operation row. Put concise discovery detail in an appendix instead of repeating it in prose. Distinguish preparation, persistence, commit and provider effects. `Promise.all` is not commit; equal Delegator interfaces do not imply equal provider or compensation behavior.

Return a plan only. Implementation, publishing, PR creation, deployment, editing the reference sheet or messaging customers requires a separate user request.

## Rules by actual Forbes responsibility

| Responsibility | Local references |
|---|---|
| Architecture, provenance and applicability | [Architecture](references/rules-architecture.md), [index](references/rule-index.md), [catalog](references/source-catalog.md) |
| Controller / HTTP / job composition | [Controller](references/rules-controller.md) |
| UseCase phases, Outputs and exact comments | [UseCase](references/rules-usecase.md) |
| Query/Create/Update/Delete/Upsert/Import and specialized Service | [Service](references/rules-service.md) |
| Entity/Factory/Props/Format/collection/ValueObject | [Domain](references/rules-domain.md), [ValueObject](references/rules-valueobject.md) |
| Ports, Repository and read/write mapping | [Repository](references/rules-repository.md) |
| Table, Database, Firestore Collection and supporting boundaries | [Infrastructure](references/infrastructure-boundaries.md) |
| Delegator and selection factory | [Delegator](references/rules-delegator.md) |
| Provider adapter/client/request/response/status mapping | [External API](references/rules-external-api.md) |
| Money, concurrency, external effects and replay | [Financial](references/rules-financial.md), [Transaction](references/rules-transaction.md), [Webhook](references/rules-webhook.md) |
| Security, coding and planned verification | [Security](references/rules-security.md), [Coding](references/rules-coding.md), [Testing](references/rules-testing.md), [Observability](references/rules-observability.md) |

Read [application coordination](references/rules-application-coordination.md) only for an actual separate pure application helper. Do not invent a Coordinator or relabel an effectful Delegator. Read [Forbes patterns](references/codebase-patterns.md) and [boundary example](references/forbes-boundary-example.md) for source discovery, then verify the target revision.

## Final checks

- Target is Forbes; READY has no material unresolved blocker.
- No invented endpoint, permission, provider outcome, official ID, rounding rule, retry or state.
- Every requirement maps to a step and every necessary change to an exact file.
- Every claimed reusable method has verified input/result/cardinality/absence/error, provider/subtype coverage and effects.
- Main Remarks retain all six labels; lower infrastructure hops and branches have linked trace rows.
- Driver/Table/client output is distinguished from the public port; Mapper direction and validation owner are explicit.
- Shared schemas are tied to the correct lockfile ref when material; no unrelated migration or architecture change.
- A newly discovered material issue returns the affected agreed scope to BLOCKED and withholds implementation tables until resolved.

Standard `SKILL.md` and relative references make this bundle independently usable. OpenAI metadata disables implicit invocation so the user's explicit skill selection controls routing.
