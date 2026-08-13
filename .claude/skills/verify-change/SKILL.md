---
name: verify-change
description: Verify a code or configuration change with focused, evidence-based checks. Use after implementing or reviewing changes to select and run relevant tests, type checks, linting, formatting, builds, or manual verification.
---

# Verify Change

Validate the requested work proportionately and report the evidence.

## Workflow

1. Read package scripts and any relevant project instructions.
2. Identify the narrowest checks that cover the changed code.
3. Run required checks and then broader checks when the change affects shared configuration, routes, or builds.
4. If a check fails, distinguish a change-related failure from a pre-existing or environmental issue.

## Report

State:

- Commands run and whether each passed.
- Any relevant manual verification.
- Known checks not run and why.
- Remaining failures, with concise actionable context.

Do not claim verification that was not performed.
