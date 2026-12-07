---
name: forbes-code-review
description: Use when the user explicitly selects forbes-code-review to review Forbes Private Bank backend PRs, diffs, ZIP snapshots, features or layers; verify every applicable rule with evidence and report strict compliance without scoring across MySQL Table/Database, Firestore and provider Delegators.
---

# Forbes Code Review

Review the agreed source scope read-only. Any proven applicable rule violation makes the result NON_COMPLIANT. Material missing evidence makes it INCONCLUSIVE; only complete supported compliance is eligible. Answer in the user's language and retain exact identifiers. Use only this selected project's self-contained bundle.

## Required startup

1. Read [project scope](references/project-scope.md) and [profile](references/profile-forbes.md). Establish the target/root from evidence. An explicitly different project returns SCOPE_MISMATCH; do not switch skill or mix project patterns.
2. Read [authority](references/authority.md), [source catalog](references/source-catalog.md), [scoped conflicts](references/decisions.md), [contract context](references/contract-context.md) and [coverage protocol](references/coverage-protocol.md).
3. Run `scripts/rule_gate.py inventory` from the installed bundle and read **every canonical rule file below in full**, including each applicability, exception, evidence and source clause. Read the full [rule index](references/rule-index.md). Truncated output or title-only scanning is incomplete; read remaining chunks. Do not omit a rule because a layer seems absent.
4. Initialize a task-local ledger with `scripts/rule_gate.py init --output /absolute/task/workspace/rule-ledger.json`; follow the coverage protocol. Record one status per canonical rule and every in-scope file. Use manual identical bookkeeping if execution is unavailable, disclosing it.

## Execute

1. Record source/root/ref, agreed feature/layer scope and every in-scope file. A ZIP without a diff is a snapshot; never invent changed files or claim whole-project coverage from a sample.
2. Read every supplied relevant specification and necessary actual source, callers, ports, schemas and tests. Separate task authority, applicable conventions and observed code.
3. Read all canonical rule cards and build the complete ledger before judging. Review each actual layer and all relevant provider/subtype branches; trace transaction handles, commit and effects end to end.
4. Assess every applicable clause against every mapped file. Record exact evidence for PASS/FAIL and scope-specific reasons for NA/UNKNOWN. Group one root cause into one finding while preserving every violated rule row.
5. Run targeted existing checks when necessary/feasible. Record actual command/ref/output; no passing execution claim from reading test source. Do not mutate the application or call live providers as an inspection shortcut.
6. Validate the ledger and report findings by layer, file coverage, requirements and checks. Any in-scope violation blocks eligibility; severity describes impact, not an exemption. Disclose unfinished scope even when defects are already proven.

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

[Review procedure](references/review-procedure.md) and [report contract](references/output-format.md) are mandatory. Consult [review examples](references/review-examples.md) for worked decisions.

Use [pattern catalog](references/codebase-patterns.md) and the [Forbes walkthrough](references/forbes-boundary-example.md) only for bounded discovery; reopen actual task source. Historical symbols, outcomes and package versions are not proof of current behavior or approval.

## Completion condition

Validate `rule-ledger.json` using `scripts/rule_gate.py validate`. Keep every rule accounted for, every necessary file/branch inspected, every exemption justified and every material conflict disclosed. Do not calculate points, percentages, weights or an acceptance threshold. COMPLIANT requires complete evidence; any proven applicable violation produces NON_COMPLIANT, and unresolved material evidence prevents eligibility.

The validator checks ledger completeness and consistency. It does not prove actual reading, source truth, code semantics or test execution. Never claim those from a green ledger alone. This skill works with standalone specs and offline snapshots; no Specs repository/ADR/BDD/C4/registry is inherently required.
