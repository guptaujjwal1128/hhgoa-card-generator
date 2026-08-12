<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

- Define shared types, text, constants, theme tokens, validation, and template coordinates in their respective files under `src/utils`.
- Refer to `README.md` for the current feature scope, architecture, setup, and deployment requirements.
- Refer to `THEME.md` and `src/utils/theme.ts` for visual-system guidance.
- Refer to `plan.md` for detailed implementation decisions.

<!-- END:nextjs-agent-rules -->
