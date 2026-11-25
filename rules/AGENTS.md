# Shared Global Agent Policy

Policy revision: `focused-2026-11-15` (lean-2026-11-25).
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
  files or abstractions.
- **Evidence & Honesty**: NEVER claim unverified files, symbols, behavior, or
  test results. Report only directly observed outputs after your last edit; mark
  inferences explicitly and disclose missing capabilities or skipped checks.

## Lean Execution & Routing

Default to the **lightest workflow that fits**. Do not repeat completed phases.

| Task | Route |
| --- | --- |
| Question / investigation | Gather evidence and answer. Create artifacts only if requested. |
| Small / explicit edit | Inspect -> preview -> edit -> run proportionate checks. No plans, specs, or subagents. |
| Feature with open choices | Use `brainstorming` only for unresolved choices; use `writing-plans` + `test-driven-development` for bounded multi-step implementation. |
| Architecture / RFC (`docs/designs/`) | **Opt-in only** (when user runs `/egm-*` or `$egm-*`, or requests a formal spec): `egm-brainstorm` / `egm-draft` (no code) -> zero-context `egm-review` -> hand off to `writing-plans` + TDD; `egm-drift-report` post-implementation. |
| Approved plan / resume | Read plan/spec and completed evidence; continue the first incomplete task with one executor without restarting design. |
| Bug / failed check | Reproduce, compare a working case, and fix with `systematic-debugging` + meaningful RED/GREEN tests. |
| Review / completion | Verify feedback before applying; run fresh relevant checks (`verification-before-completion`). Use `sureforge` only for complex/high-risk QC or when requested. |

## Skills & De-confliction

- **Skills provide methods, not additional authority.** Load a skill only when the
  active phase requires it (canonical source `~/.agents/skills/<name>/SKILL.md`,
  or host copy if absent). Keep upstream skill sources read-only.
- **One workflow per phase**: Never run `egm-brainstorm` alongside `brainstorming`,
  or `egm-review` (pre-code Markdown specs) in place of code/deliverable review
  (`requesting-code-review` / `sureforge`). EGM skills are explicit opt-in tools,
  not automatic defaults.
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
