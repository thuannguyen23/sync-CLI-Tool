# Cross-layer critical checks

Apply checks to actual behavior; classify severity by demonstrated impact.

| Area | Verify | Evidence |
|---|---|---|
| Authority | Principal, ownership/role, user IDs and guards | Middleware, controller, QueryService/guard |
| Money | Decimal helper, operation/currency rounding/scale, boundaries, balance/fee conservation | Spec, helper, domain and writes |
| Atomicity | Related writes share transaction-bound ports; completion awaited | Owner callback, DI graph, client use |
| Lost updates | Read/modify/write, version/conditional/unique constraints, deterministic conflict | Actual reads/writes; transaction existence alone is insufficient |
| Provider effects | Remote calls vs commit boundary, duplicate retry/replay, pending/unknown outcomes | Full callers and adapter |
| Webhooks | Signature/raw body, authentication, replay and ordering | Route/config, state logic, persistence |
| Mapping | Validation, Props/identity/RawDataType ownership, no provider payload escape | Mapper + adapter + factory/format + port |
| Errors | Absence vs infrastructure failure, domain context, stable response contract | Spec, handlers and callers |
| Logs/secrets | Credentials, headers, customer data, sanitization | Logger arguments and pipeline; distinguish possible from proven stored leak |
| Scope | Unrelated API/schema/value renumbering or module migrations | Diff and compatibility consumers |

Do not copy registration/top-up examples wholesale as transaction-safe implementations. Use the codebase catalog's stated limits. Report actual defects/evidence gaps even in merged code.
