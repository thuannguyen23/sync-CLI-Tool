# Review examples

## 1. Exact UseCase structure

Schematic TypeScript, not a claim that these helper names exist in a Forbes feature. Resolve actual methods and types before recommending a patch.

Incorrect: a business branch and persistence are mixed into preparation.

```typescript
public update = async (params: ParametersFeature) => {
  if (params.amount > 0) {
    return this.repository.update(params);
  }
};
```

Correct responsibility shape: query via services, guard/transform through the owning Domain/Service, return outputs, persist through execute services. Only include phases actually used.

```typescript
public update = async (params: ParametersFeature): Promise<OutputsFeature> => {
  /**
   *
   * Query service
   *
   */
  // [Query] Feature
  const feature = await this.featureQueryService.findById(params.id);

  /**
   *
   * Update service
   *
   */
  // [Update] Feature
  const featureUpdated = this.featureUpdateService.update(feature, params);

  return { feature: featureUpdated };
};

public executeUpdate = async (outputs: OutputsFeature): Promise<OutputsFeature> => {
  // [Update] Feature
  await this.featureUpdateService.executeUpdate(outputs.feature);
  return outputs;
};
```

This example only shows the structural split. The correct action verb, parameter shape, method names, Outputs, and transaction/provider scheduling must come from the spec and actual module. The five-line blocks contain blank star lines and lowercase `service`; execute methods use operation comments. Do not copy this example's action name onto an update-specific UseCase.

The exact five-line shape comes from the supplied local UseCase rule card. Verify actual Forbes source separately; an older file with different comments is not an exemption or proof the required format is already present.

## 2. Absolute scoring with complete evidence

This is an arithmetic demonstration, not a real Forbes review. Assume a complete explicitly scoped fixture where every other applicable criterion has been inspected and verified.

| Finding | Layer | Fixed criterion | Result | Deduction |
|---|---|---|---|---:|
| F01: controller directly performs domain persistence | Controller | CTR-01 | FAIL | 4 |
| F02: preparation omits the required exact section comments | UseCase | UCA-03 | FAIL | 1 |

Score = 100 − 4 − 1 = **95/100**. If F01 also has demonstrated material financial/security impact warranting P1, verdict is **FAIL** despite 95. If the proven effect is an architectural violation graded P2, verdict is **NEEDS_CHANGES**. No failed criterion permits PASS.

Five repeated sites under CTR-01 still deduct four points total. List all sites and explain their common root cause. Two unrelated defects in different criteria can lose separate points; the same root cause is not charged twice.

## 3. Missing evidence is not a final score

If CTR-01 (weight 4) is UNKNOWN and all other criteria are verified, assessed-criteria interval = **96–100/100**, final score = **INCONCLUSIVE**. That interval is not a whole-PR rating.

If the agreed scope is incomplete even with all submitted criteria marked PASS, the final score remains unset. Resolve the missing files/spec/coverage first; never use NA simply to obtain 100.

If a proven P1 exists in partial evidence, output:
- Verdict: FAIL — proven blocking finding.
- Score: INCONCLUSIVE — incomplete agreed scope.
- Known deductions and assessed-criteria interval.
- Exact sources needed to finish.

## 4. Example layer-grouped finding

| Field | Example |
|---|---|
| Location | `functions/src/controllers/example/examplesController.ts` route callback — schematic path |
| Rule | Controller boundary rule, with exact applicable source locator |
| Condition | Handler calls `exampleTable.update` to implement the business operation |
| Why it matters | Persistence/business work bypasses the UseCase → Service → port chain and its guards |
| Correction | Keep request/response/DI/transaction ownership in Controller; call the action UseCase; let execute Service call the existing narrow repository port |
| Pattern evidence | Actual controller wiring and CreateService/ISP examples in codebase-patterns.md, limited to those responsibilities |
| Scoring | CTR-01, deduct its weight once |
| Origin | Introduced only if the base/head diff proves it |

For a real review replace every schematic location with observed paths/lines and name actual methods. Do not cite a new class as reusable existing code.

## 5. Resolve an apparent error-boundary conflict before declaring one

`repository-layer.mdc:34–36` requires database errors to be converted to domain-specific errors. `Review - Rule.md:516–519` permits a wrapper with meaningful error translation. These clauses are compatible; the latter does not forbid catches or rethrows universally.

Inspect the adapter, inherited helpers and relevant caller boundary. Name the actual database condition, translated project error, owner and preserved cause. A useful translation is a real responsibility; a mechanical catch/rethrow does not establish one. Report a demonstrated missing required translation, or mark the precise unread/disputed contract UNKNOWN. Do not manufacture a source-authority conflict from compatible wording. For a genuinely incompatible pair of requirements, cite both and follow the authority procedure.


## 6. Forbes source example

Read the [Forbes boundary walkthrough](forbes-boundary-example.md): an actual raw lookup has different public-port, Table, Database and Mapper outputs; writes return Domain while the Table returns void. It also contrasts an adapter-local IDelegator with a Domain port and distinguishes incremental query naming from existing snapshot behavior. Preserve strict rule checks without manufacturing a Prisma migration, forced void return or pure-Coordinator role. This bounded example alone has no final codebase score.
