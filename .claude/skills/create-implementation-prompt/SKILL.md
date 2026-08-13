---
name: create-implementation-prompt
description: Create concise, implementation-ready prompts or Markdown briefs for engineering tasks. Use when a user asks to turn an idea, bug, feature request, or design into a clear prompt for another coding agent.
---

# Create Implementation Prompt

Turn the request and repository context into a self-contained brief another agent can execute without prior conversation.

## Workflow

1. Inspect relevant repository files, conventions, and existing plans.
2. Preserve stated requirements. Mark assumptions explicitly; do not invent product decisions.
3. Save the brief as a kebab-case Markdown file in `docs/prompts/`. Create the directory when it does not exist. Use a descriptive name such as `merge-pdf.md`.
4. Produce the brief with the sections below. Omit a section only when it does not apply.

## Brief template

```markdown
# <Concise task title>

## Goal

<Outcome and user value.>

## Context

<Relevant existing behavior, files, and constraints.>

## Requirements

- <Observable requirement>

## Implementation guidance

- <Relevant architecture or integration direction>

## Non-goals

- <Explicitly excluded work>

## Acceptance criteria

- [ ] <Verifiable result>

## Validation

- <Commands or manual checks to run>
```

Keep requirements concrete, acceptance criteria testable, and non-goals explicit. Include file paths only when supported by repository evidence. Report the saved file path in the final response.
