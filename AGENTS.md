<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project harness

- Read this file and `CLAUDE.md` before making changes.
- Treat `.codex/skills/` as the repository-local skill library. Read a skill's `SKILL.md` when its description matches the task.
- Inspect the relevant files before editing. Keep changes focused and preserve existing work.
- Run the narrowest useful validation first, then run the project checks affected by the change.
- Never add product features, credentials, or infrastructure unless the user requests them.
