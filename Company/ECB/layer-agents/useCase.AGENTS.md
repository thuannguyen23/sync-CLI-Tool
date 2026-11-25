# UseCase & Coordinator Layer Rules (`functions/src/useCase/`)

- Orchestration ONLY: call Services/Coordinators, NEVER Repositories, Factories, Policies, or `.filter()` directly.
- Commands use 2-phase `{verb}` (queries + prepare) and `execute{Verb}` (DB writes first via `Promise.all` if independent, external APIs strictly AFTER DB writes).
- Keep `private` fields, `constructor` params, and `this.x = x` assignments in identical A→Z alphabetical order.
- Separate stages with 5-line JSDoc blocks (`Query service`, `Coordinator`, `Create service`, `Update service`) + `// [Action] EntityName`.
- `*Coordinator.ts`: cross-domain only, zero repositories/API clients, operates on fetched `DomainObject`s (or scoped `RawDataType`).
