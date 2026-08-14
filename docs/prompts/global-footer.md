# Add a Shared Site Footer

## Goal

Give MyPDF every public page a single, consistent footer that provides a restrained product attribution and completes the shared site shell without changing PDF tool workflows.

## Context

- This is a Next.js 16.3 App Router application using TypeScript, Tailwind CSS, shadcn/ui, and the `@/*` import alias.
- `src/app/layout.tsx` is the global Server Component shell. It renders the shared `Navbar` followed by `children`.
- `src/components/layout/navbar.tsx` is the existing layout-component convention.
- `src/app/page.tsx` currently renders a footer locally after its `<main>`, using `siteConfig.name` and the text `— a portfolio project.` Tool pages do not receive that footer.
- The current public routes are `/`, `/merge-pdf`, `/split-pdf`, `/convert-to-pdf`, and `/convert-from-pdf`.
- `src/config/site.ts` provides `siteConfig.name`, which is the source of truth for the public brand.
- Read `AGENTS.md`, `CLAUDE.md`, and the relevant Next.js 16 documentation under `node_modules/next/dist/docs/` before changing implementation code.

## Requirements

- Create a reusable, presentational footer component under `src/components/layout/`, for example `src/components/layout/footer.tsx`.
- Render the footer once from `src/app/layout.tsx`, after `children`, so it appears below the content on every current and future public route.
- Remove the page-local footer from `src/app/page.tsx` to prevent duplication on the homepage.
- Use semantic `<footer>` markup and source the product name from `siteConfig.name`.
- Preserve the existing attribution text, `MyPDF — a portfolio project.`, unless the current `siteConfig.name` results in the same wording automatically.
- Match the existing visual system: a subtle top border, centered content capped at the same `max-w-5xl` width as the navbar/home page, responsive horizontal padding, muted small text, and compact vertical spacing.
- Keep the footer non-sticky and non-interactive. Do not add links, social icons, legal/policy links, newsletter controls, theme toggles, copyright dates, or placeholder sections unless the repository already provides authoritative content for them.
- Preserve each route’s existing `<main>` element; render the shared footer as a sibling after page content, never nested inside a page’s main landmark.
- Keep `src/app/layout.tsx` and the footer as Server Components. Do not introduce client-side state, effects, or dependencies.

## Implementation guidance

- Follow the layout-component naming, imports, Tailwind token usage, and `siteConfig` import pattern already used by `src/components/layout/navbar.tsx`.
- Keep the change limited to the shared footer integration. Do not alter metadata, the navbar, page copy, tool UIs, API routes, or PDF processing.
- Verify normal document flow at short and tall page lengths: the footer should follow content naturally rather than overlap it or use fixed positioning.

## Non-goals

- A full marketing, navigation, or legal footer.
- New routes for privacy, terms, contact, social profiles, or support.
- Sticky positioning, animations, a dark-mode toggle, analytics, or new dependencies.
- Changes to SEO metadata, page content, PDF workflows, or API behavior.

## Acceptance criteria

- [ ] A single semantic footer appears after the content on `/`, `/merge-pdf`, `/split-pdf`, `/convert-to-pdf`, and `/convert-from-pdf`.
- [ ] The homepage no longer renders a duplicate page-local footer.
- [ ] The footer displays the current `siteConfig.name` and the portfolio-project attribution.
- [ ] The footer uses the existing neutral styling, stays readable at mobile widths, and causes no horizontal overflow.
- [ ] The root layout remains a Server Component and each page retains exactly its existing main-content landmark.
- [ ] No new links, controls, routes, packages, or PDF-workflow changes are introduced.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Manually open all five public routes at desktop and narrow mobile widths; confirm the footer is visible exactly once, follows page content, and does not overlap or horizontally scroll.
