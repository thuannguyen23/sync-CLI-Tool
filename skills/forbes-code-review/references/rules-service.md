# Forbes rules: Service

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-D1` — Keep Services abstract and delegate domain behavior
- `OB-04-service` — QueryService owns one domain repository
- `ECBS-D2` — Keep query names, cardinality and outputs exact
- `ECBS-D3` — Match method parameters to their names
- `ECBS-D4` — Separate await and return without changing errors
- `ECBS-D5` — Establish preconditions once; retain concurrent guards
- `ECBS-D6` — Name operation-conflict guarantees explicitly
- `ECB-R039` — Preparation delegates construction and transitions
- `SVC-EXEC` — Persistence methods honor the port contract

<!-- rule:ECBS-D1 -->
## ECBS-D1 — Keep Services abstract and delegate domain behavior

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SVC-02`. **Aliases:** `SVC-001`.

Service expresses abstract Query/Create/Update/Delete or a closely related domain operation, independent of Prisma/HTTP/provider details. No money formula, FIFO allocation, collection filter/reduction or raw status algorithm belongs here. Delegate to the Domain/collection and translate a result into a context-specific error where that is the Service's contract.

Review-Rule permits one clear post-fetch Domain operation whose purpose is visible in the method name. The archive D1 forbids even a domain selection call, so retain that conflict rather than claiming it was silently superseded. A QueryService that also computes eligibility, FIFO, monetary amounts and operation-limit errors hides a domain algorithm under either interpretation. Fetch relevant records, then expose the behavior through the owning Domain and preparation Service. The named example in the source document is provenance, not a claimed Forbes method.

**Schematic before:** Service computes `balance + amount` and mutates raw props. **After:** it calls `account.deposit(amount)` and persists the returned immutable account through execution.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/12-service-rules.md.docx`, §D1; `01_overview_cleanArchitecture-english.pptx`, slides 5,9; `Review - Rule.md`, lines 164–196; `Coding_Rules_Backend.md`, lines 24–52.
<!-- endrule:ECBS-D1 -->

<!-- rule:OB-04-service -->
## OB-04-service — QueryService owns one domain repository

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SVC-04`. **Aliases:** `ECB-R038`; `ECB-R046`.

Use `{DomainObject}{Query|Create|Update|Delete}Service` for those responsibilities. The verified Forbes source also contains Upsert, Import, API/auth/file, composite transaction Services and ServiceFactories; classify their actual contract rather than forcing every class into CRUD or relabeling an effectful Service as a Coordinator. A single-Domain QueryService receives exactly one repository capability for that Domain. Each query delegates at least one fetch to that repository; it cannot secretly query another Domain. It may accept an already fetched other Domain as a method input. UseCase coordinates separate fetches. Honor required existing base-service contracts rather than adding redundant constructors that only call super.

If the response needs raw data without behavior, call `findRaw...`. If Domain behavior is needed, call `find...`; after behavior use `getRaw()` for response conversion. Do not perform RawDataType → DomainObject → RawDataType with no behavior; do not introduce `getRawData()` in new code.

**Sources:** `Review - Rule.md`, lines 164–196; `service-layer.mdc`, required-files/implementation-pattern; `ECB_PROJECT_RULEBOOK.md`, ECB-R038, lines 1101–1129; `ECB_PROJECT_RULEBOOK.md`, ECB-R042, lines 1227–1255; `ECB_PROJECT_RULEBOOK.md`, ECB-R046, lines 1340–1369.
<!-- endrule:OB-04-service -->

<!-- rule:ECBS-D2 -->
## ECBS-D2 — Keep query names, cardinality and outputs exact

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SVC-01`. **Aliases:** `OB-04-returns`; `ECB-R010`; `ECB-R011`; `ECB-R012`; `ECB-R014`.

Use this query matrix at the Service/port boundary:

| Method | Declared result |
|---|---|
| `findAll` | First-class Domain collection; unfiltered |
| `findRawAll` | Domain RawDataType array; unfiltered |
| `findBy...` | One DomainObject, with explicit absence contract |
| `findRawBy...` | One Domain RawDataType, with explicit absence contract |
| `findManyBy...` | First-class collection matching criteria |
| `findRawManyBy...` | Domain RawDataType array matching criteria |

Do not replace the collection with `Entity[]`, use a scalar/anonymous business DTO under a misleading find name, add redundant `Objects/Collection/Array/List` suffixes, or use `All` for a filtered result in a newly introduced or explicitly renamed query. Existing filtered `AllBy` names are legacy observations under this incremental clause; an explicit naming-conformance task makes its designated names enforceable, and unrelated body edits do not mandate renaming. Existing filtering/cardinality/return defects remain fully assessable. Domain RawDataType means the declared Domain representation, commonly `{ id, props }` but also e.g. Forbes `{ accountNumber, props }`, not provider JSON or a DB row. A guarantee is not a find query. Explicit aggregate, existence, identifier and specialized command capabilities fall outside this six-row find matrix; verify their declared semantics and applicable naming rules.

The original create/update/delete void row conflicts with two-phase preparation. Creation/update preparation returns the prepared Domain/named output; repository execution has its explicit persistence contract. Do not apply a blanket primitive-return ban to an explicitly declared existence/guarantee operation.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/12-service-rules.md.docx`, §D2; `Review - Rule.md`, lines 198–205,363–382; `ECB_PROJECT_RULEBOOK.md`, ECB-R010, lines 298–330; `ECB_PROJECT_RULEBOOK.md`, ECB-R011, lines 331–354; `ECB_PROJECT_RULEBOOK.md`, ECB-R012, lines 355–379; `ECB_PROJECT_RULEBOOK.md`, ECB-R014, lines 414–437.
<!-- endrule:ECBS-D2 -->

<!-- rule:ECBS-D3 -->
## ECBS-D3 — Match method parameters to their names

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SVC-01`. **Aliases:** None.

`findByUser(user: User)` accepts the named DomainObject; `findByUserId(userId: string)` accepts the named key. Criteria and cardinality must be visible in the method name and actual query, including ByIds versus ById. Do not retain the old name when changing representation/meaning.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/12-service-rules.md.docx`, §D3; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R18, lines 312–329; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R23, lines 397–413.
<!-- endrule:ECBS-D3 -->

<!-- rule:ECBS-D4 -->
## ECBS-D4 — Separate await and return without changing errors

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `TST-02`. **Aliases:** `ECB-R107`.

Assign the awaited result, then return it. Do not await non-Promises or drop an await required for surrounding error handling.

**Before:** `return await this.queryRepository.findRawAll();`

**After:** `const result = await this.queryRepository.findRawAll();` followed by `return result;`.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/12-service-rules.md.docx`, §D4; `service-layer.mdc`, separate-await-return; `ECB_PROJECT_RULEBOOK.md`, ECB-R107, lines 3143–3173.
<!-- endrule:ECBS-D4 -->

<!-- rule:ECBS-D5 -->
## ECBS-D5 — Establish preconditions once; retain concurrent guards

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SVC-01`. **Aliases:** `ECB-R043`; `ECB-R044`; `GANO-R15`.

QueryService can fetch, distinguish absence, check the owning Domain predicate and throw a meaningful contextual error before returning a valid DomainObject. The prescribed QueryService `guarantee...` guard contract returns void/Promise<void> or throws; it is not used to return a query result. Other existing methods named guarantee can return data; record and assess that legacy contract rather than assuming the name proves void. UpdateService trusts the established input contract and does not repeat the same business guard. This does not remove Factory invariants, unique constraints, versioned/conditional updates, or locks needed against a concurrent change after the first read.

`service-layer.mdc` asks for defensive validation at every operation; the archive D5 and curated R15 reject duplicate UpdateService guards. Identify this disagreement where the same check is under review; do not require both duplicated and absent checks.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/12-service-rules.md.docx`, §D5; `service-layer.mdc`, lines 13–14; `ECB_PROJECT_RULEBOOK.md`, ECB-R043, lines 1256–1282; `ECB_PROJECT_RULEBOOK.md`, ECB-R044, lines 1283–1307; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R15, lines 269–281.
<!-- endrule:ECBS-D5 -->

<!-- rule:ECBS-D6 -->
## ECBS-D6 — Name operation-conflict guarantees explicitly

**Applies when:** Operation-conflict guards in the described action/state family, not all project predicates.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SVC-01`. **Aliases:** None.

For the described pending-operation guard family use `guaranteeNo<Action><Status>Operation`, or `guaranteeNo<Action><Status1>Or<Status2>Operation`. Examples: `guaranteeNoCancelPendingOperation`, `guaranteeNoCancelPendingOrThirdPartySuccessOperation`. Include the action where the Domain has multiple actions; include every combined state. Do not rename all existence/ownership predicates with this family-specific formula.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/12-service-rules.md.docx`, §D6.
<!-- endrule:ECBS-D6 -->

<!-- rule:ECB-R039 -->
## ECB-R039 — Preparation delegates construction and transitions

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SVC-02`. **Aliases:** `ECB-R040`; `ECB-R041`.

Create preparation calls the validated Domain Factory and performs no persistence. Update preparation calls the Domain transition and returns its immutable result; it does not spread raw props to set a state. Expose the business operation clearly; do not hide many algorithms inside a query-sounding method. Put prepare methods before execute methods.

**Schematic before:** `create()` calls `prisma.create`, or `update()` returns `{ ...account.getProps(), balance: newBalance }`. **After:** `create()` returns Factory-created Domain; `update()` calls the owning Domain behavior; execute methods persist those prepared Domains.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R039, lines 1130–1161; `ECB_PROJECT_RULEBOOK.md`, ECB-R040, lines 1162–1193; `ECB_PROJECT_RULEBOOK.md`, ECB-R041, lines 1194–1226; `02_backend_clean_archtecture-english.pptx`, slides 21,25; `Coding_Rules_Backend.md`, lines 24–52.
<!-- endrule:ECB-R039 -->

<!-- rule:SVC-EXEC -->
## SVC-EXEC — Persistence methods honor the port contract

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `SVC-03`. **Aliases:** None.

Execute methods delegate to the appropriate injected repository capability, use already prepared DomainObjects, and implement their explicit result/error contract. They do not independently construct global DB clients or choose a different transaction from the enclosing atomic flow. Controller-versus-Service transaction ownership is conflicting source text; follow a resolved composition contract and prove same-client behavior.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/12-service-rules.md.docx`, §D2,D5; `02_backend_clean_archtecture-english.pptx`, slides 21,24–25; `service-layer.mdc`, transaction-management; `ECB_PROJECT_RULEBOOK.md`, ECB-R023, lines 660–690; `ECB_PROJECT_RULEBOOK.md`, ECB-R039, lines 1130–1161; `ECB_PROJECT_RULEBOOK.md`, ECB-R040, lines 1162–1193; `ECB_PROJECT_RULEBOOK.md`, ECB-R041, lines 1194–1226.
<!-- endrule:SVC-EXEC -->
