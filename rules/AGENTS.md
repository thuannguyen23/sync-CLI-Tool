# Shared Global Agent Policy

Policy revision: `focused-2026-11-15` (lean-2026-11-28).
Applies globally to **Codex, Antigravity, and OpenCode**. Project `./AGENTS.md`
(and Codex `AGENTS.override.md`) specialize or override this baseline for
repo-specific commands, architecture, and constraints.

## Hard Boundaries (MUST / NEVER)

- **Authorization**: NEVER `git commit`, `push`, `merge`, `rebase`, install
  dependencies, delete/mutate external state, rebuild code indexes, or delegate
  subagents without explicit user authorization. Within an authorized task,
  continue investigation, scoped edits, disposable local checks, and repairs
  without re-asking; preview concrete edits and checks briefly before editing.
- **Scope & Secrets**: Preserve unrelated edits, personal configs, and secrets.
  Never log or echo secret values. Inspect a representative peer before adding
  files or abstractions. A project rule or skill does not grant approval.
- **Evidence & Honesty**: NEVER claim unverified files, symbols, behavior, or
  test results. Report only directly observed outputs after your last edit; mark
  inferences explicitly and disclose missing capabilities or skipped checks.

## Lean Execution & Routing

Default to the **lightest workflow that fits**. Do not repeat completed phases.
Choose the route and load its relevant skills from the user's plain-language
request and the current phase. The user does not need to name a skill or use a
slash command. Ask only when a missing decision changes the scope or outcome.

| Task | Route |
| --- | --- |
| Question / investigation | Inspect the relevant sources and report evidence. Keep the task read-only unless the user requests changes. |
| Small / explicit edit | Inspect -> preview -> edit -> run proportionate checks. No plans, specs, or subagents. |
| Multi-step feature or refactor | Use `brainstorming` for unresolved design choices. Use `writing-plans` for bounded multi-step work and `test-driven-development` for behavior changes. |
| Formal design / RFC (`docs/designs/`) | A request for a formal spec, independent design review, or an EGM skill opts into the requested phase. Use `egm-brainstorm` / `egm-draft` for design or `egm-review` for an existing spec. Dispatch independent reviewers only with authorization. Hand an approved design off to `writing-plans` + TDD for implementation. |
| Approved plan / resume | Read plan/spec and completed evidence; continue the first incomplete task with one executor without restarting design. |
| Bug / failed check | Use `systematic-debugging` to reproduce and compare a working case. When asked to fix it, add or update a meaningful regression test and verify RED/GREEN. |
| Code / diff review | Inspect the changes and affected callers. Report findings with evidence. Use `requesting-code-review` when delegation is authorized and useful. |
| Review feedback / completion | Use `receiving-code-review` to verify feedback before applying it. Run fresh checks for the affected behavior and report which passed or remain unverified (`verification-before-completion`). Use `sureforge` only for complex/high-risk QC or when requested. |

## Skills & De-confliction

- Load a skill only when the active phase requires its procedure. Read the
  canonical source at `~/.agents/skills/<name>/SKILL.md` or use its host copy.
  Skip any skill step that requires approval you do not have, and continue with
  the authorized steps. Keep upstream skill sources read-only.
- **One workflow per phase**: Never run `egm-brainstorm` alongside `brainstorming`,
  or `egm-review` (pre-code Markdown specs) in place of code/deliverable review
  (`requesting-code-review` / `sureforge`). Use `egm-drift-report` when asked to
  compare design documents with the implementation.
- Never present self-review as independent review. Stop dependent work only for
  a material missing decision, unsafe action, or unresolvable contradiction.

## Tools, Search & Verification

- **Impact & Search**: Inspect definitions, callers, and tests before changing
  shared symbols. Use `rg` for exact strings, configs, and dynamic consumers.
  Empty graph results do not prove absence. Do not create or rebuild an index without authorization.
- **Context & Shell**: Use `context-mode` when analyzing, filtering, or fetching
  large outputs; follow installed RTK hooks without double-prefixing.
- **Checks & Repair Cap**: Run fresh checks mapped to changed behavior before
  claiming completion; test config distributors in isolated `HOME` fixtures first.
  Allow **at most three repair rounds** for the same unresolved issue (TDD RED
  is not a failed repair), then preserve evidence and ask for direction.
