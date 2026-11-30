# Worked Forbes boundary example

This is an **observational example**, not a new business specification, READY implementation plan, whole-module approval or final score. Evidence is the Forbes ZIP identified in [profile-forbes](profile-forbes.md). Reopen exact task source before using it. Contracts inferred from the checked body/port are not presented as compiler-run evidence.

## 1. A real read crosses more than Repository and Mapper

The actual route mount is `functions/src/api.ts:196`, `/forbes-points`; `functions/src/controllers/forbesPoint/forbesPointsController.ts` registers `GET /:id`, authenticates the admin, creates a MySQL database/repository, and calls `ForbesPointQueryUseCase.findRawById`. UseCase and Service forward the raw query. This identifies the path; it does not approve every route's validation/error/security behavior.

The infrastructure rows below illustrate the linked table shape. `OBS-01` is an observational trace key, not an official task ID or a claim that code will change.

| Trace / Step | Role | Exact path + method | Input → return / absence | Calls / data source | Mapping / validation | Effects / handle | Change | Pattern + rule + why |
|---|---|---|---|---|---|---|---|---|
| OBS-01.a | Public port | `functions/src/domain/forbesPoint/IForbesPointRepository.ts#IForbesPointFindRawById`; generic `functions/src/domain/interface/repository/IRepository.ts#IFindRawById` | `id:string → Promise<ForbesPointRawDataType>` | Implemented by ForbesPointMySQL | Named Domain raw contract; no mysql2 packet | Declared read capability | Observation | ECBS-E2: expand the generic before claiming optionality or return shape. |
| OBS-01.b | DB repository | `functions/src/repositoryv2/forbesPoint/ForbesPointMySQL.ts#findRawById:52–65` | ID → validated raw; missing table result throws `DATABASE_DATA_NOT_FOUND_BY_ID` | `new ForbesPointsTable(this.database).selectById(id)` | `ForbesPointFactory.validate(row.props)`; returns mapped row | DB read through injected database | Observation | ECBS-E2/ECB-R076: required public lookup differs from optional Table lookup. |
| OBS-01.c | Table | `functions/src/infrastructure/mysql/table/forbesPoint/ForbesPointsTable.ts#selectById:63–86` | ID, optional `forUpdate` → mapped raw or undefined; duplicate throws | Parameterized equality on `forbesPoints.id`; database.execute | Calls rowToDomainFormat before returning | Same database; `FOR UPDATE` only when requested | Observation | DBR-01/02/03: inspect SQL, cardinality and where mapping really happens. |
| OBS-01.d | Database | `functions/src/infrastructure/mysql/database/MySQLDatabase/MySQLDatabase.ts#execute:28–45` | SQL + values → `{rows,fields}` | Bound connection when present, otherwise pool | Driver representation only | Query execution; does not begin/commit automatically | Observation | ECBS-E3: database-object injection alone does not prove this call is in a transaction. |
| OBS-01.e | Read Mapper | `functions/src/repositoryv2/forbesPoint/mapper/ForbesPointMySQLMapper.ts#rowToDomainFormat:38–68` | `ForbesPointsTableFields → {id,props}` | Converts currency and numeric fields | Structural conversion, no I/O; validation remains above | Pure conversion | Observation | ECBS-E1/E5: actual output is a Domain raw envelope, not just Props. |
| OBS-01.f | Factory boundary | `functions/src/domain/forbesPoint/ForbesPoint/ForbesPoint/ForbesPointFactory.ts#validate` | Props → validation or error | Runtime PropsFormat | Repository calls validation for raw reads; its `findById` separately calls Factory.create | No DB/provider effect | Observation | ECBS-A4: distinguish mapping, validation and Domain construction. |

For an actual READY plan these rows must additionally link to the main 16-column table's Step, carry a real RQ/spec source, and use REUSE/MODIFY/NEW with exact file-manifest actions. The observational table alone is not a complete feature plan.

## 2. Write contracts are layer-specific

In this snapshot `IForbesPointRepository` expands `ICreate<ForbesPoint>` and `IUpdate<ForbesPoint>`; generic declarations return `Promise<T>`. `ForbesPointMySQL.create` lines 154–160 and `update` lines 162–169 await Table writes and return the input Domain. Table insert/update return void. `domainToTableParams` in the Mapper lines 9–36 returns persistence fields, including `currencyId`.

Incorrect review recommendation: “All writes must return void and all mappers must return Props; change both methods.” That rewrites real contracts without a scoped justification.

Correct **schematic type-explicit representation of the existing create behavior**:

```typescript
public create = async (forbesPoint: ForbesPoint): Promise<ForbesPoint> => {
  await new ForbesPointsTable(this.database).insert(
    ForbesPointMySQLMapper.domainToTableParams(forbesPoint)
  );
  return forbesPoint;
};
```

This demonstrates only the declared return and mapping direction. It does not prove commit, refreshed DB state or timestamp equivalence. Inspect the caller's transaction and the Table's assigned values before claiming those properties.

## 3. Internal Delegator contract versus Domain port

`functions/src/repositoryv2/debitCard/debitCard/delegate/IDebitCardV2MySQLDelegator.ts` takes `DebitCardV2RepositoryFields` and returns raw/Domain results. It lives entirely at the adapter strategy boundary. Its Table type is not by itself an IRP-02 Domain-port violation. Trace its consumers before judging inward dependency leakage.

`DebitCardV2MySQLDelegatorFactory.createByIssuer` selects Cherry/Sakura implementations. Their provider reads and conditional Unknown representations are effects and failure semantics to review; neither implementation is a pure mapper or Coordinator. The [Forbes profile](profile-forbes.md) names both branches and exact evidence. For the separate transfer Delegator family, trace provider mutation and compensation too; matching interfaces do not imply matching effects.

## 4. Strictness includes exact rule applicability

`functions/src/repositoryv2/forbesPoint/ForbesPointMySQL.ts#findRawAllByUserId:40–50` applies a userId filter. `Review - Rule.md:379–382` recognizes existing filtered `AllBy` names and specifies `Many` for new methods. In an ordinary snapshot review, this existing name is a legacy naming observation, not by itself a scored violation of that incremental clause. Still assess its actual filter, cardinality and raw contract. Do not infer that every legacy behavior is exempt.

For a task expressly renaming this operation to `findRawManyByUserId`, or a diff introducing such a filtered query under the convention, enforce the requested/new naming contract. A partial rename is an actionable mismatch: check the port, Service/IService, UseCase, callers and test doubles together, preserving behavior. Discover exact paths before proposing a correction. Do not rename unrelated methods or treat ordinary edits as a migration instruction.

An applicable convention-only finding belongs to TST-03 (two points once), while a distinct demonstrated contract defect can belong to IRP-01. Do not deduct both for the same root cause. If other checks remain unknown, no final whole-scope number follows from an isolated finding. Use the full fixed ledger and the bundled scoring policy only in the review skill; planning uses the rule/contract evidence without calculating a score.
