---
name: forbes-api-plan
description: Use when the user explicitly selects forbes-api-plan to plan Forbes Private Bank backend APIs from task text, spec.md, documents or source snapshots; resolve material blockers and produce exact layer/file/method tables with complete rule coverage and MySQL Table/Database, Firestore and provider Delegators contracts.
---

# Forbes API Plan

Produce a source-grounded implementation plan, with READY only after material requirements and every applicable design rule are resolved. Plan only; do not change application code. Answer in the user's language and retain exact identifiers. Use only this selected project's self-contained bundle.

## Required startup

1. Read [project scope](references/project-scope.md) and [profile](references/profile-forbes.md). Establish the target/root from evidence. An explicitly different project returns SCOPE_MISMATCH; do not switch skill or mix project patterns.
2. Read [authority](references/authority.md), [source catalog](references/source-catalog.md), [scoped conflicts](references/decisions.md), [contract context](references/contract-context.md) and [coverage protocol](references/coverage-protocol.md).
3. Run `scripts/rule_gate.py inventory` from the installed bundle and read **every canonical rule file below in full**, including each applicability, exception, evidence and source clause. Read the full [rule index](references/rule-index.md). Truncated output or title-only scanning is incomplete; read remaining chunks. Do not omit a rule because a layer seems absent.
4. Initialize a task-local ledger with `scripts/rule_gate.py init --output /absolute/task/workspace/rule-ledger.json`; follow the coverage protocol. Record one status per canonical rule and every in-scope file. Use manual identical bookkeeping if execution is unavailable, disclosing it.

## Execute

1. Extract every supplied requirement with source locators and accepted/draft status. A task description or spec.md is valid authority; keep local RQ keys distinct from official IDs.
2. Investigate actual source, signatures, callers, nearby compliant patterns, lower infrastructure and pinned schemas. Classify methods REUSE/MODIFY/NEW only after verification; label proposed paths.
3. Read all canonical rule cards and complete the applicability ledger. Resolve what available source/code can answer. Record only material unresolved business/contract/architecture/access questions as blockers.
4. With any material blocker, return BLOCKED and the precise question/evidence; withhold proposed implementation tables and change manifest for the agreed scope. Optional missing governance documents are not blockers. No extra permission is needed once the necessary decisions are known.
5. Build the 16-column main API table, 9-column linked infrastructure trace, endpoint map, exact change manifest and requirement/verification mapping. Retain six Remarks labels: Spec, Pattern, Rule, Why, Contract, Depends. Put each necessary layer/branch at its actual path; do not invent layers.
6. Assess the proposed design against every applicable clause, correcting violations before READY. Distinguish planned verification from executed evidence. Validate the complete ledger; if a material issue emerges, return the scope to BLOCKED.
7. Deliver tables first, followed by concise decisions and the complete rule ledger/appendix. READY certifies only the plan's declared scope, not implementation or test completion.

## Complete layer reading map

The order below organizes inspection; it does not waive any card. Evaluate applicability only after reading. Canonical bodies have one owner; source aliases are lookup keys, not extra requirements.

| Responsibility | Read completely |
|---|---|
| Architecture and dependency direction | [Architecture](references/rules-architecture.md) |
| Controller, transport and entrypoint composition | [Controller](references/rules-controller.md) |
| UseCase phases, exact comments and orchestration | [UseCase](references/rules-usecase.md) |
| Conditional pure application coordination | [Application coordination](references/rules-application-coordination.md) |
| Service responsibilities, queries, preparation and execution | [Service](references/rules-service.md) |
| Entity, Factory, Props/Format, collection and Policy | [Domain](references/rules-domain.md) |
| ValueObject and structured identity | [ValueObject](references/rules-valueobject.md) |
| Domain ports, Repository and DB mapping | [Repository](references/rules-repository.md) |
| Infrastructure strategy selection and provider branches | [Delegator](references/rules-delegator.md) |
| API adapters, clients, request/response mapping and retries | [External API](references/rules-external-api.md) |
| Financial correctness | [Financial](references/rules-financial.md) |
| Transaction, concurrency and commit/effect boundaries | [Transaction](references/rules-transaction.md) |
| Webhook authenticity, replay and state | [Webhook](references/rules-webhook.md) |
| Authentication, authorization and exposure | [Security](references/rules-security.md) |
| Exact coding, naming, comments, types and imports | [Coding](references/rules-coding.md) |
| Tests and requirement verification | [Testing](references/rules-testing.md) |
| Logs, jobs, alerts and alternate entrypoints | [Observability](references/rules-observability.md) |

Also read [infrastructure passes](references/infrastructure-boundaries.md) and [critical checks](references/critical-checks.md); these route checks to canonical rules, not extra independent rule sets. Forbes Delegators may perform infrastructure I/O. Apply the pure-helper rules only to an actual separate pure helper; do not impose ECB Prisma or invent a Coordinator family.

## Mode references and examples

[Planning procedure](references/planning-procedure.md), [blocker triage](references/spec-triage.md) and [table contract](references/table-contract.md) are mandatory. When building the output read the [sheet layout](references/sheet-reference.md) and [table template](assets/rest-api-plan-template.md); consult [plan examples](references/plan-examples.md) for worked outputs.

Use [pattern catalog](references/codebase-patterns.md) and the [Forbes walkthrough](references/forbes-boundary-example.md) only for bounded discovery; reopen actual task source. Historical symbols, outcomes and package versions are not proof of current behavior or approval.

## Completion condition

Validate `rule-ledger.json` using `scripts/rule_gate.py validate`. Keep every rule accounted for, every necessary file/branch inspected, every exemption justified and every material conflict disclosed. Do not calculate points, percentages, weights or an acceptance threshold. READY requires a compliant proposed design and resolved material requirements; planned checks are still future work.

The validator checks ledger completeness and consistency. It does not prove actual reading, source truth, code semantics or test execution. Never claim those from a green ledger alone. This skill works with standalone specs and offline snapshots; no Specs repository/ADR/BDD/C4/registry is inherently required.
