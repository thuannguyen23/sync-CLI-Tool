---
name: ecb-review
description: >-
  ECB Backend evidence-based PR, diff, and layer review workflow. Use when
  reviewing code changes, auditing a specific Clean Architecture layer, or
  checking PR readiness in europe_chartered_bank_backend without editing code.
---

# ECB Evidence-Based Review

Review-only stays strictly read-only. Never report arbitrary numeric scores (no 95/100 penalties).

## Step 1: Scope & Provenance
- Identify exact base/branch/working-tree diff (`git diff`, staged, unstaged, untracked) and the task's designated spec. If no spec is available, mark spec compliance `INCONCLUSIVE`.
- Read every changed file plus transitive callers, transaction boundaries, and tests.

## Step 2: Audit Against Critical Gates & Layer Rules
- Load [critical-checks.md](./references/critical-checks.md) and only the affected layer cards in `../ecb-new-api/references/`.
- Screen every change for: authN/authZ, decimal/currency precision, DB transaction vs remote API lifetime, N+1 queries, webhook/provider idempotency, secret leaks, and backwards compatibility.
- Separate **introduced defects**, **newly exposed pre-existing issues**, and **unrelated legacy debt**.

## Step 3: Report Verdict
For each finding include: **Severity** (`BLOCK` | `WARN` | `INCONCLUSIVE`), **Gate/Rule ID or `CODE_DEFECT`**, **exact file/symbol**, **failing condition & impact**, and **smallest fix**.

- `FAIL`: any `BLOCK` finding or failed required check.
- `INCONCLUSIVE`: no proven blocker, but missing spec, unreviewed files, or unrun required checks.
- `READY_FOR_HUMAN`: full scope reviewed, required local checks pass, zero blockers.
- `READY_FOR_PR`: `READY_FOR_HUMAN` plus explicitly recorded human sign-offs (not merge authority).
