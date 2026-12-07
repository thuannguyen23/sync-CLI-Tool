# Forbes rules: Delegator and strategy factory

These checks derive from the actual Forbes adapter contracts and supplied dependency/identity/integrity rules. They are skill checks, not invented customer behavior. Use [project scope](project-scope.md), [Forbes profile](profile-forbes.md) and [infrastructure passes](infrastructure-boundaries.md). Existing implementation is evidence, not approval.

## Contents

- `FPB-DEL-01` — Trace selection and every reachable strategy
- `FPB-DEL-02` — Verify each branch's adapter contract

<!-- rule:FPB-DEL-01 -->
## FPB-DEL-01 — Trace selection and every reachable strategy

**Applies when:** The affected Forbes adapter selects a provider/subtype strategy directly or through a factory.

**Source status:** Boundary check derived from inspected dispatch interfaces/factories and applicable architecture rules.

**Aliases:** None.

**Requirement:**

Read the selection caller, interface, factory, discriminator, all reachable branches and unsupported/default path. Match branches to the actual provider/subtype/enum contract, using locked definitions when material. A class existing on disk is not proof the factory selects it; shared signatures are not proof all branches support the same methods. Separate inactive/commented classes from executable paths. Do not assume a bulk method supports all providers because a single lookup does.

**Evidence:** Exact selection caller, internal/public interface, factory discriminator, every reachable provider/subtype branch, and unsupported/default path at the task revision.

**Sources:** `forbes_private_bank_functions.zip`, `functions/src/repositoryv2/debitCard/debitCard/delegate/DebitCardV2MySQLDelegatorFactory.ts#createByIssuer`; `IDebitCardV2MySQLDelegator.ts`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/delegator/TransferDebitCardTransactionV2DelegatorFactory.ts`; `Review - Rule.md`, Repository responsibilities and method semantics, lines 231–279; profile F35–F38.
<!-- endrule:FPB-DEL-01 -->

<!-- rule:FPB-DEL-02 -->
## FPB-DEL-02 — Verify each branch's adapter contract

**Applies when:** A selected Forbes strategy transforms, hydrates or executes an adapter capability.

**Source status:** Boundary check derived from actual internal/public contracts and supplied mapping/integrity obligations.

**Aliases:** None.

**Requirement:**

For each branch record input/intermediate, caller-visible raw/Domain/result, identity/subtype, cardinality, absence/unavailable/error semantics and capability coverage. Trace its collaborators and return consumer. An internal IDelegator accepting a Table type is not a Domain-port leak unless that dependency crosses inward. MySQL/provider I/O is possible in this infrastructure role; pure-Coordinator restrictions do not govern it. Keep business algorithms with their owning Domain/application responsibility.

Expose provider reads, mutations, DB writes and compensation for each branch. A method called rollback does not prove inverse provider behavior or distributed atomicity. Apply [transaction/effect rules](rules-transaction.md), [API retry and mapping rules](rules-external-api.md), and [inward dependency rules](rules-architecture.md) to their own responsibilities. This card owns the selected strategy's capability and representation contract. Record all applicable rule outcomes while grouping evidence for one demonstrated root cause into one finding.

**Evidence:** Per-branch input/intermediate/result and its consumer; identity/subtype, cardinality, absence/unavailable/error behavior, supported capability, and ordered provider/DB effects.

**Sources:** `forbes_private_bank_functions.zip`, `functions/src/repositoryv2/debitCard/debitCard/delegate/DebitCardCherryVisa01MySQLDelegator.ts`; `DebitCardSakuraWalletMySQLDelegator.ts`; `functions/src/repositoryv2/transaction/transfer/TransferDebitCardTransactionV2/delegator/TransferDebitCardTransactionV2CherryVisa01Delegator.ts`; `TransferDebitCardTransactionV2SakuraDelegator.ts`; `Review - Rule.md`, lines 231–321,325–382; profile F35–F38.
<!-- endrule:FPB-DEL-02 -->
