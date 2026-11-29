# ECB rule index

## Reading and score mapping

Load the relevant layer pack and its source/conflict notes. This index retains the former rule IDs and all 117 rulebook IDs, plus `GANO-R01`–`GANO-R38` for the curated compilation. Lookup/source aliases route evidence to a canonical comparison card; they do not assert that conflicting source clauses have identical meaning. The card retains the conflict and scope qualifications. Count demonstrated root causes, not source-ID occurrences. Each canonical card has one default primary review criterion. If evidence proves separate effects under different criteria, explain those separately; do not deduct repeatedly for multiple source aliases of one demonstrated root cause.

The criterion column is metadata for the code-review rubric only. It contains no weights or scoring implementation and does not require implementation-planning users to calculate a score. Source status and applicability remain independent of the mapping.

## Project and additional layer routing

Start with [Forbes project scope](project-scope.md) and the [Forbes evidence profile](profile-forbes.md). Cover Table/Database/Firestore Collection, Delegator/strategy factories and supporting boundaries with [infrastructure passes](infrastructure-boundaries.md). The Forbes rubric uses DEL-01/DEL-02 for strategy selection and branch contracts; pure application coordination is conditional and maps to UCA-01. Source IDs remain exact provenance, not another project's routing instructions.

## Canonical cards

| Rule | Layer reference | Requirement | Default primary review criterion | Aliases |
|---|---|---|---|---|
| `ECB-R001` | [rules-architecture.md](rules-architecture.md) | Verify the closest relevant pattern | `UCA-05` | — |
| `ECB-R002` | [rules-architecture.md](rules-architecture.md) | Separate source authority from source format | `UCA-05` | — |
| `ECB-R003` | [rules-architecture.md](rules-architecture.md) | Implement the requested business scope | `TST-03` | `ECB-R004` |
| `S1` | [rules-architecture.md](rules-architecture.md) | Enforce inward dependency direction | `IRP-02` | `ECBS-J5`, `UCA-005`, `GANO-R01` |
| `ECBS-J1` | [rules-architecture.md](rules-architecture.md) | Keep one coherent responsibility | `TST-03` | `ECBS-J6`, `ECB-R006`, `ECB-R042`, `GANO-R03`, `GANO-R12` |
| `ECBS-J2` | [rules-architecture.md](rules-architecture.md) | Use extension where a real variation exists | `TST-03` | — |
| `ECBS-J3` | [rules-architecture.md](rules-architecture.md) | Preserve substitution contracts | `IRP-01` | — |
| `ECBS-J4` | [rules-architecture.md](rules-architecture.md) | Inject the capabilities a service needs | `IRP-01` | — |
| `ECBS-C1` | [rules-usecase.md](rules-usecase.md) | UseCase orchestrates; domain owners decide | `UCA-01` | `ECB-R028`, `ECB-R036`, `ECB-R045`, `GANO-R02`, `GANO-R10` |
| `ECBS-C2` | [rules-usecase.md](rules-usecase.md) | Separate preparation and persistence | `UCA-02` | `OB-03-command`, `ECB-R007`, `ECB-R029`, `ECB-R030`, `ECB-R031`, `ECB-R032` |
| `ECBS-C3` | [rules-usecase.md](rules-usecase.md) | Parallelize only independent operations | `UCA-04` | `ECB-R034` |
| `ECBS-C4` | [rules-usecase.md](rules-usecase.md) | Use exact five-line phase JSDoc | `UCA-03` | `ECB-R037` |
| `ECBS-C5` | [rules-usecase.md](rules-usecase.md) | Align injected fields, parameters and assignments | `UCA-04` | `ECB-R005` |
| `ECBS-C6` | [rules-usecase.md](rules-usecase.md) | Execution comments and real transaction lifetime | `UCA-03` | — |
| `ECB-R033` | [rules-usecase.md](rules-usecase.md) | Load relevant data in batches and keep domain names | `UCA-01` | `GANO-R33` |
| `ECBS-Cp1` | [rules-application-coordination.md](rules-application-coordination.md) | Justify a pure cross-domain Coordinator | `UCA-01` | `OB-03-coordinator`, `ECB-R035` |
| `ECBS-Cp2` | [rules-application-coordination.md](rules-application-coordination.md) | Keep algorithms and infrastructure out | `UCA-01` | — |
| `ECBS-Cp3` | [rules-application-coordination.md](rules-application-coordination.md) | Name pure coordination by its result | `UCA-01` | — |
| `FPB-DEL-01` | [rules-delegator.md](rules-delegator.md) | Trace selection and every reachable strategy | `DEL-01` | — |
| `FPB-DEL-02` | [rules-delegator.md](rules-delegator.md) | Verify each branch's adapter contract | `DEL-02` | — |
| `ECBS-D1` | [rules-service.md](rules-service.md) | Keep Services abstract and delegate domain behavior | `SVC-02` | `SVC-001` |
| `OB-04-service` | [rules-service.md](rules-service.md) | QueryService owns one domain repository | `SVC-04` | `ECB-R038`, `ECB-R046` |
| `ECBS-D2` | [rules-service.md](rules-service.md) | Keep query names, cardinality and outputs exact | `SVC-01` | `OB-04-returns`, `ECB-R010`, `ECB-R011`, `ECB-R012`, `ECB-R014` |
| `ECBS-D3` | [rules-service.md](rules-service.md) | Match method parameters to their names | `SVC-01` | — |
| `ECBS-D4` | [rules-service.md](rules-service.md) | Separate await and return without changing errors | `TST-02` | `ECB-R107` |
| `ECBS-D5` | [rules-service.md](rules-service.md) | Establish preconditions once; retain concurrent guards | `SVC-01` | `ECB-R043`, `ECB-R044`, `GANO-R15` |
| `ECBS-D6` | [rules-service.md](rules-service.md) | Name operation-conflict guarantees explicitly | `SVC-01` | — |
| `ECB-R039` | [rules-service.md](rules-service.md) | Preparation delegates construction and transitions | `SVC-02` | `ECB-R040`, `ECB-R041` |
| `SVC-EXEC` | [rules-service.md](rules-service.md) | Persistence methods honor the port contract | `SVC-03` | — |
| `ECBS-A1` | [rules-domain.md](rules-domain.md) | Represent Entity identity and complete types | `DOM-01` | `DOM-001`, `ECB-R047`, `ECB-R048`, `ECB-R049`, `ECB-R056` |
| `ECBS-A2` | [rules-domain.md](rules-domain.md) | Put static construction in Factory | `DOM-01` | — |
| `ECBS-A3` | [rules-domain.md](rules-domain.md) | Own algorithms in the appropriate Domain | `DOM-02` | `DOM-012`, `ECB-R053`, `ECB-R055`, `ECB-R063`, `GANO-R06` |
| `ECBS-A4` | [rules-domain.md](rules-domain.md) | Validate creation; distinguish existing-state behavior | `DOM-01` | `DOM-008`, `OB-02-factory`, `ECB-R061`, `GANO-R05` |
| `ECBS-A5` | [rules-domain.md](rules-domain.md) | Keep complete, immutable, valid state | `DOM-02` | `DOM-009`, `OB-02-invariants`, `ECB-R050`, `ECB-R051`, `ECB-R059`, `ECB-R095`, `GANO-R14`, `GANO-R30` |
| `OB-02-errors` | [rules-domain.md](rules-domain.md) | Separate contextual errors from invariant failures | `DOM-04` | `ECB-R066` |
| `ECBS-A6` | [rules-domain.md](rules-domain.md) | Validate structured identifiers centrally | `DOM-05` | — |
| `ECBS-A7` | [rules-domain.md](rules-domain.md) | Expose business predicates, not raw status decisions | `DOM-02` | `OB-02-predicates`, `GANO-R04`, `GANO-R16` |
| `ECBS-A8` | [rules-domain.md](rules-domain.md) | Use first-class collections and semantic verbs | `DOM-03` | `OB-02-collections`, `ECB-R013`, `ECB-R058`, `ECB-R060`, `GANO-R07`, `GANO-R19`, `GANO-R32` |
| `ECBS-A9` | [rules-domain.md](rules-domain.md) | Use one positive equality predicate | `DOM-02` | `GANO-R26` |
| `ECBS-A10` | [rules-domain.md](rules-domain.md) | Keep repository ports segregated and documented | `IRP-01` | `ECB-R067`, `ECB-R073` |
| `ECBS-A11` | [rules-domain.md](rules-domain.md) | Name transitions by their business event | `DOM-02` | — |
| `ECBS-B1` | [rules-domain.md](rules-domain.md) | Keep predicate and assertion contracts distinct | `DOM-04` | — |
| `ECB-R054` | [rules-domain.md](rules-domain.md) | Choose method syntax for real override behavior | `TST-02` | — |
| `ECB-R062` | [rules-domain.md](rules-domain.md) | Use a composite only for its real domain behavior | `DOM-02` | — |
| `ECBS-K1` | [rules-valueobject.md](rules-valueobject.md) | Model values without Entity identity | `DOM-05` | `ECB-R057` |
| `ECBS-K2` | [rules-valueobject.md](rules-valueobject.md) | Preserve immutable value semantics | `DOM-05` | — |
| `ECBS-K3` | [rules-valueobject.md](rules-valueobject.md) | Separate raw and formatted structured IDs | `DOM-05` | — |
| `ECBS-K4` | [rules-valueobject.md](rules-valueobject.md) | Provide the structured-ID Factory contract | `DOM-05` | — |
| `ECBS-E1` | [rules-repository.md](rules-repository.md) | Name and place DB adapters and mappers precisely | `DBR-02` | `OB-05-db`, `ECB-R069` |
| `ECBS-E5` | [rules-repository.md](rules-repository.md) | Mark mapping and validation where they occur | `DBR-02` | `ECB-R070` |
| `ECBS-E2` | [rules-repository.md](rules-repository.md) | Preserve query cardinality and write contracts | `IRP-01` | `ECB-R071`, `ECB-R072`, `GANO-R09`, `GANO-R18` |
| `ECBS-E3` | [rules-repository.md](rules-repository.md) | Bind every repository to the intended client | `DBR-04` | — |
| `ECBS-E4` | [rules-repository.md](rules-repository.md) | Repository translates and persists; Domain decides | `DBR-01` | `OB-05-general`, `ECB-R068`, `GANO-R08` |
| `S2` | [rules-repository.md](rules-repository.md) | Keep DB and provider responsibilities explicit | `DBR-01` | — |
| `ECB-R074` | [rules-repository.md](rules-repository.md) | Keep upsert meaning consistent across layers | `DBR-01` | `GANO-R17` |
| `ECB-R075` | [rules-repository.md](rules-repository.md) | Specify batch and empty-input behavior | `DBR-01` | — |
| `ECB-R076` | [rules-repository.md](rules-repository.md) | Keep absence distinct from failure | `DBR-03` | — |
| `ECB-R077` | [rules-repository.md](rules-repository.md) | Preserve schema lifecycle and history | `DBR-01` | — |
| `ECBS-Ep1` | [rules-external-api.md](rules-external-api.md) | Keep provider port, client and adapter separate | `APR-01` | `ECB-R078` |
| `ECBS-Ep2` | [rules-external-api.md](rules-external-api.md) | Keep the client private and configuration explicit | `APR-01` | `ECB-R079`, `ECB-R083`, `ECB-R086` |
| `ECBS-Ep3` | [rules-external-api.md](rules-external-api.md) | Do not leak provider representations | `APR-02` | `ECB-R080`, `ECB-R081` |
| `OB-05-api` | [rules-external-api.md](rules-external-api.md) | Map provider response to Props; own identity in Repository | `APR-02` | — |
| `S10` | [rules-external-api.md](rules-external-api.md) | Make provider failures explicit and recoverable | `APR-03` | `ECB-R084` |
| `OB-06-errors` | [rules-external-api.md](rules-external-api.md) | Preserve error semantics and field names | `APR-03` | — |
| `ECB-R082` | [rules-external-api.md](rules-external-api.md) | Check provider/subtype applicability before effects | `APR-02` | — |
| `ECB-R085` | [rules-external-api.md](rules-external-api.md) | Avoid avoidable remote N+1 work | `APR-01` | — |
| `ECBS-F1` | [rules-controller.md](rules-controller.md) | One endpoint delegates to one UseCase | `CTR-01` | `ECB-R019` |
| `ECBS-F2` | [rules-controller.md](rules-controller.md) | Validate the HTTP contract before orchestration | `CTR-02` | `ECB-R020` |
| `ECBS-F3` | [rules-controller.md](rules-controller.md) | Supply executable REST request examples | `CTR-02` | `ECB-R117` |
| `ECBS-F4` | [rules-controller.md](rules-controller.md) | Use transaction options and correct client lifecycle | `CTR-03` | — |
| `ECBS-F5` | [rules-controller.md](rules-controller.md) | Preserve the displayed route header | `CTR-02` | `CTL-010` |
| `ECBS-F6` | [rules-controller.md](rules-controller.md) | Serialize only allowed response data | `SEC-02` | `ECB-R024` |
| `ECBS-F7` | [rules-controller.md](rules-controller.md) | Keep composition wiring complete and focused | `CTR-03` | `ECB-R027`, `GANO-R11` |
| `ECBS-F8` | [rules-controller.md](rules-controller.md) | Choose transaction scope by actual effects | `CTR-03` | `ECBS-F9`, `ECB-R021`, `ECB-R022` |
| `ECB-R025` | [rules-controller.md](rules-controller.md) | Match route and method to the business action | `CTR-02` | `ECB-R026`, `GANO-R21` |
| `ECBS-G2` | [rules-transaction.md](rules-transaction.md) | Keep banking/provider effects outside DB transactions | `INT-03` | `S3`, `ECB-R087`, `ECB-R090` |
| `S5` | [rules-transaction.md](rules-transaction.md) | Protect retryable financial commands from replay | `INT-02` | `ECB-R088` |
| `S8` | [rules-transaction.md](rules-transaction.md) | Preserve atomic and concurrent invariants | `INT-02` | `ECB-R023` |
| `ECB-R091` | [rules-transaction.md](rules-transaction.md) | Report committed outcomes only | `INT-02` | — |
| `ECBS-G1` | [rules-financial.md](rules-financial.md) | Use decimal arithmetic and resolve rounding explicitly | `INT-01` | `ECB-R064`, `ECB-R112`, `GANO-R37`, `GANO-R38` |
| `S9` | [rules-financial.md](rules-financial.md) | Persist evidence for reconciliation and causal movements | `INT-03` | `ECB-R089`, `ECB-R092`, `GANO-R28`, `GANO-R29` |
| `S4` | [rules-security.md](rules-security.md) | Verify server authentication, authorization and ownership | `SEC-01` | `ECB-R115` |
| `S7` | [rules-security.md](rules-security.md) | Allowlist sensitive output and logs | `SEC-02` | `ECB-R094` |
| `S6` | [rules-webhook.md](rules-webhook.md) | Verify authenticity, replay and terminal-state safety | `SEC-03` | — |
| `ECBS-I1` | [rules-testing.md](rules-testing.md) | Use project test placement and shared factories | `TST-01` | — |
| `ECBS-I2` | [rules-testing.md](rules-testing.md) | Test each layer's actual responsibility | `TST-01` | — |
| `S13` | [rules-testing.md](rules-testing.md) | Exercise the material risk, not only happy-path mocks | `TST-01` | `ECB-R113`, `ECB-R114`, `ECB-R116` |
| `ECB-R108` | [rules-testing.md](rules-testing.md) | Keep test intent and execution readable | `TST-01` | — |
| `ECB-R109` | [rules-testing.md](rules-testing.md) | Trace acceptance cases to the source | `TST-01` | — |
| `ECB-R110` | [rules-testing.md](rules-testing.md) | Cover allowed and forbidden state transitions | `TST-01` | — |
| `ECB-R111` | [rules-testing.md](rules-testing.md) | Assert collection content and business identity | `TST-01` | — |
| `ECB-R096` | [rules-observability.md](rules-observability.md) | Make inconsistency logs actionable | `INT-03` | — |
| `ECB-R097` | [rules-observability.md](rules-observability.md) | Name scheduled/command work by business action | `TST-03` | — |
| `ECB-R098` | [rules-observability.md](rules-observability.md) | Preserve manual-flow guards in alternate paths | `SEC-01` | `GANO-R13` |
| `ECB-R099` | [rules-observability.md](rules-observability.md) | Explain every alert-triggering inconsistency | `INT-03` | `GANO-R31` |
| `ECBS-G3-1` | [rules-coding.md](rules-coding.md) | Use guard clauses instead of else | `TST-03` | `ECB-R102` |
| `ECBS-G3-2` | [rules-coding.md](rules-coding.md) | Do not use Partial to erase the domain contract | `TST-02` | `ECB-R101` |
| `ECBS-G3-3` | [rules-coding.md](rules-coding.md) | Do not hide type errors with as never | `TST-02` | — |
| `ECBS-G3-5` | [rules-coding.md](rules-coding.md) | Use exact domain vocabulary and meaningful names | `TST-03` | `OB-01`, `ECB-R009`, `ECB-R015`, `ECB-R016`, `ECB-R018`, `GANO-R20`, `GANO-R22` |
| `ECBS-G3-6` | [rules-coding.md](rules-coding.md) | Name methods by their actual operation | `TST-03` | `ECB-R008`, `GANO-R23`, `GANO-R24` |
| `ECBS-G3-7` | [rules-coding.md](rules-coding.md) | Do not reconstruct domain behavior from props | `DOM-02` | `ECB-R052`, `GANO-R25` |
| `ECBS-G3-8` | [rules-coding.md](rules-coding.md) | Distinguish an absent key from an undefined value | `TST-02` | `ECB-R065`, `GANO-R35` |
| `ECBS-G3-9` | [rules-coding.md](rules-coding.md) | Use distinct, stable, semantically correct errors | `DOM-04` | `ECB-R093` |
| `ECBS-G3-10` | [rules-coding.md](rules-coding.md) | Make semantic processing stages readable | `TST-03` | `OB-06-structure`, `GANO-R27` |
| `ECBS-G3-11` | [rules-coding.md](rules-coding.md) | Avoid pass-through wrappers and synonymous types | `TST-03` | `OB-06-wrappers` |
| `ECBS-G3-12` | [rules-coding.md](rules-coding.md) | Keep domain enum values exact and boundary-mapped | `TST-02` | `OB-06-enums`, `GANO-R34` |
| `ECBS-G3-13` | [rules-coding.md](rules-coding.md) | Reuse established date behavior | `TST-02` | `OB-06-dates` |
| `ECBS-H1` | [rules-coding.md](rules-coding.md) | Preserve explicit import groups and ordering | `TST-02` | `ECB-R104` |
| `ECBS-H2` | [rules-coding.md](rules-coding.md) | Verify supported import resolution before choosing style | `TST-02` | — |
| `ECBS-H3` | [rules-coding.md](rules-coding.md) | Sort applicable enum keys without changing values | `TST-03` | — |
| `ECB-R017` | [rules-coding.md](rules-coding.md) | Name and reuse meaningful constants | `TST-03` | `ECB-R103`, `ECBS-G3-4` |
| `ECB-R100` | [rules-coding.md](rules-coding.md) | Keep type conversion at real boundaries | `TST-02` | `GANO-R36` |
| `ECB-R105` | [rules-coding.md](rules-coding.md) | Keep names and exact paths consistent | `TST-03` | — |
| `ECB-R106` | [rules-coding.md](rules-coding.md) | Remove debug and dead implementation | `TST-03` | — |
| `API-RETRY` | [rules-external-api.md](rules-external-api.md) | Define the provider retry and operation identity contract | `APR-04` | — |

## Source rulebook lookup

| Original ID | Original section and lines | Canonical card |
|---|---|---|
| `ECB-R001` | `ECB_PROJECT_RULEBOOK.md`, Đọc ít nhất 2–3 implementation gần nhất trước khi viết code, lines 54–80 | `ECB-R001` |
| `ECB-R002` | `ECB_PROJECT_RULEBOOK.md`, Áp dụng thứ tự ưu tiên khi các tài liệu mâu thuẫn, lines 81–111 | `ECB-R002` |
| `ECB-R003` | `ECB_PROJECT_RULEBOOK.md`, Giữ PR đúng phạm vi; không mang migration hoặc refactor không liên quan, lines 112–135 | `ECB-R003` |
| `ECB-R004` | `ECB_PROJECT_RULEBOOK.md`, Không xóa behavior hiện hữu chỉ vì trông trùng lặp, lines 136–161 | `ECB-R003` |
| `ECB-R005` | `ECB_PROJECT_RULEBOOK.md`, Thứ tự business rõ ràng quan trọng hơn alphabet trong các chuỗi nghiệp vụ, lines 162–193 | `ECBS-C5` |
| `ECB-R006` | `ECB_PROJECT_RULEBOOK.md`, Xóa file, abstraction và getter không tạo giá trị, lines 194–225 | `ECBS-J1` |
| `ECB-R007` | `ECB_PROJECT_RULEBOOK.md`, Tên UseCase phải là Domain + Business Action + UseCase, lines 226–249 | `ECBS-C2` |
| `ECB-R008` | `ECB_PROJECT_RULEBOOK.md`, Tên method phải bắt đầu bằng động từ và phản ánh đúng side effect, lines 250–273 | `ECBS-G3-6` |
| `ECB-R009` | `ECB_PROJECT_RULEBOOK.md`, Biến đặt entity noun trước, trạng thái/qualifier sau, lines 274–297 | `ECBS-G3-5` |
| `ECB-R010` | `ECB_PROJECT_RULEBOOK.md`, `find` trả dữ liệu; `guarantee` chỉ bảo đảm điều kiện, lines 298–330 | `ECBS-D2` |
| `ECB-R011` | `ECB_PROJECT_RULEBOOK.md`, Cardinality phải xuất hiện trong tên query, lines 331–354 | `ECBS-D2` |
| `ECB-R012` | `ECB_PROJECT_RULEBOOK.md`, `All` chỉ dùng cho truy vấn không filter, lines 355–379 | `ECBS-D2` |
| `ECB-R013` | `ECB_PROJECT_RULEBOOK.md`, `filter`, `find`, `collect/build` phải đúng semantics, lines 380–413 | `ECBS-A8` |
| `ECB-R014` | `ECB_PROJECT_RULEBOOK.md`, Tên RawData và DomainObject phải phân biệt ranh giới, lines 414–437 | `ECBS-D2` |
| `ECB-R015` | `ECB_PROJECT_RULEBOOK.md`, Tên singular/plural phải khớp kiểu trả và quan hệ, lines 438–461 | `ECBS-G3-5` |
| `ECB-R016` | `ECB_PROJECT_RULEBOOK.md`, Tên số liệu phải nói rõ ý nghĩa, thời điểm và nguồn suy ra, lines 462–485 | `ECBS-G3-5` |
| `ECB-R017` | `ECB_PROJECT_RULEBOOK.md`, Constant phải chứa domain và đơn vị, lines 486–510 | `ECB-R017` |
| `ECB-R018` | `ECB_PROJECT_RULEBOOK.md`, Không dùng abbreviation khó đoán hoặc tên kỹ thuật thay cho business term, lines 511–536 | `ECBS-G3-5` |
| `ECB-R019` | `ECB_PROJECT_RULEBOOK.md`, Controller chỉ làm HTTP, middleware, DI, gọi UseCase và tạo response, lines 537–576 | `ECBS-F1` |
| `ECB-R020` | `ECB_PROJECT_RULEBOOK.md`, Authentication, authorization và request validation chạy trước business UseCase, lines 577–604 | `ECBS-F2` |
| `ECB-R021` | `ECB_PROJECT_RULEBOOK.md`, Read-only query không mở transaction, lines 605–631 | `ECBS-F8` |
| `ECB-R022` | `ECB_PROJECT_RULEBOOK.md`, Multi-write cùng một business operation phải atomic, lines 632–659 | `ECBS-F8` |
| `ECB-R023` | `ECB_PROJECT_RULEBOOK.md`, Tất cả repository trong một transaction phải nhận cùng transaction client, lines 660–690 | `S8` |
| `ECB-R024` | `ECB_PROJECT_RULEBOOK.md`, Response chỉ serialize RawData/primitive DTO, không trả class instance, lines 691–714 | `ECBS-F6` |
| `ECB-R025` | `ECB_PROJECT_RULEBOOK.md`, Route phải theo convention plural, leading slash và action rõ, lines 715–738 | `ECB-R025` |
| `ECB-R026` | `ECB_PROJECT_RULEBOOK.md`, HTTP method phải khớp convention của dự án và effect thực tế, lines 739–760 | `ECB-R025` |
| `ECB-R027` | `ECB_PROJECT_RULEBOOK.md`, Controller là nơi composition dependency, không phải nơi định nghĩa port, lines 761–788 | `ECBS-F7` |
| `ECB-R028` | `ECB_PROJECT_RULEBOOK.md`, UseCase chỉ sắp xếp business steps; không chứa algorithm, lines 789–824 | `ECBS-C1` |
| `ECB-R029` | `ECB_PROJECT_RULEBOOK.md`, Sắp xếp section theo Query → Create → Update, lines 825–857 | `ECBS-C2` |
| `ECB-R030` | `ECB_PROJECT_RULEBOOK.md`, Tách prepare action và execute persistence, lines 858–891 | `ECBS-C2` |
| `ECB-R031` | `ECB_PROJECT_RULEBOOK.md`, UseCase luôn trả output object, không trả bare DomainObject, lines 892–918 | `ECBS-C2` |
| `ECB-R032` | `ECB_PROJECT_RULEBOOK.md`, `execute...` trả lại chính `outputs` sau khi thành công, lines 919–946 | `ECBS-C2` |
| `ECB-R033` | `ECB_PROJECT_RULEBOOK.md`, Hoàn tất query theo batch trước khi loop, lines 947–978 | `ECB-R033` |
| `ECB-R034` | `ECB_PROJECT_RULEBOOK.md`, Dùng `Promise.all` chỉ cho thao tác độc lập, lines 979–1009 | `ECBS-C3` |
| `ECB-R035` | `ECB_PROJECT_RULEBOOK.md`, Chỉ dùng Coordinator cho coordination thật sự cross-domain, lines 1010–1045 | `ECBS-Cp1` |
| `ECB-R036` | `ECB_PROJECT_RULEBOOK.md`, Không tạo error, parse provider payload hoặc làm decimal arithmetic trong UseCase, lines 1046–1071 | `ECBS-C1` |
| `ECB-R037` | `ECB_PROJECT_RULEBOOK.md`, Comment trong UseCase chỉ đánh dấu major business step, lines 1072–1100 | `ECBS-C4` |
| `ECB-R038` | `ECB_PROJECT_RULEBOOK.md`, QueryService: repository fetch → not-found/state guard → return, lines 1101–1129 | `OB-04-service` |
| `ECB-R039` | `ECB_PROJECT_RULEBOOK.md`, CreateService tạo DomainObject qua Factory; executeCreate gọi repository, lines 1130–1161 | `ECB-R039` |
| `ECB-R040` | `ECB_PROJECT_RULEBOOK.md`, UpdateService gọi behavior của DomainObject rồi executeUpdate, lines 1162–1193 | `ECB-R039` |
| `ECB-R041` | `ECB_PROJECT_RULEBOOK.md`, `executeCreate`/`executeUpdate`/`executeUpsert` đặt cuối class, lines 1194–1226 | `ECB-R039` |
| `ECB-R042` | `ECB_PROJECT_RULEBOOK.md`, Tách Query/Create/Update Service theo responsibility, lines 1227–1255 | `ECBS-J1` |
| `ECB-R043` | `ECB_PROJECT_RULEBOOK.md`, `guarantee...` trả void và throw error cụ thể, lines 1256–1282 | `ECBS-D5` |
| `ECB-R044` | `ECB_PROJECT_RULEBOOK.md`, Không lặp guard mà QueryService đã bảo đảm, lines 1283–1307 | `ECBS-D5` |
| `ECB-R045` | `ECB_PROJECT_RULEBOOK.md`, Không tạo Service nếu chỉ bọc một call không thêm semantics, lines 1308–1339 | `ECBS-C1` |
| `ECB-R046` | `ECB_PROJECT_RULEBOOK.md`, Service phải provider-independent; chi tiết Firebase/Hyper/AIFT ở adapter/client, lines 1340–1369 | `OB-04-service` |
| `ECB-R047` | `ECB_PROJECT_RULEBOOK.md`, Persisted DomainObject có `id`, `props`, `createdAt`, `updatedAt`, lines 1370–1405 | `ECBS-A1` |
| `ECB-R048` | `ECB_PROJECT_RULEBOOK.md`, Mọi DomainObject được tạo qua Factory, lines 1406–1427 | `ECBS-A1` |
| `ECB-R049` | `ECB_PROJECT_RULEBOOK.md`, Joi schema phải diễn đạt invariant chính xác từng field, lines 1428–1456 | `ECBS-A1` |
| `ECB-R050` | `ECB_PROJECT_RULEBOOK.md`, Không clamp giá trị bất khả thi thành 0, lines 1457–1485 | `ECBS-A5` |
| `ECB-R051` | `ECB_PROJECT_RULEBOOK.md`, State transition bất biến: trả instance mới, không setter, lines 1486–1516 | `ECBS-A5` |
| `ECB-R052` | `ECB_PROJECT_RULEBOOK.md`, Dùng `getProps()` cho property; không tạo getter vụn, lines 1517–1543 | `ECBS-G3-7` |
| `ECB-R053` | `ECB_PROJECT_RULEBOOK.md`, Bên trong DomainObject dùng `this.props`, không gọi public serializer, lines 1544–1569 | `ECBS-A3` |
| `ECB-R054` | `ECB_PROJECT_RULEBOOK.md`, Ưu tiên method syntax cho behavior có thể kế thừa/override, lines 1570–1605 | `ECB-R054` |
| `ECB-R055` | `ECB_PROJECT_RULEBOOK.md`, Predicate nghiệp vụ thuộc DomainObject, lines 1606–1632 | `ECBS-A3` |
| `ECB-R056` | `ECB_PROJECT_RULEBOOK.md`, DomainObject không mirror toàn bộ Prisma relation graph, lines 1633–1663 | `ECBS-A1` |
| `ECB-R057` | `ECB_PROJECT_RULEBOOK.md`, ValueObject gom một khái niệm, không có identity riêng, lines 1664–1691 | `ECBS-K1` |
| `ECB-R058` | `ECB_PROJECT_RULEBOOK.md`, Nhiều DomainObject cùng loại phải dùng first-class Collection, lines 1692–1716 | `ECBS-A8` |
| `ECB-R059` | `ECB_PROJECT_RULEBOOK.md`, Duplicate trái invariant phải throw, không silent dedupe, lines 1717–1744 | `ECBS-A5` |
| `ECB-R060` | `ECB_PROJECT_RULEBOOK.md`, Collection method cùng kiểu phải trả Collection, không array, lines 1745–1771 | `ECBS-A8` |
| `ECB-R061` | `ECB_PROJECT_RULEBOOK.md`, Transition tạo entity kế tiếp đặt trong Factory khi là creation rule, lines 1772–1797 | `ECBS-A4` |
| `ECB-R062` | `ECB_PROJECT_RULEBOOK.md`, Dùng composite DomainObject khi behavior phụ thuộc nhiều aggregate, lines 1798–1824 | `ECB-R062` |
| `ECB-R063` | `ECB_PROJECT_RULEBOOK.md`, Calculation policy thuộc Domain/Policy, không thuộc Repository hoặc Controller, lines 1825–1853 | `ECBS-A3` |
| `ECB-R064` | `ECB_PROJECT_RULEBOOK.md`, Mọi phép tính tiền dùng decimal helper và currency precision, lines 1854–1878 | `ECBS-G1` |
| `ECB-R065` | `ECB_PROJECT_RULEBOOK.md`, Optionality phải phản ánh lifecycle, không dùng để né compiler, lines 1879–1910 | `ECBS-G3-8` |
| `ECB-R066` | `ECB_PROJECT_RULEBOOK.md`, Domain entity không import ErrorFactory; dùng Design by Contract, lines 1911–1956 | `OB-02-errors` |
| `ECB-R067` | `ECB_PROJECT_RULEBOOK.md`, Repository interface là outbound port thuộc domain boundary, lines 1957–1984 | `ECBS-A10` |
| `ECB-R068` | `ECB_PROJECT_RULEBOOK.md`, Repository chỉ truy cập dữ liệu và chuyển shape; không chứa business rule, lines 1985–2014 | `ECBS-E4` |
| `ECB-R069` | `ECB_PROJECT_RULEBOOK.md`, Mapper chỉ đổi tên/shape/type giữa provider/DB và internal model, lines 2015–2051 | `ECBS-E1` |
| `ECB-R070` | `ECB_PROJECT_RULEBOOK.md`, DB row phải đi qua Mapper + Factory trước khi vào logic, lines 2052–2077 | `ECBS-E5` |
| `ECB-R071` | `ECB_PROJECT_RULEBOOK.md`, Persistence input lấy từ DomainObject, không nhận request DTO thẳng, lines 2078–2116 | `ECBS-E2` |
| `ECB-R072` | `ECB_PROJECT_RULEBOOK.md`, Query method phải diễn đạt đúng SQL semantics, lines 2117–2147 | `ECBS-E2` |
| `ECB-R073` | `ECB_PROJECT_RULEBOOK.md`, Domain interface không import Prisma type và không thêm `any`, lines 2148–2178 | `ECBS-A10` |
| `ECB-R074` | `ECB_PROJECT_RULEBOOK.md`, Upsert semantics phải đồng nhất từ interface đến UseCase, lines 2179–2208 | `ECB-R074` |
| `ECB-R075` | `ECB_PROJECT_RULEBOOK.md`, Batch update dùng `updateMany` và guard empty IDs, lines 2209–2237 | `ECB-R075` |
| `ECB-R076` | `ECB_PROJECT_RULEBOOK.md`, Absence contract phải rõ: `undefined` bình thường hay error, lines 2238–2266 | `ECB-R076` |
| `ECB-R077` | `ECB_PROJECT_RULEBOOK.md`, Schema giữ tối thiểu field cần thiết và đúng cardinality/lifecycle, lines 2267–2304 | `ECB-R077` |
| `ECB-R078` | `ECB_PROJECT_RULEBOOK.md`, Mỗi provider được biểu diễn bằng outbound port rõ ràng, lines 2305–2330 | `ECBS-Ep1` |
| `ECB-R079` | `ECB_PROJECT_RULEBOOK.md`, HTTP client sở hữu protocol, endpoint, headers, timeout và signature, lines 2331–2369 | `ECBS-Ep2` |
| `ECB-R080` | `ECB_PROJECT_RULEBOOK.md`, Adapter dịch domain ↔ provider; provider shape không leak vào UseCase, lines 2370–2397 | `ECBS-Ep3` |
| `ECB-R081` | `ECB_PROJECT_RULEBOOK.md`, Port method nhận DomainObject/ValueObject khi behavior cần domain context, lines 2398–2431 | `ECBS-Ep3` |
| `ECB-R082` | `ECB_PROJECT_RULEBOOK.md`, Guard đúng provider/subtype trước khi gọi API, lines 2432–2456 | `ECB-R082` |
| `ECB-R083` | `ECB_PROJECT_RULEBOOK.md`, Secret/config chỉ lấy từ environment; log phải mask PII và credential, lines 2457–2484 | `ECBS-Ep2` |
| `ECB-R084` | `ECB_PROJECT_RULEBOOK.md`, Dịch provider error thành project error có ngữ nghĩa, lines 2485–2518 | `S10` |
| `ECB-R085` | `ECB_PROJECT_RULEBOOK.md`, Không gọi remote API trong N+1 loop khi có batch/aggregation path, lines 2519–2545 | `ECB-R085` |
| `ECB-R086` | `ECB_PROJECT_RULEBOOK.md`, Mock provider phải được chọn rõ bằng environment và không giống production adapter, lines 2546–2571 | `ECBS-Ep2` |
| `ECB-R087` | `ECB_PROJECT_RULEBOOK.md`, Không coi DB transaction có thể rollback remote API, lines 2572–2606 | `ECBS-G2` |
| `ECB-R088` | `ECB_PROJECT_RULEBOOK.md`, Cross-system command phải có idempotency và trạng thái retryable, lines 2607–2633 | `S5` |
| `ECB-R089` | `ECB_PROJECT_RULEBOOK.md`, Thiết kế compensation hoặc reconciliation cho partial failure, lines 2634–2668 | `S9` |
| `ECB-R090` | `ECB_PROJECT_RULEBOOK.md`, Mail/notification chạy sau durable state theo business contract, lines 2669–2695 | `ECBS-G2` |
| `ECB-R091` | `ECB_PROJECT_RULEBOOK.md`, Counter, result map và log chỉ phản ánh committed outcome, lines 2696–2720 | `ECB-R091` |
| `ECB-R092` | `ECB_PROJECT_RULEBOOK.md`, Derived financial state phải reconstructable và audit được, lines 2721–2752 | `S9` |
| `ECB-R093` | `ECB_PROJECT_RULEBOOK.md`, Phân biệt ClientError và ServerError theo trách nhiệm, lines 2753–2780 | `ECBS-G3-9` |
| `ECB-R094` | `ECB_PROJECT_RULEBOOK.md`, Mỗi failure material có error ID riêng và context đủ, lines 2781–2811 | `S7` |
| `ECB-R095` | `ECB_PROJECT_RULEBOOK.md`, Impossible invariant phải fail loudly, lines 2812–2839 | `ECBS-A5` |
| `ECB-R096` | `ECB_PROJECT_RULEBOOK.md`, Monitoring log phải nêu current, expected và nguồn expected, lines 2840–2869 | `ECB-R096` |
| `ECB-R097` | `ECB_PROJECT_RULEBOOK.md`, Cron/command tách theo business action, không theo file khổng lồ, lines 2870–2899 | `ECB-R097` |
| `ECB-R098` | `ECB_PROJECT_RULEBOOK.md`, Cron phải tái dùng guard của manual flow, lines 2900–2923 | `ECB-R098` |
| `ECB-R099` | `ECB_PROJECT_RULEBOOK.md`, Alert phải bao phủ mọi inconsistency mà `hasInconsistency()` kiểm tra, lines 2924–2955 | `ECB-R099` |
| `ECB-R100` | `ECB_PROJECT_RULEBOOK.md`, Không thêm `any` hoặc cast che lỗi type, lines 2956–2979 | `ECB-R100` |
| `ECB-R101` | `ECB_PROJECT_RULEBOOK.md`, Không dùng `Partial<T>` hoặc `as never` để lách contract mới, lines 2980–3006 | `ECBS-G3-2` |
| `ECB-R102` | `ECB_PROJECT_RULEBOOK.md`, Dùng guard clause; không thêm `else`, lines 3007–3033 | `ECBS-G3-1` |
| `ECB-R103` | `ECB_PROJECT_RULEBOOK.md`, Không hardcode status, role, currency, route limit hoặc domain threshold, lines 3034–3057 | `ECB-R017` |
| `ECB-R104` | `ECB_PROJECT_RULEBOOK.md`, Imports được nhóm theo layer và sắp xếp như sibling hiện tại, lines 3058–3092 | `ECBS-H1` |
| `ECB-R105` | `ECB_PROJECT_RULEBOOK.md`, Tên file, class, folder và import path phải khớp tuyệt đối, lines 3093–3116 | `ECB-R105` |
| `ECB-R106` | `ECB_PROJECT_RULEBOOK.md`, Xóa debug, dead code và comment-out implementation trước PR, lines 3117–3142 | `ECB-R106` |
| `ECB-R107` | `ECB_PROJECT_RULEBOOK.md`, Dùng `async/await` đúng contract và tách await khỏi return khi project yêu cầu, lines 3143–3173 | `ECBS-D4` |
| `ECB-R108` | `ECB_PROJECT_RULEBOOK.md`, Unit test có 4 section: Preparation, Expectation, Execution, Assertion, lines 3174–3210 | `ECB-R108` |
| `ECB-R109` | `ECB_PROJECT_RULEBOOK.md`, Test cases phải truy vết tới spec/spreadsheet/state diagram, lines 3211–3237 | `ECB-R109` |
| `ECB-R110` | `ECB_PROJECT_RULEBOOK.md`, Cover mọi status, subtype và branch material, lines 3238–3263 | `ECB-R110` |
| `ECB-R111` | `ECB_PROJECT_RULEBOOK.md`, Collection test assert cả cardinality và relevant props, lines 3264–3290 | `ECB-R111` |
| `ECB-R112` | `ECB_PROJECT_RULEBOOK.md`, Test tiền phải có rounding, zero, negative và precision boundary, lines 3291–3314 | `ECBS-G1` |
| `ECB-R113` | `ECB_PROJECT_RULEBOOK.md`, Integration test chứng minh rollback của multi-write, lines 3315–3344 | `S13` |
| `ECB-R114` | `ECB_PROJECT_RULEBOOK.md`, Provider test cover timeout, 4xx, 5xx, malformed response và retry, lines 3345–3372 | `S13` |
| `ECB-R115` | `ECB_PROJECT_RULEBOOK.md`, Controller/integration test cover auth, role và ownership, lines 3373–3397 | `S4` |
| `ECB-R116` | `ECB_PROJECT_RULEBOOK.md`, Không để test phụ thuộc shared remote DB/setup nặng nếu unit test đủ, lines 3398–3423 | `S13` |
| `ECB-R117` | `ECB_PROJECT_RULEBOOK.md`, Mỗi endpoint mới cập nhật `.http` với success và error cases, lines 3424–3457 | `ECBS-F3` |

## Source coverage

- All 131 previous rule IDs remain canonical or aliases; no historical deduction numbers remain in the rule cards.
- All 117 compiled ECB-R rules and 38 curated Gano rules have a locator and canonical owner.
- Frontend guidance is outside the backend set. Workflow proposals are catalogued, not adopted as new mandatory process.
- See [source catalog](source-catalog.md) for source status and [decisions](decisions.md) for explicit conflicts.
