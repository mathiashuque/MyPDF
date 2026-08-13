# MyPDF agent guidance

Read `AGENTS.md` first. Its Next.js version guidance and project rules apply here too.

## Working conventions

- Use `.claude/skills/` as the repository-local skill library. Read a matching skill's `SKILL.md` before using it.
- Inspect relevant code and existing conventions before editing.
- Keep changes scoped to the request; do not introduce product features, credentials, or infrastructure without explicit direction.
- Validate changed work with the narrowest relevant command, then run broader checks when appropriate.
- Report what changed and which validation commands passed.
