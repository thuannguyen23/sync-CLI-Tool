---
name: ecb-new-api
description: >-
  ECB Backend Clean Architecture API design and implementation workflow. Use when
  adding an endpoint, refactoring a module, or modifying DomainObject, ValueObject,
  UseCase, Service, Repository, API, or Controller code in europe_chartered_bank_backend.
---

# ECB New API & Refactor Workflow

Adapt ceremony to risk: small local tweaks need only a concise inline design; high-risk work (money, auth, concurrency, webhooks, schema changes) requires explicit preview before editing and a disk checkpoint in `.agents/work/<TASK-ID>.md`.

## Step 1: Intake & Spec Check
- Extract goal, acceptance criteria, non-goals, auth/permissions, and money/DB/provider effects from the user-designated spec.
- Missing material spec requirements block implementation (ask or mark `INCONCLUSIVE`); never invent schemas or approvals.

## Step 2: Discover Bounded-Context Siblings
- Trace `functions/src/api.ts` / `index.ts`, `.puml` diagrams if present, and the target module.
- Inspect 2–3 nearest sibling implementations, callers, consumers, and tests before proposing structure.
- Load **only** the reference cards matching the layers you touch:
  - [domain-and-valueobject.md](./references/domain-and-valueobject.md): 4-file entity, Collection, immutability, Factory, Composite-ID ValueObject, Policy
  - [usecase-and-coordinator.md](./references/usecase-and-coordinator.md): 2-phase `{verb}`/`execute{Verb}`, A→Z alignment, 5-line JSDoc blocks, Pure Coordinator
  - [service-and-repository.md](./references/service-and-repository.md): Service CRUD/guards (`guaranteeNo*Operation`), 2-line `await`/`return`, Prisma Mapper, `src/api/` external repos
  - [controller-and-http.md](./references/controller-and-http.md): Command `$transaction` vs Query no-TX blueprint, `createResponse`, masking, `.http` REST files
  - [coding-imports-and-tests.md](./references/coding-imports-and-tests.md): 11-group import order, `NO else`/`Partial<T>`/`as never`, Object-First naming, unit + Supertest integration templates
  - [golden-patterns.md](./references/golden-patterns.md): Verified sibling symbol lookup table

## Step 3: Minimal Design & Preview
- List exact files to create/modify, input/output/error contracts, transaction owner, and tests.
- State unchanged layers explicitly—never invent empty layers or base classes just to match a diagram.
- Preview material changes before editing unless already approved; record active progress in `.agents/work/<TASK-ID>.md`.

## Step 4: Implement & Verify
- Write/update targeted tests (happy path, invalid state, boundary, auth, error/rollback where relevant); observe RED before minimal fix when adding behavior.
- Add/update `.http` files in `functions/rest/{domain}/...` for new/modified endpoints.
- Run from `functions/`: `yarn lint`, `yarn build`, and targeted `yarn test <test-file>` (check `jest.config.js` first so no live provider/DB side effects run).
- Finish with one `ecb-review` pass over the complete diff.
