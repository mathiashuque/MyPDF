# Build a Basic Application Navbar

## Goal

Add a small, polished, responsive navbar to make the PDF-tools application easy to navigate between the homepage and the currently implemented tool pages.

## Context

- The project is a Next.js 16 App Router application using TypeScript, Tailwind CSS, shadcn/ui, Lucide React, and the `@/*` import alias.
- The root app shell is `src/app/layout.tsx`; it currently renders only `children` inside `<body>`.
- `src/config/site.ts` defines `siteConfig.name` as `PDF Tools`.
- Current public routes are `/`, `/merge-pdf`, `/split-pdf`, `/convert-to-pdf`, and `/convert-from-pdf`.
- The project is a portfolio app with no authentication, user profile, pricing, payment, or dashboard routes. Do not add placeholders for them.
- Read `AGENTS.md`, `CLAUDE.md`, and the relevant Next.js 16 documentation under `node_modules/next/dist/docs/` before changing implementation code.

## Requirements

- Create a reusable navbar component under `src/components/layout/`, for example `src/components/layout/navbar.tsx`.
- Render it globally from `src/app/layout.tsx`, above page content, so every public page has the same navigation.
- Include a text-based brand link using `siteConfig.name` that navigates to `/`.
- Include these primary links, using their exact route targets:
  - `Merge PDF` → `/merge-pdf`
  - `Split PDF` → `/split-pdf`
  - `Convert to PDF` → `/convert-to-pdf`
  - `Convert from PDF` → `/convert-from-pdf`
- Use Next.js `Link` for internal navigation. Do not add a `/tools` link until that route exists.
- On desktop, show the brand and all primary links in one compact horizontal bar.
- On narrow viewports, provide a keyboard-accessible menu toggle that reveals/collapses the same links. It must have an accessible name, use `aria-expanded` and `aria-controls`, close after a mobile navigation link is selected, and remain usable without pointer interactions.
- Visually indicate the current page link. Determine active state from the pathname in a focused Client Component; the overall root layout should remain a Server Component.
- Use semantic `<header>` and `<nav>` landmarks, an accessible label for the navigation, visible focus styles, and a clear focus order. Avoid `onClick` navigation handlers.
- Keep the navbar responsive, non-sticky, and visually consistent with the existing neutral Tailwind/shadcn tokens in `src/app/globals.css`. It should have a restrained bottom border, a centered max-width content area, and no new global styling unless truly necessary.
- Ensure main content remains semantically identifiable after the navbar is added. Preserve existing pages’ `main` elements and do not wrap them in another `<main>`.

## Implementation guidance

- Define the navigation entries as a small typed array in the navbar component or a focused config module; do not duplicate the link list for desktop and mobile views.
- Keep pathname and disclosure state in the smallest possible Client Component. It is acceptable for the navbar itself to use `"use client"`; do not turn `src/app/layout.tsx` into a Client Component.
- Use Lucide’s `Menu` and `X` icons only if helpful. Do not install a menu, sheet, dropdown, animation, or state-management dependency for this feature.
- Use `usePathname` only in the Client Component that needs active-link state. Match exact paths so `/merge-pdf` does not accidentally mark another route as active.
- Use existing `cn` utility from `src/lib/utils.ts` for conditional Tailwind classes.
- Ensure the mobile menu’s initial state is closed, and verify it does not hide navigation from keyboard or screen-reader users when open.
- Keep the implementation limited to navigation. Do not add a footer, theme toggle, breadcrumbs, search, tool grid, auth controls, marketing CTA, or API changes.

## Non-goals

- Authentication, account/profile menus, pricing, subscription controls, or login/signup links.
- A `/tools` directory, navigation dropdown hierarchy, global search, tool filtering, or dynamic navigation generated from future tools.
- Sticky behavior, scroll effects, animations, dark-mode switching, or a new design system.
- Changing tool-page workflows, API routes, PDF processing, metadata, or the homepage’s product content.

## Acceptance criteria

- [ ] Every public page displays the same navbar above its content.
- [ ] The `PDF Tools` brand link navigates to `/`.
- [ ] Desktop navigation contains working links for Merge PDF, Split PDF, Convert to PDF, and Convert from PDF.
- [ ] The current route has a clearly distinguishable active navigation state.
- [ ] At mobile widths, a labelled toggle reveals and hides the primary links; it updates `aria-expanded`, has a valid `aria-controls` relationship, is keyboard-operable, and closes after choosing a link.
- [ ] The navbar has semantic landmarks, visible focus indicators, and no duplicated or inaccessible navigation controls.
- [ ] The root layout remains a Server Component, while only the interactive navbar logic is client-side.
- [ ] Existing routes continue to render and their PDF workflows remain unaffected.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build`.
- Manually verify all five public routes at desktop and mobile widths.
- Test keyboard navigation: tab through the brand, desktop links or mobile toggle, open the mobile menu with Enter/Space, navigate its links, and confirm the active state follows the selected route.
