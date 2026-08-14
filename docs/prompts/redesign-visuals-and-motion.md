# Redesign MyPDF with a Rich Visual System and Motion

## Goal

Redesign the entire MyPDF frontend so it feels distinctive, polished, lively, and memorable instead of predominantly white and visually flat. Establish a cohesive art direction with stronger color, depth, hierarchy, illustration, and purposeful Motion animations across the shared shell, landing page, and every PDF tool—while preserving clarity and making the product feel trustworthy and easy to use.

This is intentionally a creative brief, not a pixel specification. Own the visual direction and make confident design decisions within the product, accessibility, and performance constraints below.

## Context

- This is a Next.js 16.3 App Router application using React 19, TypeScript, Tailwind CSS 4, shadcn/ui primitives, Lucide React, and the `@/*` import alias.
- Motion is already installed as `motion` and imported from `motion/react`; do not install another animation library.
- Public pages are localized under `src/app/[lang]/` for English and Spanish: the homepage, Merge PDF, Split PDF, Convert to PDF, and Convert from PDF.
- `src/app/[lang]/layout.tsx` renders the shared navbar, page content, and footer. Preserve this i18n architecture and all localized copy.
- `src/app/globals.css` contains mostly neutral white/gray shadcn tokens plus one blue `--brand` color. Dark tokens exist, but there is no requested theme switcher.
- The homepage already has a small Motion foundation in `src/components/home/`: staggered hero entrances, scroll reveals, hover lift on tool cards, and a floating document illustration. `MotionProvider`, `Reveal`, and shared variants currently apply only to the homepage.
- The tool workspaces under `src/components/pdf/` are functional but visually restrained: white/neutral drop zones, bordered file rows, basic form controls, and spinner-only processing feedback.
- Shared controls use `src/components/ui/button.tsx`. The navbar and footer are under `src/components/layout/`.
- Read `AGENTS.md`, `CLAUDE.md`, and the relevant installed Next.js 16 documentation under `node_modules/next/dist/docs/` before changing implementation code.

## Creative direction

- Develop a recognizable MyPDF visual identity inspired by documents, paper, transformation, layering, flow, and precision. The result should feel modern and energetic without becoming playful to the point of undermining trust.
- Move beyond an almost-all-white canvas. Introduce a deliberate palette with a strong brand color, supporting accent colors, tinted surfaces, atmospheric backgrounds, and clear foreground contrast. White may remain part of the system, but it must no longer be the entire visual experience.
- Use depth thoughtfully: layered surfaces, subtle gradients, soft shadows, borders, glows, texture/pattern, or translucent treatments are all available options. Choose a coherent subset rather than applying every effect everywhere.
- Create visual rhythm between sections and routes. Each tool may have its own accent or motif, but all pages must clearly belong to one design system.
- Keep enough restraint for a productivity utility. Content hierarchy, upload controls, file details, errors, and primary actions must remain immediately understandable.
- Avoid generic “AI startup” styling, excessive glassmorphism, random gradients, neon overload, enormous empty hero sections, or decoration that competes with the task.

## Requirements

### Design system and shared shell

- Rework the color and surface tokens in `src/app/globals.css` into a cohesive MyPDF palette. Define reusable semantic tokens for brand/accent surfaces, elevated cards, subtle page backgrounds, borders, rings, success/progress/error states, and decorative effects where needed.
- Establish consistent rules for typography hierarchy, spacing, radii, borders, shadows, icon treatment, and focus states. Prefer reusable classes/tokens/components over one-off values scattered through pages.
- Redesign the navbar and footer so they feel integrated with the new art direction on desktop and mobile. Preserve all routes, active states, ES/EN switching, keyboard behavior, and semantic landmarks.
- Give every route a visually intentional page background. Consider subtle ambient gradients, document-inspired patterns, blurred color fields, or other lightweight decorative layers; ensure they do not obscure text or intercept pointer events.
- Improve the shared `Button` styles and other repeated interactive treatments so primary, secondary, destructive, ghost, and disabled states are distinct and consistent.
- Preserve light-mode usability. Do not add a theme toggle or make dark mode a requirement; if existing dark tokens are retained, keep them internally coherent rather than leaving obviously broken values.

### Homepage

- Redesign the homepage as the strongest expression of the new visual language while retaining its current information architecture and localized content.
- Make the hero more visually compelling through composition, typography, color, layered depth, and a refined document/transformation visual. The visual may be substantially reimagined in code, provided it remains responsive and decorative/accessibly hidden.
- Give the tools showcase, value proposition, how-it-works section, and final CTA distinct visual identities within the same system instead of presenting a sequence of nearly identical white bordered cards.
- Use composition and section transitions to create momentum down the page. Maintain clear H1/H2 hierarchy and working localized links.

### PDF tool pages and workspaces

- Redesign the page shell for all four PDF tools so each page feels like a complete product experience, not a plain heading followed by a form. Improve hierarchy between title, explanatory/privacy copy, workspace, state feedback, and primary action.
- Transform file drop zones into inviting, high-quality interaction surfaces with clear idle, hover, focus, drag-active, accepted, rejected, disabled, and processing states.
- Restyle file rows, ordering controls, range editors, format selectors, alerts, progress/status areas, and download actions with stronger grouping, depth, and scanability.
- Use tool-specific accent cues or document motifs where useful, while maintaining shared component structure and accessible contrast.
- Do not hide, shorten, or visually de-emphasize privacy, processing, limitation, validation, or error information that users need to make informed decisions.
- Preserve every current workflow, output format, validation rule, API request, download behavior, localized string, and keyboard interaction.

### Motion system

- Expand the existing Motion usage into a coherent application-wide motion language using `motion/react`. Motion should be present throughout the experience, but every animation must communicate hierarchy, state, causality, or affordance.
- Create or refactor shared motion primitives/variants for entrances, staggered groups, hover/tap feedback, disclosure, list insertion/removal, layout changes, status transitions, and decorative ambient motion. Avoid duplicating arbitrary durations and easings across components.
- Apply motion meaningfully to:
  - Navbar/mobile-menu opening and closing, active navigation/language states, and shared-shell entrances where appropriate.
  - Homepage hero sequencing, illustration layers, section reveals, card interactions, icon/details, and the final CTA.
  - Tool-page heading/workspace entrances and transitions between idle, file-selected, configured, processing, success, and error states.
  - Drag-and-drop feedback, file row insertion/removal/reordering, split-range rows, format selection, validation messages, and loading/progress indicators.
  - Buttons and interactive cards through restrained hover, press, focus-adjacent, or shared-layout feedback.
- Use `AnimatePresence` and layout animations where they materially clarify changing UI. Preserve stable focus and avoid animations that cause layout jumps or make controls difficult to activate.
- Decorative ambient animations may loop, but keep them slow, subtle, sparse, and inexpensive. Functional animations should be concise and responsive.
- Respect `prefers-reduced-motion` globally through `MotionConfig reducedMotion="user"` and explicit `useReducedMotion` handling where needed. Reduced-motion mode must remove large transforms, parallax, looping movement, and ornamental motion without hiding content or state changes.
- Keep all important content visible and usable without JavaScript. Generalize or preserve the current no-JS reveal fallback so animation initial states never leave server-rendered content invisible.
- Prefer transform and opacity animation. Avoid continuous animation of expensive paint/layout properties, large filters, or many simultaneous blurred elements. Do not add scroll-jacking, cursor followers, autoplay audio, or motion tied to raw pointer position across the entire page.

### Architecture and quality

- Keep route pages and the localized layout as Server Components unless interactivity genuinely requires a focused Client Component. Do not turn the entire app into a Client Component to enable animations.
- It is acceptable to place a global Motion configuration provider in the localized layout and add focused animated wrappers/components. Keep the client boundary as small and reusable as practical.
- Reuse existing Lucide icons and code-native CSS/HTML visuals. Do not add a new component system, icon library, animation dependency, remote image dependency, or large bitmap/video background.
- Ensure all decorative elements are `aria-hidden`, all interactive states retain visible focus treatment, and color is never the only way status is communicated.
- Maintain WCAG-friendly text and control contrast, comfortable tap targets, readable line lengths, and responsive layouts from narrow mobile screens through wide desktop screens.
- Keep the current English/Spanish routing, dictionaries, translated metadata, sitemap/robots/manifest behavior, and generated brand assets intact unless a visual asset must be recolored to match the new system.

## Implementation guidance

- Begin by auditing the complete UI and defining the visual concept and token changes before styling individual pages. Apply one system consistently rather than polishing the homepage in isolation.
- Evolve the existing `MotionProvider`, `Reveal`, and variants rather than creating unrelated animation logic in every component. Move/refactor them if broader ownership makes sense.
- Prefer a small set of signature motions—for example, paper layers aligning, cards flowing into place, or document elements transforming—reused in different contexts to reinforce the MyPDF identity.
- Consider extracting reusable presentation primitives for tool-page shells, drop zones, file rows, status panels, and animated section headers when that removes genuine duplication. Do not over-abstract one-off artwork.
- Sequence motion so the interface feels fast: primary content and actions should settle first, with secondary decorative detail following. Do not delay users from selecting files or starting an operation.
- Use visual review at multiple viewport sizes throughout implementation. The creative direction may evolve during the work as long as all routes remain cohesive and acceptance criteria are met.

## Non-goals

- Changing product copy, adding new PDF tools, altering conversion quality, changing API contracts, or modifying upload/privacy behavior.
- Replacing the current i18n architecture, adding languages, translating route slugs, or redesigning SEO strategy.
- Adding authentication, pricing, dashboards, analytics, theme switching, marketing popups, or new product flows.
- Installing a second animation library, a broad UI kit, a 3D/WebGL framework, or heavy media assets.
- Animating every DOM node merely for activity; motion must remain intentional and usable.

## Acceptance criteria

- [ ] The navbar, footer, homepage, all four tool pages, and all tool-workspace states share a distinctive, cohesive MyPDF visual system.
- [ ] The experience is no longer dominated by plain white surfaces; color, depth, and section hierarchy are used consistently without compromising readability.
- [ ] The homepage has a compelling hero and visually differentiated sections rather than a uniform stack of bordered cards.
- [ ] Drop zones, file rows, configuration controls, alerts, loading states, and primary actions are visually polished across every tool.
- [ ] Purposeful Motion animations appear throughout shared navigation, homepage sections, tool entrances, interactive feedback, dynamic lists, and processing/status transitions.
- [ ] Animations use a consistent timing/easing language, do not block interaction, and avoid visible layout jank or excessive looping.
- [ ] `prefers-reduced-motion` produces a calm, fully usable experience with no large or continuous movement, and no-JavaScript rendering leaves all essential content visible.
- [ ] Mobile and desktop layouts remain polished, with no clipping, overlap, horizontal scrolling, or inaccessible off-screen controls.
- [ ] Keyboard navigation, focus indicators, screen-reader semantics, and readable contrast are preserved or improved.
- [ ] English and Spanish routes retain equivalent visuals and functionality, including the responsive navbar language selector.
- [ ] Existing PDF operations, validation, downloads, API routes, metadata, and routing continue to work unchanged.
- [ ] No additional animation/UI/3D dependency or heavy remote visual asset is introduced.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build` with `NEXT_PUBLIC_SITE_URL` set to a safe test URL.
- Manually review `/en` and `/es` plus all four tool routes at approximately 320 px, 768 px, 1024 px, and a wide desktop viewport.
- Exercise every workspace state: empty, drag-active, valid file selected, multiple/reordered files where supported, invalid input, processing, error, and successful download.
- Test navbar navigation, the mobile menu, ES/EN switching, buttons, drop zones, file controls, and range/format inputs using only the keyboard.
- Enable operating-system reduced motion and confirm large transforms, ambient loops, and nonessential movement are removed while content and feedback remain visible.
- Disable JavaScript and confirm all headings, explanatory copy, links, cards, and primary actions remain visible and the document structure is understandable.
- Use browser performance tooling during representative animations; confirm there is no obvious long-task churn, layout thrashing, or persistent high CPU usage from ambient effects.
