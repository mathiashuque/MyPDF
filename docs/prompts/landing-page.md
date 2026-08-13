# Build a Modern Animated Landing Page

## Goal

Replace the placeholder homepage at `/` with a polished, modern, responsive landing page for PDF Tools. It should immediately communicate the product’s value, direct visitors to the working PDF tools, and feel lively through restrained Motion for React animations.

## Context

- The project is a Next.js 16 App Router application using TypeScript, Tailwind CSS, shadcn/ui, Lucide React, and the `@/*` import alias.
- `src/app/page.tsx` currently contains only a placeholder heading and paragraph.
- `src/config/site.ts` provides `siteConfig.name` (`PDF Tools`), while `src/config/tools.ts` is currently empty.
- Available public tool routes are `/merge-pdf`, `/split-pdf`, `/convert-to-pdf`, and `/convert-from-pdf`. Do not link to routes that do not exist.
- A global responsive navbar is implemented at `src/components/layout/navbar.tsx` and rendered by `src/app/layout.tsx`; preserve its responsibility rather than recreating navigation in the homepage.
- The app is a portfolio project: no login, accounts, pricing, billing, user history, upload storage, background jobs, or third-party conversion services.
- Motion’s current React package is installed as `motion` and its components are imported from `motion/react`. Motion documentation recommends `MotionConfig reducedMotion="user"` or `useReducedMotion` to honor the user’s reduced-motion preference. Use the official Motion React and accessibility docs as the implementation reference: [React quick start](https://motion.dev/docs/react), [accessibility guide](https://motion.dev/docs/react-accessibility).
- Read `AGENTS.md`, `CLAUDE.md`, and relevant Next.js 16 documentation under `node_modules/next/dist/docs/` before changing implementation code.

## Requirements

- Install the current `motion` package only if it is not already installed. Do not use deprecated `framer-motion` imports or add another animation library.
- Add page-specific metadata for the homepage in `src/app/page.tsx`, using an accurate title and description for a PDF utility portfolio.
- Maintain `src/app/page.tsx` as a Server Component for metadata and static page structure. Put Motion interactions in focused Client Components under `src/components/home/`.
- Use the existing global navbar; the homepage begins below it with one semantic `<main>` landmark.
- Design a distinct visual identity rather than copying iLovePDF or another PDF-product layout. Use the existing light neutral design tokens, generous whitespace, subtle borders/shadows, and one intentional accent color. Do not introduce a logo asset, stock photography, gradients that harm readability, or a dark-mode feature.

### Page composition

- **Hero:** A concise eyebrow or trust cue, a large outcome-focused H1, supportive body copy, and two clear CTAs:
  - Primary: `Merge PDFs` → `/merge-pdf`
  - Secondary: `Explore conversions` → `/convert-to-pdf`
- **Hero visual:** Create an abstract, CSS/Lucide-based document composition—such as layered paper cards, a merge flow, and small type/image/table motifs. It must be decorative (`aria-hidden`) and must not require image assets or pretend to show a real uploaded document.
- **Tool showcase:** Display four prominently clickable tool cards for Merge PDF, Split PDF, Convert to PDF, and Convert from PDF. Each card must have a Lucide icon, concise one-sentence description, direct route link, an accessible hover/focus state, and no fake “coming soon” items.
- **Trust/value strip:** Include three concise, accurate value statements: short-lived processing, no account required, and clear output/download workflow. Do not claim documents never leave the browser; current tools use same-origin API processing.
- **How it works:** Present three simple steps: choose a tool, upload/configure, download. Keep the sequence readable without animation.
- **Final CTA:** Reinforce the primary action with a link to `/merge-pdf`.
- Include a compact footer on the homepage only if no global footer exists. It may repeat the brand name and a brief portfolio disclaimer, but must not invent privacy/terms routes or social links.

### Motion behavior

- Add a small reusable animation wrapper or variants module for the homepage so timing/easing is consistent and no animation configuration is duplicated across sections.
- Add a single hero entrance sequence: eyebrow, H1, copy, CTAs, and hero visual fade into place with modest vertical movement and a short stagger. The final rendered content must be present and usable without JavaScript.
- Animate the decorative hero document composition with a subtle, nonessential floating/settling effect only. Do not animate large background elements continuously, use parallax, cause layout shift, or run complex infinite effects.
- Use `whileInView` for one-time, low-distance reveal animations on the tool cards, value strip, and how-it-works items. Cards may have a minimal hover/tap affordance, but regular CSS transitions remain preferable for simple color/border changes.
- Honor `prefers-reduced-motion`: configure `MotionConfig reducedMotion="user"` for homepage animation components and use `useReducedMotion` where necessary to replace transforms/continuous movement with no motion or an opacity-only transition.
- Avoid text-splitting/typewriter animation, autoplay media, scroll-linked animation, carousels, and animated counters. Motion must not delay navigation, hide content, or interfere with keyboard focus.

### Responsive and accessibility behavior

- Make the layout mobile-first: hero CTAs stack cleanly on narrow screens; the decorative visual may move below hero copy; tool cards use one column on small screens, two on medium screens, and four only when there is enough width.
- Ensure all content has sufficient contrast, semantic headings, descriptive link text, visible keyboard focus, and a logical reading order that matches the visual order.
- Do not communicate essential information through color, motion, or the decorative illustration.
- Do not apply animation wrappers in a way that turns links/buttons into invalid nested interactive elements or removes native focus styling.

## Implementation guidance

- Use `next/link` for every internal CTA and tool card. Use the existing shadcn `Button`, existing `cn` helper, and Lucide icons rather than introducing a new component system.
- Keep page copy and the four tool-card definitions typed and local to a focused homepage component/config. Do not populate `src/config/tools.ts` unless it is actually used by the implementation.
- Prefer `motion.div`, `motion.section`, and `motion.article` around semantic noninteractive elements. Preserve native `Link` and button semantics; do not wrap the full card with a separate clickable `motion.div`.
- If animated components must be client-side, isolate them so static heading/copy and page metadata do not make the entire homepage client-rendered unnecessarily.
- Use Tailwind utilities and existing CSS variables only. Keep any new CSS in component classes/utilities; avoid broad changes to `src/app/globals.css`.
- Match the current app’s maximum content width conventions where practical, and do not alter the navbar, tool workflows, Route Handlers, or API contracts.

## Non-goals

- Implementing new PDF features, a tool directory/search/filter, authentication, pricing, payments, file history, or analytics.
- A pixel-for-pixel replica of iLovePDF, Motion’s website, or another product.
- New image assets, image generation, stock photos, external fonts, embedded videos, remote scripts, or third-party tracking.
- A global footer, global theme switcher, navbar redesign, route changes, API changes, or modifications to PDF-processing code.
- Heavy or distracting animation: parallax, scroll scrubbing, carousels, continuous large-element movement, typewriters, or motion that ignores reduced-motion preferences.

## Acceptance criteria

- [ ] Visiting `/` presents a complete, visually polished landing page rather than the placeholder content.
- [ ] The existing navbar remains present above the page and all CTAs/tool cards navigate to valid current routes.
- [ ] The hero includes the specified primary and secondary CTAs, and the tool showcase contains only the four implemented tools.
- [ ] The page accurately describes short-lived processing and does not claim files are processed only in the browser.
- [ ] Motion is imported from `motion/react` and is used for a restrained hero entrance, decorative hero visual, and one-time section reveals.
- [ ] With reduced motion enabled, transform/continuous animations are disabled or replaced by minimal opacity transitions; all content remains immediately readable and usable.
- [ ] The landing page is responsive from mobile through desktop, has no horizontal overflow, and retains a logical keyboard/screen-reader experience.
- [ ] Motion code is isolated to focused Client Components; `src/app/page.tsx` remains a Server Component.
- [ ] Existing tool pages and API routes remain unchanged and functional.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build`.
- Manually inspect `/` at mobile, tablet, and desktop widths; verify the layout, CTA stacking, card grid, and no horizontal overflow.
- Test all homepage links, including keyboard navigation and visible focus states.
- Enable `prefers-reduced-motion` in browser developer tools or the operating system and verify essential content appears immediately, with transform/continuous animations suppressed.
- Use browser performance tools to confirm animations are smooth and do not cause layout shifts, and verify the homepage does not load PDF-processing libraries.
