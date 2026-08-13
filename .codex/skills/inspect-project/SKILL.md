---
name: inspect-project
description: Inspect an existing repository and summarize its architecture, conventions, entry points, and relevant files. Use before planning or implementing work when project context is incomplete.
---

# Inspect Project

Build an evidence-based map of the codebase before proposing or making changes.

## Workflow

1. Read repository instructions first, including `AGENTS.md` and `CLAUDE.md`.
2. Inspect the top-level files, package scripts, source tree, configuration, and the files related to the task.
3. Use fast targeted searches to trace routes, components, types, and tests.
4. Report only facts relevant to the requested work.

## Output

Summarize:

- Current architecture and framework conventions.
- Relevant files and their responsibilities.
- Existing patterns to preserve.
- Available validation commands.
- Gaps, risks, or decisions that need user input.

Distinguish confirmed facts from assumptions. Do not modify files unless the task also requests an implementation.
