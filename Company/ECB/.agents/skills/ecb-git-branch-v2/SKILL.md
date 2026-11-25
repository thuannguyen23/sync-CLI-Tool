---
name: ecb-git-branch-v2
description: Rebuild a long-lived derived git branch into a clean v2 branch using an original branch as the source of truth. Use when a review branch has diverged for a long time, carries stale commits from its parent branch, or causes large conflicts, and Codex should create a new branch that keeps original-branch code for overlapping edits while preserving derived-only additions and non-conflicting hunks.
---

# Git Branch V2

Create a clean `v2` branch from two inputs:
- `original_branch`: the branch whose current code is the source of truth
- `derived_branch`: the branch that contains the feature work to salvage

Use this skill to extract the real branch-specific work from `derived_branch` and replay it onto the tip of `original_branch`, producing a new branch such as `derived-branch-v2`.

## Required Inputs

- `original_branch`: base branch to trust when both branches changed the same file or same lines
- `derived_branch`: branch whose useful changes should be extracted

## Optional Inputs

- `output_branch`: defaults to `<derived_branch>-v2`
- `force_output_branch`: set only when it is acceptable to reset an existing output branch
- `dry_run`: use when the user wants a plan or preview before creating the new branch

## Resolution Rules

Apply these rules exactly:

1. Start the new branch from `original_branch`.
2. Compare `derived_branch` against `merge-base(original_branch, derived_branch)`.
3. Keep `derived_branch` additions and non-conflicting hunks that are unique to `derived_branch`.
4. When both branches touched the same path and the same hunk conflicts, trust `original_branch`.
5. When `derived_branch` added a new file and `original_branch` does not have that path, copy the file from `derived_branch`.
6. When `derived_branch` deleted a file:
   keep the deletion only if `original_branch` did not also change that path since the merge base.
7. Treat renames as delete-old plus add-new using the same rules.

## Workflow

1. Verify the repo is a git worktree and the needed branch names resolve.
2. If `original_branch` or `derived_branch` is missing, ask the user for them.
3. Default `output_branch` to `<derived_branch>-v2` if the user did not specify one.
4. Explain the plan briefly, including whether the output branch will be newly created or reset.
5. Run `python3 .agents/skills/ecb-git-branch-v2/scripts/build_branch_v2.py` with the resolved inputs.
6. Review the script summary:
   added files, merged files, kept-original files, deleted files, skipped paths.
7. If the script created the branch, report the branch name and any paths that were skipped or favored toward `original_branch`.

## Safety Rules

- Refuse to continue if the worktree is dirty unless the user explicitly asks to proceed.
- Refuse to overwrite an existing `output_branch` unless `force_output_branch` is explicitly requested.
- Prefer `dry_run` first when the branch topology is unclear or the change set is large.
- Do not delete or rewrite the source branches.
- Report any binary-file conflicts or skipped paths explicitly.

## Command

Use this command from the target repository root:

```bash
python3 .agents/skills/ecb-git-branch-v2/scripts/build_branch_v2.py \
  --original-branch <original_branch> \
  --derived-branch <derived_branch> \
  [--output-branch <output_branch>] \
  [--dry-run] \
  [--force-output-branch]
```

## Output Expectations

Report:
- resolved branch names
- merge base
- output branch name
- counts for `added`, `merged`, `deleted`, `kept_original`, `skipped`
- any paths that need manual review

## scripts/

- `scripts/build_branch_v2.py`: create the clean v2 branch deterministically using the rules above
