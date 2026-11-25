# ECB Critical Review Gates & S1–S13 Banking Safety

Evaluate applicability before flagging—a static match is a review candidate, not proof.

## 10 Critical Gates
| Gate | Requirement & Scoped Exception |
|---|---|
| `BYPASS-LAYER` | Controller delegates to UseCase; UseCase never calls Repository/Factory/Policy directly. Controller DI & `$transaction` wiring are allowed. |
| `MATH-UNSAFE` | Use `addByDecimal`/`minusByDecimal`/`timesByDecimal`/`divideByDecimal` + `roundByDecimal` for money; loop/index/date counters are exempt. |
| `TX-UNSAFE` | Trace interactive `$transaction` lifetime before non-rollbackable banking/crypto API calls (`Promise.all` inside one TX does NOT commit; `MailService` async exception applies only where scoped). |
| `N+1-QUERY` | Batch/preload instead of looping DB queries; never parallelize causally dependent writes. |
| `SILENT-CORRUPTION` | Never clamp away unexplained negative balances or swallow invalid states; spec-defined bounds are valid. |
| `DATA-LEAK` | Keep raw provider JSON in Mapper/Repository (`src/api/`) and domain invariants in DomainObject/Factory (`RawDataType` passed to Pure Coordinator is permitted). |
| `STATIC-DOMAIN` | NO `static` methods on DomainObject or Collection (`*Factory.ts` is the sole exception). |
| `SPEC-MISMATCH` | Compare exact endpoint, permissions, inputs/outputs against designated spec (missing spec => `INCONCLUSIVE`). |
| `DIP-VIOLATION` | Domain/application ports stay independent of concrete DB/API implementations (composition root and concrete Service dependencies are valid). |
| `API-CLIENT-LEAK` | UseCase/Service consumes the external repository contract, not private HTTP client or raw API JSON. |

## S1–S13 Banking & Security Gates
- **S1 Dependency Direction:** `Controller -> UseCase -> Service/Coordinator -> Domain`; `Repository/API -> Domain ports`; Domain never imports Express/Prisma/Firebase/Axios.
- **S2 DB vs API Repo Split:** DB repositories must not make external API calls.
- **S3/S8 Atomicity & External Effects:** Trace full TX call graph; multi-write financial invariants need atomicity and concurrency protection (no lost updates / double spend).
- **S4 Server-Side Auth:** AuthN/authZ, role, and ownership are server-side invariants (mocked controller tests do not prove production auth).
- **S5/S6 Idempotency & Webhooks:** Financial commands and retryable provider/webhook calls require explicit idempotency/replay/signature verification.
- **S7 Secrets & PII:** Never log or return `.env`, credentials, `*IdOnAPI`, card data, KYC data, or raw PII.
- **S9/S10 Auditability & Safe Failure:** External financial calls need audit trail/reconciliation and safe failure handling without duplicating or losing funds.
- **S11–S13 Discipline:** Compare 2–3 sibling files, keep scope narrow, and write risk-proportional tests.
