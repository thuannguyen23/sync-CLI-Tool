# Blocker triage before a REST API plan

## Confirm the selected project

This planner supports ECB only. An explicitly different source target returns SCOPE_MISMATCH with identity evidence before any implementation table/manifest. This is a skill/target mismatch, not permission to use foreign patterns. For a confirmed ECB source, apply the blocker analysis below.

## Distinguish blockers from engineering choices

A standalone spec.md, task description or uploaded document is a valid input. Missing optional Specs Repository, ADR, BDD, C4, registry or official ID is not a blocker, failure or UNKNOWN by itself. Use applicable adopted contracts when provided or required by the actual task; never demand their creation to begin analysis. See authority.md and contract-context.md.

A blocker is an unresolved fact that changes required behavior, correctness, compatibility, authorization, financial/data effects, required access, or whether any feasible design follows the applicable rules.

| Candidate | Blocker when | Investigate first |
|---|---|---|
| Missing spec/link | Necessary behavior cannot be read | Accessible attachments, issue body, precise linked section |
| Contradictory requirements | Same case requires incompatible outputs/states/permissions | Scope and explicit customer decisions |
| Authorization | Actor/owner/role changes who may act | Route middleware and designated permission spec |
| Money | Currency, scale/rounding, limits/fee basis affect value | Existing domain rules and designated business spec |
| Provider outcome | Pending/timeout/unknown/retry changes state or duplicate effects | Provider contract and related code paths |
| Concurrency | Acceptable conflicts or overwrite/replay handling is unresolved | Existing atomic updates, unique keys, state transitions |
| Rules disagree | No documented scoped interpretation satisfies applicable sources | decisions.md and current project authority |
| Pattern mismatch | New abstraction/exception would change required architecture | Close compliant siblings and actual dependencies |
| Target ref ambiguity | Branch/snapshot choice changes available contracts | Provided PR/base/head or snapshot |
| Access missing | Necessary code/spec cannot be inspected | Available authenticated connector or supplied snapshot |

Routine naming consistent with a verified convention, location under a confirmed folder, selecting an existing equivalent method, and adding a required new method are engineering choices. Record their rationale; do not ask for ceremonial permission.

A missing official UseCase ID is not automatically a blocker. Mark NOT_ASSIGNED if no source allocates it, unless that identifier is required for behavior/integration. Local Step/RQ IDs are not official IDs.

## Required blocked output

```text
Readiness: BLOCKED
Scope: ...
Sources/ref actually inspected: ...
Implementation table: withheld pending the decisions below.
```

| ID | Type | Requirement/source location | Missing or conflicting detail | Why implementation depends on it | What was verified | Exact customer question |
|---|---|---|---|---|---|---|

Offer a small set of clearly labeled options only when useful to answer the question. Do not choose a business option for the customer. Make questions concrete and ready to send, but do not send them.

You may provide an existing-capability inventory as investigation evidence. Do not include a proposed REST API implementation table, proposed change list disguised as an inventory, or ready implementation instructions while any blocker remains in the agreed feature scope.

## Closing blockers

| ID | Decision / newly obtained evidence | Authoritative source | Affected requirements | Recheck result |
|---|---|---|---|---|

Resolve every blocker before READY. User authorization to proceed is not a missing business answer; a response such as “go ahead” cannot establish a rounding or authorization rule. If the user explicitly narrows the task, record the new scope and re-evaluate its own blockers.
