# ECB rules: UseCase

Source status and scope matter. These are self-contained rule cards, not proof that every example in the source was approved. First establish scope. For a changeset, apply a card to introduced/changed behavior and inspect related unchanged code to trace effects; report unrelated legacy findings separately. For an explicit snapshot or full-module/repository audit, apply cards to all existing behavior within that scope; age alone creates no exemption. A material unresolved source conflict is an open question, not an automatic pass or a discretionary penalty. See [decisions](decisions.md) and [source catalog](source-catalog.md). Numeric evaluation comes only from the review scoring policy and rubric. Lookup aliases route source evidence to a canonical comparison card; conflicting source clauses are not identical merely because they share a card. Deduplicate demonstrated root causes, not source-ID counts. Planning uses the rules without a scoring runtime.

Examples marked **schematic** illustrate responsibility and are not claims that the shown symbols, paths or signatures exist in the target repository. Verify exact files and exports against the reviewed revision.

## Contents

- `ECBS-C1` — UseCase orchestrates; domain owners decide
- `ECBS-C2` — Separate preparation and persistence
- `ECBS-C3` — Parallelize only independent operations
- `ECBS-C4` — Use exact five-line phase JSDoc
- `ECBS-C5` — Align injected fields, parameters and assignments
- `ECBS-C6` — Execution comments and real transaction lifetime
- `ECB-R033` — Load relevant data in batches and keep domain names

<!-- rule:ECBS-C1 -->
## ECBS-C1 — UseCase orchestrates; domain owners decide

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-01`. **Aliases:** `ECB-R028`; `ECB-R036`; `ECB-R045`; `GANO-R02`; `GANO-R10`.

UseCase calls Services and an applicable pure Coordinator. Do not directly call Repository, Factory, Policy or concrete provider clients; do not implement business predicates, arithmetic, FIFO/allocation logic, filtering, mapping/reducing a domain collection, or provider-response parsing. Build error meaning in the owning Service, not by importing ErrorFactory into orchestration. A technical dependency branch is assessed by purpose, not by a keyword count. The workbook's branch-count heuristic is not a quota permitting business branches.

**Schematic before:** `items.filter(x => x.getProps().status === ACTIVE)` and `repository.create(...)` in UseCase. **After:** QueryService returns the appropriate DomainObjects, the owning Domain/collection expresses the decision, and Create/Update Service prepares and executes it.

**Conflict:** ECB-R045 permits a limited direct adapter pass-through, while C1 and curated R10 require the chain. Resolve that exact exception before treating a bypass as allowed.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C1; `ECB_PROJECT_RULEBOOK.md`, ECB-R028, lines 789–824; `ECB_PROJECT_RULEBOOK.md`, ECB-R036, lines 1046–1071; `ECB_PROJECT_RULEBOOK.md`, ECB-R045, lines 1308–1339; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R02, lines 89–101; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R10, lines 202–214; `ECB_PROJECT_RULEBOOK.md`, ECB-R045, lines 1308–1339.
<!-- endrule:ECBS-C1 -->

<!-- rule:ECBS-C2 -->
## ECBS-C2 — Separate preparation and persistence

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-02`. **Aliases:** `OB-03-command`; `ECB-R007`; `ECB-R029`; `ECB-R030`; `ECB-R031`; `ECB-R032`.

For a command, `create`/`update`/the business action prepares validated DomainObjects and returns a named output object. It must not write DB or invoke irreversible provider effects. `executeCreate`/`executeUpdate`/`execute<Action>` performs persistence through Services using those outputs. Query-only UseCases need no invented execute method. Name the UseCase `{Domain}{Action}UseCase`, with action describing behavior rather than an arbitrary generic CRUD label.

Normal preparation order is Query/guarantees → optional pure Coordinator → Create → Update. Execution order follows dependencies, not alphabet. Return a named object even for one result. The execution return is the resolved caller contract: archive C2 shows void, C6 returns outputs, and ECB-R032 allows an established different contract. Do not silently impose one contradictory return example.

**Pure-build exception:** A read may follow an in-memory build when the build supplies its identifiers: Query → Pure Build → Query → Command. Prove the middle build has no writes and finish reads before the write phase begins. Do not move unrelated writes earlier to fit a comment template.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C2,C6; `02_backend_clean_archtecture-english.pptx`, slides 21,24–25; `Coding_Rules_Backend.md`, lines 81–117; `ECB_PROJECT_RULEBOOK.md`, ECB-R007, lines 226–249; `ECB_PROJECT_RULEBOOK.md`, ECB-R029, lines 825–857; `ECB_PROJECT_RULEBOOK.md`, ECB-R030, lines 858–891; `ECB_PROJECT_RULEBOOK.md`, ECB-R031, lines 892–918; `ECB_PROJECT_RULEBOOK.md`, ECB-R032, lines 919–946.
<!-- endrule:ECBS-C2 -->

<!-- rule:ECBS-C3 -->
## ECBS-C3 — Parallelize only independent operations

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-04`. **Aliases:** `ECB-R034`.

Use `Promise.all` for independent QueryService calls under the strict convention. Keep dependent operations sequential; independence includes data, error, state and concurrency semantics, not just different method names. For execution, await dependency writes first and group only independent writes. Promise.all inside a transaction does not establish commit or physical DB parallelism.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C3,C6; `ECB_PROJECT_RULEBOOK.md`, ECB-R034, lines 979–1009.
<!-- endrule:ECBS-C3 -->

<!-- rule:ECBS-C4 -->
## ECBS-C4 — Use exact five-line phase JSDoc

**Applies when:** Preparation methods of affected command UseCases; inspect actual phases. Query-only comment requirements must be evidenced for that module.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-03`. **Aliases:** `ECB-R037`.

Each phase that actually exists uses exactly the following five physical lines, including both blank star lines. Labels are case-sensitive: `Query service`, `Coordinator`, `Create service`, `Update service`. Do not invent numbered headings or write `QueryService`/`Query Service`.

```ts
/**
 *
 * Query service
 *
 */
// [Query] DebitCard
const debitCard = await this.debitCardQueryService.findById(debitCardId);
```

Within a phase, precede each entity call group with `// [Action] EntityName`, such as `// [Query] DebitCardProduct, BankAccount`, `// [Create] Transactions`, `// [Update] BankAccount`. Keep the business/dependency order. The optional Coordinator phase is present only if there is a Coordinator. Do not add empty phases solely to print all labels.

**Before:** a three-line `QueryService` block without an entity comment. **After:** the exact block above. The archive's C2 phase sketch is not the exact C4 format. A pure-build/dependent-query flow retains honest phase comments at the actual steps; do not mislabel a query as a create to force a single uninterrupted heading sequence.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C4; `ECB_PROJECT_RULEBOOK.md`, ECB-R037, lines 1072–1100.
<!-- endrule:ECBS-C4 -->

<!-- rule:ECBS-C5 -->
## ECBS-C5 — Align injected fields, parameters and assignments

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-04`. **Aliases:** `ECB-R005`.

Sort private fields, constructor parameters and constructor assignments A–Z within their corresponding groups. Preserve one-to-one vertical correspondence: the field's dependency, parameter and assignment must remain aligned. Do not alphabetize business steps.

```ts
// Schematic: declaration order
private bankAccountQueryService: BankAccountQueryService;
private debitCardQueryService: DebitCardQueryService;

constructor(
  bankAccountRepository: IBankAccountQueryRepository,
  debitCardRepository: IDebitCardQueryRepository,
) {
  this.bankAccountQueryService = new BankAccountQueryService(bankAccountRepository);
  this.debitCardQueryService = new DebitCardQueryService(debitCardRepository);
}
```

**Before:** debitCard parameter before bankAccount while fields/assignments reverse it. **After:** consistent A–Z order and dependency correspondence. Type names and paths in the sketch must be verified before implementation.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C5; `ECB_PROJECT_RULEBOOK.md`, ECB-R005, lines 162–193.
<!-- endrule:ECBS-C5 -->

<!-- rule:ECBS-C6 -->
## ECBS-C6 — Execution comments and real transaction lifetime

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-03`. **Aliases:** None.

Execution uses inline action/entity comments rather than preparation-phase JSDoc. Await dependency writes, group independent writes, and honor declared outputs. Never treat “external call after Promise.all” as “external call after commit”: the whole execute method may still be inside the controller's transaction callback. Trace the enclosing call graph and apply the transaction pack. A historical Firestore mail-trigger exception is narrower than a banking/provider call.

**Schematic before:** controller `$transaction(t => useCase.execute(outputs))`, with `provider.charge()` after DB Promise.all inside execute. **After:** finish the DB transaction first, then perform the separately designed idempotent/reconcilable provider step; an already-approved flow may use its explicit recovery design. The exact production sequence is a business contract, not something this sketch invents.

**Sources:** `ecb-review-code-20260917T190532Z-1-001.zip`, `references/11-usecase-coordinator-rules.md.docx`, §C6; `ecb-review-code-20260917T190532Z-1-001.zip`, `references/25-codebase-safety-additions.md.docx`, §S3.
<!-- endrule:ECBS-C6 -->

<!-- rule:ECB-R033 -->
## ECB-R033 — Load relevant data in batches and keep domain names

**Applies when:** Affected code matching the responsibility described below.

**Source status:** Explicit supplied convention; read any named conflict before enforcement.

**Default primary review criterion:** `UCA-01`. **Aliases:** `GANO-R33`.

Preload/batch queryable data before loops, rather than repeated per-item calls where a suitable batch path exists. Use the actual prepared DomainObjects to identify dependent records. In the supplied AIFT case, `AIFTInvestmentPositionWithdrawals` supplies round IDs to `findManyByAIFTInvestmentPositionSpotTransactions(positionWithdrawals)`; fetching every fund round is overbroad. Prefer existing domain vocabulary over `ClosePlan` and other invented aliases. If only fund name and settlement account are needed, do not fetch a composite's unrelated representative-round behavior.

The supplied Invitation→InviteeContribution example groups coupled lookup in `AIFTInvestmentPositionInviteeContributionService.findByCustomerVerifiedAndBankAccount`. It is a named plain Service case, not a blanket exemption allowing every one-repository QueryService to fetch other domains.

**Sources:** `ECB_PROJECT_RULEBOOK.md`, ECB-R033, lines 947–978; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R20, lines 346–362; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R32, lines 534–548; `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md`, R33, lines 549–563; `Coding_Rules_Backend.md`, lines 5–20,54–79,119–190.
<!-- endrule:ECB-R033 -->
