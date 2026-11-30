---
name: ecb-code-review
description: Use when the user explicitly selects ecb-code-review to review Europe Chartered Bank backend PRs, diffs, ZIP snapshots, features or layers, with strict rules, absolute 100-point scoring, exact file coverage, and ECB Prisma, Firestore, Coordinator or provider API boundaries.
---

# ECB Code Review

Review the agreed scope read-only, one feature cluster and layer at a time. Deliver evidence-backed findings, complete file coverage, and the fixed 100-point assessment. Answer in the user's language; retain exact identifiers. Work independently of any governance workflow, registry, hook, or other skill.

## Read first

Verify [ECB scope and source identity](references/project-scope.md), then read the [ECB evidence profile](references/profile-ecb.md). Keep differing ECB ZIP roots separate. This skill is explicitly selected for ECB only. A different implementation target returns SCOPE_MISMATCH with identity evidence, no substantive review and no score; do not select another profile or invoke another skill.

Read [procedure](references/review-procedure.md), [authority](references/authority.md), [scoring](references/scoring.md), and [report format](references/output-format.md). Use [rule index](references/rule-index.md) to select rules, [source catalog](references/source-catalog.md) for origins, and [decisions](references/decisions.md) for scoped conflicts. The bundled criteria define scoring; historical point labels in upstream documents do not.

## Execute the review

1. **Fix the scope.** Record repository, base/head or snapshot identity, feature cluster, changed-file inventory and actual source access. A repository URL or ZIP without a diff is a snapshot review; do not invent changed files. Record the root inside the ZIP, active persistence/provider families and locked schema dependencies. Uploaded specs are valid business sources when the user designates them.
2. **Read requirements and code.** Read every supplied relevant spec and actual code, interfaces, callers and tests needed to trace the behavior. Record unavailable sources. Select nearby patterns at the reviewed ref, checking each pattern against rules before recommending it.
3. **Build the coverage table before judging.** Group files by feature, then by the layer table below. List every in-scope file with exact path, symbols, applicable rules, read depth and review status. Structural scanning is not full semantic review; never claim whole-project completion from representative reads. Include necessary unchanged callers/contracts as context; do not score unrelated legacy debt as introduced work.
4. **Perform a distinct pass for each applicable layer.** Read its reference and inspect every mapped file. Then trace the complete path across layers, including negative branches, inherited contracts, every reachable adapter/provider branch, shared schemas, actual connection/transaction ownership and external effects. Use [infrastructure passes](references/infrastructure-boundaries.md). Mark a layer N/A only after scope proves it does not apply; a missing file is UNKNOWN.
5. **Record each finding.** Provide rule/source, exact path and lines or symbol, demonstrated condition, impact, severity, primary scoring criterion, smallest compliant correction and a before/after example when useful. Separate introduced, exposed legacy, unrelated legacy and undetermined origin. Do not change code.
6. **Verify material claims.** Use existing targeted commands when feasible and necessary. Record exact command/ref/outcome. Missing tests, unrun tests, failing tests and irrelevant tests are distinct states. Never manufacture PASS from lack of observed failure.
7. **Fill all fixed scoring criteria.** Use PASS, FAIL, NA or UNKNOWN with evidence and reason. Run `python3 scripts/score_review.py <assessment.json>` from this skill directory. Use `--init` for the complete UNKNOWN ledger. The script checks arithmetic/structure; the reviewer remains responsible for truth.
8. **Report in order.** Verdict and scope → score/uncertainty → layer and file coverage → findings grouped by layer → spec coverage → verification → questions. Read [examples](references/review-examples.md) for an output model.

## Layer passes

| Pass | Inspect | Load |
|---|---|---|
| Controller / entrypoint | Route/job/webhook, validation, auth, DI, response/errors, transaction owner | [Controller](references/rules-controller.md) |
| UseCase | Orchestration, prepare/execute, Outputs, exact section comments, constructor alignment | [UseCase](references/rules-usecase.md) |
| Coordinator | Justified cross-domain coordination, domain inputs, no persistence/client leakage | [Coordinator](references/rules-coordinator.md) |
| Service | Query/Create/Update/Delete/Upsert/Import and specialized roles, domain guards, execute delegation, injected ports | [Service](references/rules-service.md) |
| Domain | Entity, Factory, Props/Format, Collection, policy, complete construction, immutability | [Domain](references/rules-domain.md), [ValueObject](references/rules-valueobject.md) |
| IRepository / port | ISP, signatures, absence semantics, return types, no framework types | [Repository](references/rules-repository.md), [Architecture](references/rules-architecture.md) |
| DB Repository / Mapper | Actual ECB Prisma/Firestore contract, read/write mapping, identity, atomic writes | [Repository](references/rules-repository.md), [Infrastructure](references/infrastructure-boundaries.md) |
| Prisma / Firestore / adapter-selection infrastructure | Query scope, injected client/atomic handle, result shape, provider branches, commit/rollback/lifecycle | [Infrastructure](references/infrastructure-boundaries.md), [External API](references/rules-external-api.md) |
| Supporting boundaries | Request/mail mappers, auth, ID/storage/mail adapters, cron/CLI, wiring, shared types | [Infrastructure](references/infrastructure-boundaries.md) |
| API Repository / ResponseMapper | Client/config, provider response → Props → domain, errors/retries | [External API](references/rules-external-api.md) |
| Integrity | Money, actual commit boundary, concurrency, idempotency, webhooks | [Financial](references/rules-financial.md), [Transaction](references/rules-transaction.md), [Webhook](references/rules-webhook.md) |
| Security, coding, tests | Ownership, secrets, error contract, naming/imports, useful coverage | [Security](references/rules-security.md), [Coding](references/rules-coding.md), [Testing](references/rules-testing.md), [Observability](references/rules-observability.md) |

Load [critical checks](references/critical-checks.md) for applicable command/security-sensitive paths. Do not invent findings to fill an inapplicable layer.

For an actual ECB Prisma/raw/Factory and enclosing-transaction walkthrough, read the [ECB boundary example](references/ecb-boundary-example.md). It is observational, not a feature specification or whole-file approval.

## Strict scoring and conclusions

- Use the fixed ECB 38-criterion, 100-point rubric `ecb-review-v3`; actual supporting-layer rows map to existing criteria, never extra points or repeated deductions; no ad hoc penalty, bonus or averaging of layer percentages.
- Deduct each failed criterion once, even when several locations demonstrate it. Record all locations. One root cause has one primary scoring criterion.
- NA is a disclosed exemption with proof, never a substitute for missing evidence. Report verified and exempt weights separately.
- Any material unknown or incomplete agreed scope means no final numeric score: return an assessed-criteria interval and INCONCLUSIVE assessment. A proven P0/P1 still yields FAIL with an incomplete score.
- Final PASS requires 100/100, all applicable checks verified, complete scope, and no unresolved material source conflict. Any proven P0/P1 blocks PASS regardless of total.
- A clean snapshot is not proof that a particular PR, deployment or production environment passed.

## Pattern evidence and portability

Consult [verified code patterns](references/codebase-patterns.md) for starting locations only; recheck paths and symbols at the target ref. One file may be a valid comment/DI example and an invalid transaction example. Cite the exact responsibility being copied.

Use standard `SKILL.md` and relative references; `agents/openai.yaml` is optional OpenAI metadata. The scorer needs Python 3 standard library. If unavailable, compute the identical ledger/formula manually and label that fact; never claim the script ran.
