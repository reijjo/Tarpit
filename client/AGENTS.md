# Frontend instructions

## Commands

- Start the frontend: `bun run dev`
- Run unit tests: `bun run test`
- Run e2e tests: `bun run test:e2e`

## Working style

- After making changes, run the relevant unit tests and checks.
- Run end-to-end tests when a change affects a flow they cover. Run the affected spec files; run the full suite when the change could affect multiple covered flows. Skip end-to-end tests when none cover the changed behavior.
- Only modify files and tests relevant to the current task.
- Check existing utilities (especially `src/lib/utils/parsers.ts` and `src/lib/utils/bet-options.ts`) before writing a new helper; reuse or widen the existing function instead of creating an identical helper under another name.
- If a test fails, determine whether your changes caused it. Fix failures caused by your changes before finishing; report unrelated pre-existing failures without masking them. Ask for help if the investigation becomes too complicated.

## Architecture

- `src/app/` — routes and layouts
- `src/components/` — UI grouped by feature or purpose, such as `auth/`, `home/`, `layout/`, and `ui/`
- `src/lib/actions/` — server actions; `services/` — backend API calls
- `src/lib/forms/` — form state; `validations/` — schemas; `types/` — shared types
- `src/lib/utils/` — shared helpers, including API, session, parsing, and analytics
- `e2e/` — Playwright end-to-end tests, grouped by feature (for example, `auth/`)
- Component-specific styles use CSS Modules; shared styles are in `src/styles/` and `src/app/`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
