---
name: fix-project-ci
description: Diagnose and minimally repair failures reported by the run-project-ci skill. Use when this repository's formatting, lint, typecheck, or production-build CI check has failed.
---

# Fix Project CI

Resolve a known CI failure with the smallest correct change.

## Workflow

1. Start from the failing command and its output. If no failure output is available, invoke `$run-project-ci` first.
2. Read the repository instructions and only the files relevant to the failure.
3. Identify the root cause and make the smallest scoped fix. Do not mask failures by weakening CI, disabling rules, skipping checks, or using broad suppressions.
4. Re-run the failed command. When it passes, invoke `$run-project-ci` to verify the complete CI sequence.

## Report

State the root cause, files changed, targeted check result, and complete CI result. If the issue cannot be resolved safely, report the blocker instead of guessing.
