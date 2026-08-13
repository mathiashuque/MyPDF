---
name: run-project-ci
description: Run this repository's local CI commands without diagnosing or changing code. Use when a fast, low-reasoning execution pass is needed to report whether the GitHub Actions checks pass.
---

# Run Project CI

Execute CI only. Do not inspect failures, propose fixes, edit files, alter dependencies, or retry individual commands.

## Commands

Run these commands in order and stop at the first failure:

```bash
npm ci --no-audit
npm run format:check
npm run lint
npm run typecheck
npm run build
```

## Report

Return only the overall pass/fail result, each command that ran, and the raw failure output when a command fails. If the run fails, direct the caller to `$fix-project-ci` for diagnosis and repair.
