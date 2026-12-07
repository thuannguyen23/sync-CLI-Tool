# Scoped applicability and unresolved source conflicts

## Contents

- Status policy
- Scoped reconciliations
- Unresolved or qualified conflicts
- Retained decision aliases
- Practical meaning for plans and reviews


## Status policy

A scoped reconciliation is valid only when the statements govern observably different responsibilities. It is not a declaration that the newest file, the historical skill, or an observed code pattern wins. If two applicable statements still require incompatible behavior, show both source locators and make the affected outcome UNKNOWN / an unresolved question. Do not silently pass a conflict or invent a violation. Keep unrelated legacy code separate from introduced/modified findings.

The table retains the exact source disagreements. Broad guideline language does not override an explicit exception in its own stated scope. Repeating a source claim about authority is not proof that the user designated it authoritative. No extra ADR, hook, approval registry, or workflow is required by this document.

## Scoped reconciliations

| Decision | Observable condition | Applicable interpretation |
|---|---|---|
| DEC-STRUCTURE | A value/result has no persistence identity | Entity file requirements do not justify an unused repository; use actual Entity/VO/read-model role. |
| DEC-PHASES | Query-only operation or preparation versus persistence | Query-only needs no execute phase; command preparation returns Domain/named output; persistence contract is explicit. |
| DEC-PARALLEL | An operation consumes another result/state | Keep dependency sequential; Promise.all applies only to independent work. |
| DEC-GUARDS | Same precondition already established | Avoid repeated business validation; still enforce concurrency constraints and universal construction invariants. |
| DEC-TX-INJECTION | Repository is constructed with the transaction client | S8 explicitly accepts constructor binding; no mandatory optional tx method parameter. Framework tx types stay outside Domain ports. |
| DEC-REMOTE-TX | Enclosing callback has not committed | After Promise.all is still inside transaction. Trace actual callback lifetime. |
| DEC-CONNECTION | Client is borrowed/shared rather than handler-owned | Its owner controls disconnect; per-route cleanup cannot disconnect a TransactionClient/shared singleton. |
| DEC-COMMENTS | C2 sketch versus C4 exact formatting target | C4 supplies exact five-line UseCase blocks. F5 displayed route block has six lines despite its prose label. |
| DEC-BLUEPRINT | Source code is a schematic illustration | Do not copy as any, missing validation, arbitrary first provider item or unsafe external-call lifetime. |
| DEC-NAMING-SCOPE | Guard/transition belongs to named operation family | Exact formula applies to that family, not every unrelated cancel/close/existence method. |
| DEC-QUERY-NAMING | Review-Rule379–382 explicitly distinguishes existing filtered AllBy examples from new methods | Use Many for introduced/expressly renamed queries or an explicit naming-conformance scope. Existing snapshot AllBy alone is a legacy observation under this clause; all actual filter/cardinality/return contracts remain enforceable. A touched file is not a migration mandate. |
| DEC-ERROR-TRANSLATION | Repository MDC34–36 plus Review-Rule516–519 | Meaningful DB-error conversion and wrappers with a real error boundary are compatible. Trace condition, owner, translated error and cause; do not fabricate a catch prohibition or assume an unread boundary is compliant. |
| DEC-TESTING | Layer delegates an algorithm to Domain | Test delegation/guards at Service and the algorithm at Domain; no duplicate suite, no untested responsibilities. |
| DEC-ENUMS | Numeric/persisted/API values already deployed | Key order/format rules do not authorize renumbering or changing stored values. |
| DEC-DATES | Source helper name differs from actual export | Reuse real date behavior; source responsibility label does not prove a path. |
| DEC-PROFILE | Selected ECB source root and actual Prisma/Firestore/provider capability | Apply technology-specific clauses only to that ECB responsibility. Other-project patterns are not an implementation option; see project-scope.md. |
| DEC-VARIANT | One archive contains differing application roots | Compare separately; select the target before planning when paths/contracts differ. Never synthesize a hybrid source. |
| DEC-INTERNAL-PORT | An interface belongs entirely to adapter internals | Infrastructure fields in an adapter-internal interface are not automatically Domain-port leakage; follow actual inward consumers. |
| DEC-MAPPER-DIRECTION | DB read/write, API response/request/status, HTTP/mail | Apply the source/target contract, not a universal Props-only output; retain incremental API response rule. |
| DEC-CONTRACT | Explicit generic/domain port versus shorthand output slogan | Expand port types and compare implementation/caller; existing Domain writes and existence predicates need no arbitrary void rewrite. Transport leakage remains separately assessable. |
| DEC-DEPENDENCY | Local type/schema reexports a package | Inspect locked source and local extensions when material; no invented local duplicate or HEAD substitution. |

## Unresolved or qualified conflicts

| ID | Conflict | Safe treatment before an affected review/implementation |
|---|---|---|
| CFX-01 | Workbook `Rules!E11` bans Coordinator; archive C' and Review-Rule134–147 permit pure cross-domain coordinator. | Keep both. Ask which applicable convention governs if adding one is material; do not infer priority from date/title. |
| CFX-02 | Archive UseCase C1 strict service chain versus rulebook R045 direct-adapter exception. | Do not silently grant bypass. Resolve applicability before judging that precise boundary. |
| CFX-03 | UseCase MDC36 says validate all input; Controller Joi + Factory validation + QueryService guards allocate validation elsewhere. | Distinguish ensuring prerequisites from reimplementing each validation. Exact owner unresolved if a task demands both. |
| CFX-04 | Service MDC13–14 demands defensive checks every time; archive D5 forbids repeated UpdateService validation. | Preserve construction/input guards and concurrency constraints; repeated same precondition is a conflict, not automatic double requirement. |
| CFX-05 | Service D1 bans calling a domain selection; Review-Rule allows one named post-fetch operation. | Keep algorithm in Domain; distinguish simple named delegation from hidden FIFO/calculation pipeline (Coding Rules PR941). Do not claim old wording is superseded. |
| CFX-06 | Service D2 says create/update/delete void; backend slides21,25 and R039–R041 return prepared Domain/output. | Preparation and persistence are separate contracts. Void cannot be imposed on preparation. Execution return follows resolved port/caller contract. |
| CFX-07 | C2 returns void, C6 returns outputs; simplified three-line QueryService vs exact five-line C4. | Exact C4 for formatting; preserve actual execution-output contract instead of copying the inconsistent sketch. |
| CFX-08 | Strict all-queries-before-build versus explicit pure-build-dependent-query case. | Scope to reads before first write; pure build may supply next read's IDs, clearly document no I/O. |
| CFX-09 | Archive A3 forbids any external Domain inspection; Review-Rule52–67 allows another Domain input. | Single-instance responsibility and collection ownership can be distinguished; remaining context conflicts stay visible. |
| CFX-10 | Factory computes derived object (R061/curatedR05) versus Review-RuleFactory initial-only. | Same-identity transition belongs Entity; distinct successor creation requires explicit identity contract. |
| CFX-11 | Domain no errors/checks vs absolute invariant construction validation. | Separate contextual Service errors from construction invariant Factory errors. Separate Policy-class placement still unresolved. |
| CFX-12 | Archive original GroupB bans separate Policy class; Policy MDC defines it; R063 allows Domain/Policy. | Do not mandate creating/deleting a Policy until applicable rule resolved. Predicate/assertion method contract still usable. |
| CFX-13 | getProps limited to transfer in coding MDC60/archiveG3-7 versus R052/curatedR25 normal data access. | Domain algorithm ownership unambiguous; blanket getter usage is unresolved where both source scopes match. |
| CFX-14 | RawData inputs blanket forbidden in old critical table/workbook versus Review-Rule explicit Coordinator/raw query paths. | Domain RawDataType and raw provider JSON are different. Apply explicit raw read/coordinator scope; no bypass of invariants or provider leakage. |
| CFX-15 | Shorthand raw/Domain/void rules versus explicit existence/aggregate and command capabilities. | The selected ECB source defines generic create/update/upsert as Promise<T> and exists as boolean. Resolve by operation scope and actual port/caller where possible; no universal void rewrite or arbitrary result allowance. A genuinely contradictory applicable rule remains unresolved. |
| CFX-16 | E3 per-method optional tx versus S8 transaction-bound constructor accepted. | Constructor binding satisfies support; no need to expose Prisma in Domain port. UseCase tx prohibition derives from dependency direction. |
| CFX-17 | Service MDC owns transaction vs controller F9 owns it. | Do not add nested/global transaction management until chosen composition contract known; same-client atomicity remains required. |
| CFX-18 | All DB mutation transaction F8 vs R022 dependent multiwrite; GET no transaction vs R021 justified snapshot/lock exception. | Classify effects and invariant; ask when single-write/read snapshot transaction policy is material. HTTP verb alone is insufficient. |
| CFX-19 | C6 external call after Promise.all claimed safe vs F9 execute inside callback. | Whole call graph decides. After Promise.all is not after commit. |
| CFX-20 | Firestore mail trigger explicitly exempt from TX-UNSAFE vs DB-only atomicity. | Preserve exact exception while testing commit/delivery failure; never extend it to banking/crypto API calls. |
| CFX-21 | F4 per-request disconnect vs shared/borrowed client lifecycle. | Disconnect owned client only; transaction client cannot be disconnected like root client. |
| CFX-22 | DB infrastructure-only SQL workbook/overview vs direct Prisma/Firestore repo examples and current patterns. | Workbook marks infrastructure SQL issue nonblocking debt (Review row25). Mapping/business boundary survives; placement must be resolved in affected module. |
| CFX-23 | Repository supplement rejects env access; Review-Rule459–462 and archive APIrepo allow env client choice. | Explicit injection or one existing provider factory is safe; no automatic migration or global environment ban. |
| CFX-24 | Archive S2 DB-only constraint vs Review-Rule231–258 combined-source repo for one Domain. | Classify DB-only versus a same-Domain composition clause demonstrably applicable to the affected ECB capability; another project's implementation supplies no exception. If incompatible constraints truly apply to one module, expose them. Hidden mutation, cross-domain workflow and unsafe effects remain assessable. |
| CFX-25 | Archive API input no primitive but its example takes string; newer port query uses scalar key. | Method input must match semantic contract; no blanket string ban. |
| CFX-26 | Archive API example rawList[0] vs client ID/cardinality guarantee. | Apply single-resource cardinality responsibility explicitly; don't copy the arbitrary selection. |
| CFX-27 | ResponseMapper location api/{provider}/mapper vs archived infrastructure/api/{provider}/mapper. | Verify existing module and import resolution; select exact path only with tree evidence. Props-only boundary remains explicit. |
| CFX-28 | E1 mapper order prose versus its table; H1 class-name sorting versus MDC module-path sorting. | Exact affected module rule remains unresolved; list the contradictory alternatives, preserve group labels and deterministic order. |
| CFX-29 | Relative-only MDC18 vs Review-Rule621–636 absolute default and alias prerequisites. | Verify tsconfig/Jest/lint/runtime; do not invent @/ alias or blanket convert known baseUrl imports. |
| CFX-30 | Noun-first rule versus applicantSavingsAccount/beneficiarySavingsAccount examples. | Preserve domain vocabulary and qualify actual collisions; don't silently declare all qualifier-first samples compliant. |
| CFX-31 | HALF_UP versus all round-down versus business-specific choice. | Material rounding question blocks a confident result until its business contract is known. |
| CFX-32 | Source formula names plus/multiply vs add/times, constant path variants, dateHelper vs datetimeHelper. | Verify exact exports/paths in target commit; examples are schematic until checked. |
| CFX-33 | F5 prose three-line vs six-line route block. | Retain displayed six-line form and mention textual discrepancy. |
| CFX-34 | Original archive 99 versus split refs: strengthened exact comments/alignment, missing GroupB, different numeric rules. | Preserve meaningful clauses with exact original entry; do not import historical numeric assessment policies. |
| CFX-35 | Workbook inferred file paths/import ordering and mandatory claims based only on overview. | Keep inference label. `Rules!E16`, `E20`, `E47`; Coding sheet E2–E4 cannot establish owner approval. |
| CFX-36 | Integration recipe mock auth/Joi and dummy unauthorized router versus index claiming full auth/rollback. | Actual test behavior decides; a source label or test filename is not coverage evidence. |
| CFX-37 | Workflow proposes hooks/CI/spec JSON/signoff; new skills requested do not authorize that infrastructure. | Retain as workflow source only; do not install gates or demand invented sign-off. |

## Retained decision aliases

These names existed in the previous skill and remain searchable. They refer to the qualified table above; they do not carry the previous skill's unsupported priority choices.

| Existing decision alias | Relevant conflict |
|---|---|
| DEC-OWNERSHIP | CFX-09 |
| DEC-FACTORY | CFX-10 |
| DEC-DOMAIN-ERROR | CFX-11, CFX-12 |
| DEC-SERVICE | CFX-05 |
| DEC-SERVICE-RETURNS | CFX-06, CFX-07 |
| DEC-TX-SCOPE | CFX-17, CFX-18 |
| DEC-ROUNDING | CFX-31 |
| DEC-PROPS | CFX-13 |
| DEC-IMPORTS | CFX-28, CFX-29 |
| DEC-EXTERNAL | CFX-23 through CFX-27 |
| DEC-OCP | Architectural suggestion requires an actual extension/substitution problem, not any if statement. |
| DEC-PARAMETERS | CFX-25; scalar lookup and Domain operation are distinct contracts. |
| DEC-PREDICATES | CFX-12; Domain boolean methods and Policy assertions are different targets. |
| DEC-METHOD-SYNTAX | Arrow-method examples do not prove inherited/override compatibility; inspect actual base behavior. |
| DEC-RAWDATA | CFX-14 |
| DEC-AUTHORITY | CFX-34, CFX-35, CFX-37; consult the task's designated authority. |
| DEC-BYPASS | CFX-02 |

## Practical meaning for plans and reviews

A plan must name a material unresolved contract before presenting it as implementable. A review may still conclude on independent, sufficiently evidenced rules while an affected rule remains unknown. Exact paths, helper symbols, schema/cardinality, rounding, provider retry semantics, role/ownership requirements and return contracts cannot be fabricated from a schematic example.
