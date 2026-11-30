---
name: forbes-code-review
description: Use when the user explicitly selects Forbes Private Bank backend code review for a PR, diff, ZIP snapshot, feature or layer, including strict 100-point scoring and MySQL Table, Firestore, provider API or Delegator contracts.
---

# Forbes Code Review

Review Forbes backend read-only, feature cluster by feature cluster and layer by layer. Deliver exact file coverage, source-backed findings, useful correction examples and the fixed **Forbes 100-point assessment**. Answer in the user's language and preserve exact identifiers. This skill is self-contained.

## Establish scope first

Read [Forbes project scope](references/project-scope.md) and [Forbes profile](references/profile-forbes.md). Confirm the source is the intended Forbes repository/root/ref. A different project's source returns **SCOPE_MISMATCH**, with evidence and no numeric assessment; do not switch profiles or load another skill.

Read [review procedure](references/review-procedure.md), [authority](references/authority.md), [scoring](references/scoring.md), and [output format](references/output-format.md). Use [rule index](references/rule-index.md), [source catalog](references/source-catalog.md) and [scoped decisions](references/decisions.md) to select and interpret applicable rules. Original source IDs are provenance, not another project's implementation instructions.

## Review the actual behavior

1. Record repository, base/head or snapshot identity, source root, agreed feature/layer scope and complete file inventory. A ZIP without a diff is a snapshot, not invented changed files.
2. Read relevant supplied specifications and actual code, ports, implementations, callers, tests and material locked-schema reexports. Record precise missing evidence.
3. Build file coverage grouped by feature and actual layer. Distinguish structural scan, full read, selected ranges, cross-layer trace and executed checks. A representative sample cannot stand in for a requested whole-project review.
4. Perform every applicable pass below. Follow inherited implementations, wiring/factories and every reachable provider/subtype branch; record public versus internal contracts, mapping/validation/identity owners and actual transaction/effect boundaries. Use [infrastructure passes](references/infrastructure-boundaries.md).
5. Give each finding its rule/source, exact path and symbol/lines, demonstrated condition, impact, severity, one primary criterion, smallest compliant correction and before/after example when useful. Separate introduced, exposed, unrelated legacy and origin-undetermined observations.
6. Verify material claims with targeted existing checks where feasible and authorized. Record actual command/ref/outcome; NOT_RUN is distinct from missing or failing tests. Never infer passing execution from source inspection.
7. Fill all 38 fixed criteria once with PASS/FAIL/NA/UNKNOWN and evidence. Run `python3 scripts/score_review.py <assessment.json>` from this directory; `--init` creates a complete UNKNOWN ledger. The local rubric is `forbes-review-v1`.
8. Report verdict/scope → score or uncertainty → layer/file coverage → findings → specification/check coverage → concrete remaining questions. Do not modify application code during review.

## Distinct layer passes

| Pass | Inspect | Load |
|---|---|---|
| Controller / entrypoint | Route/job/webhook, auth, validation, response/errors, DI and lifecycle | [Controller](references/rules-controller.md) |
| UseCase | Orchestration, preparation/execution, Outputs, exact phase comments and dependency ordering | [UseCase](references/rules-usecase.md) |
| Service | Query/Create/Update/Delete/Upsert/Import and specialized contracts; domain delegation and narrow ports | [Service](references/rules-service.md) |
| Domain / Factory / collection / VO | Identity, Props/runtime schemas, construction, behavior and collection invariants | [Domain](references/rules-domain.md), [ValueObject](references/rules-valueobject.md) |
| Domain/API port | Expand aliases/generics; exact input/result/cardinality/absence/error; no inward infrastructure leakage | [Repository](references/rules-repository.md), [Architecture](references/rules-architecture.md) |
| Repository / read-write Mapper | MySQL, Firestore and same-Domain DB/API responsibilities; actual mapper direction and validation | [Repository](references/rules-repository.md), [Infrastructure](references/infrastructure-boundaries.md) |
| Table / Database / Firestore Collection | Query scope, joins, empty input, rows/intermediates, bound handle, commit/rollback/cleanup | [Infrastructure](references/infrastructure-boundaries.md) |
| Delegator / strategy factory | Every selection branch, declared capability, result/identity/subtype and visible effects | [Delegator](references/rules-delegator.md), [Infrastructure](references/infrastructure-boundaries.md) |
| API adapter / client / parameter / mapper | Provider contract, config, requests/responses/status, errors/timeouts, replay and compensation | [External API](references/rules-external-api.md) |
| Supporting boundaries | DI, auth, ID/storage/mail, cron/CLI, request/error/response and locked schema packages | [Infrastructure](references/infrastructure-boundaries.md) |
| Integrity | Money, actual transaction lifetime, concurrency and external partial success | [Financial](references/rules-financial.md), [Transaction](references/rules-transaction.md), [Webhook](references/rules-webhook.md) |
| Security / coding / tests | Ownership, secrets, error disclosure, exact naming/imports, meaningful observed verification | [Security](references/rules-security.md), [Coding](references/rules-coding.md), [Testing](references/rules-testing.md), [Observability](references/rules-observability.md) |

Load [critical checks](references/critical-checks.md) when applicable. Pure [application coordination](references/rules-application-coordination.md) is conditional on that responsibility actually existing; its rules never prohibit I/O in infrastructure Delegators merely because they delegate.

## Scoring and conclusions

Use **38 criteria, 11 groups, 100 points**, including the dedicated Delegator group. The Repository/Table/Database passes map to fixed DBR criteria; extra coverage does not add points. Deduct each failed criterion once; one root cause has one primary criterion, even if several rules or files demonstrate it.

NA requires proof and is disclosed separately from verified credit. Material UNKNOWN or incomplete agreed scope means no final numeric score: report the assessed-criteria interval and INCONCLUSIVE. A proven P0/P1 still gives FAIL. Final PASS requires 100/100, complete scope and all applicable checks verified without material unresolved conflict. A scoped source review is not production or full-PR approval.

## Examples and portability

Read [review examples](references/review-examples.md), the actual [Forbes boundary walkthrough](references/forbes-boundary-example.md), and [bounded source patterns](references/codebase-patterns.md). Reopen task source; one file can be a good contract example and an unsafe transaction example.

Use relative bundled resources only. `agents/openai.yaml` is optional OpenAI metadata and disables implicit invocation. The scorer uses Python 3 standard library; if unavailable, calculate the identical fixed ledger manually and disclose that it was not executed.
