# Add English and Spanish Internationalization

## Goal

Make MyPDF available in English and Spanish through locale-prefixed routes, with an accessible ES/EN selector that keeps visitors on the equivalent page when they change languages.

## Context

- This is a Next.js 16.3 App Router application using TypeScript, Tailwind CSS, and the `@/*` import alias.
- Current public pages are unprefixed: `/`, `/merge-pdf`, `/split-pdf`, `/convert-to-pdf`, and `/convert-from-pdf`.
- `src/app/layout.tsx` is the shared Server Component shell and renders the navbar and footer. `src/components/layout/navbar.tsx` is already a Client Component because it uses pathname and mobile-menu state.
- The app has no existing locale configuration, dictionaries, translation library, proxy, or language selector. Public UI text appears in route pages, the layout/navbar/footer, home components, and PDF-workspace client components.
- Existing server API routes under `src/app/api/` must remain API routes and must not acquire locale prefixes.
- Current SEO support is implemented with Next.js metadata, manifest, `robots.ts`, `sitemap.ts`, and generated image/icon metadata files.
- Read `AGENTS.md`, `CLAUDE.md`, and the Next.js 16 documentation at `node_modules/next/dist/docs/01-app/02-guides/internationalization.md` plus the relevant Proxy and Metadata references before changing implementation code.

## Requirements

- Support exactly two locale values: `en` and `es`. Treat English as the default locale because all existing product content is English.
- Move the five public page routes under a dynamic `src/app/[lang]/` route segment so their public URLs are:
  - `/en` and `/es`
  - `/en/merge-pdf` and `/es/merge-pdf`
  - `/en/split-pdf` and `/es/split-pdf`
  - `/en/convert-to-pdf` and `/es/convert-to-pdf`
  - `/en/convert-from-pdf` and `/es/convert-from-pdf`
- Add a root `proxy.ts` using the Next.js 16 Proxy convention. Requests to an unprefixed public page must redirect to the equivalent English URL, for example `/split-pdf` → `/en/split-pdf` and `/` → `/en`.
  - Exclude `/api`, `/_next`, generated metadata assets/routes, and files with extensions from locale redirects.
  - Do not use browser-language negotiation, cookies, or geolocation in this first version; locale selection is explicit through the URL and the language selector.
- Validate `lang` in the `[lang]` layout with a typed locale guard and return `notFound()` for unsupported locale values. Generate static params for both supported locales.
- Make the document language accurate: the localized root layout must render `<html lang="en">` or `<html lang="es">` according to the route parameter.
- Create a small, typed dictionary system without adding a translation dependency. Keep English and Spanish messages in explicit, maintainable modules/JSON files under a focused i18n directory (for example `src/i18n/`).
  - Load dictionaries only on the server where possible.
  - Provide typed, serializable localized messages to Client Components through focused props or a minimal client translation provider; do not duplicate message objects inside components.
  - Translate all shipped user-facing UI, including the navbar, footer, homepage, headings, calls to action, tool-page explanatory and privacy/limitations copy, file-workspace controls, progress/status messages, validation messages, empty states, and errors.
  - Keep file extensions, route slugs, API payload keys, download formats, and code identifiers unchanged. Translate product copy naturally rather than word-for-word where Spanish needs different phrasing.
- Update internal navigation to preserve the current locale.
  - The brand link and every navbar/footer/home CTA/tool-card link must point to the selected locale’s path.
  - The active navbar state must compare locale-aware paths correctly.
  - API client requests must remain unprefixed (`/api/...`).
- Add an ES/EN language selector to the navbar on desktop and within the mobile navigation experience.
  - It must be keyboard accessible, expose an understandable accessible name (for example, “Language” / “Idioma”), visually identify the current language, and use proper link/button semantics.
  - Changing the language must preserve the current public pathname, query string, and hash where an equivalent localized route exists; `/en/merge-pdf?x=1#upload` therefore becomes `/es/merge-pdf?x=1#upload`.
  - The mobile menu must close after a language is selected, just as it does after selecting a navigation link.
  - Do not introduce a component library, locale picker package, cookies, or client-side persistence solely for this selector.
- Localize route metadata for both languages. Each localized page needs an accurate translated title and description, a locale-specific canonical URL, and `alternates.languages` links connecting its English and Spanish equivalents. Avoid brand duplication in the existing root title template.
- Update technical SEO outputs for the localized public URLs:
  - Keep `robots.txt` accessible and point it to the canonical sitemap.
  - Have `sitemap.ts` include the ten locale-prefixed public page URLs, not legacy unprefixed redirects, API routes, or nonexistent pages.
  - Include correct `hreflang`/language alternate relationships for sitemap entries when supported by the existing Next.js MetadataRoute API.
  - Update the manifest start URL to the English default locale (`/en`) and leave nonlocalized icon/image metadata routes functioning.
- Preserve the shared footer, existing branding, PDF-processing behavior, request formats, and existing accessibility behavior outside the localization work.

## Implementation guidance

- Use the App Router convention shown in the installed Next.js internationalization guide: nest public pages and their root layout under `[lang]`, await the asynchronous route params in Next.js 16, and keep `src/app/api/` at the top level.
- Organize the locale constants, type guard, dictionary loader, and any locale-aware path helper in one focused i18n module. Make it impossible to produce unsupported locale URLs through typed internal helpers.
- Migrate `globals.css` import, global font setup, metadata defaults, navbar, and footer into the localized root layout as needed. Ensure Next.js still has exactly one root layout containing `<html>` and `<body>` for localized public pages.
- Prefer server-rendered translations. For existing Client Components that need dynamic text, pass the smallest needed typed subset of messages or use a single narrow provider; do not convert entire routes to Client Components merely to access translations.
- Maintain the current route slugs in both languages. Localize visible labels and metadata only; do not create translated URL slugs in this task.
- Use `next/link` for internal locale-aware links. The language selector may derive the destination from `usePathname()` plus `useSearchParams()`; preserve the hash without relying on a server round trip.
- Keep the proxy matcher narrowly scoped and test direct requests to icon, manifest, image, robots, sitemap, and API URLs. Those endpoints must not be redirected to `/en/...`.
- Do not install `next-intl`, `react-intl`, or any i18n package. The scope is deliberately limited to two static locales and an explicit dictionary system.

## Non-goals

- Additional languages, region-specific variants, pluralization frameworks, date/number/currency localization, or right-to-left support.
- Automatic language detection, cookies/local storage persistence, country redirects, or translating route slugs.
- Localizing PDF output contents, uploaded filenames, API response schemas, server log messages, or generated-document templates.
- Changing PDF transformations, rate limiting, API behavior, brand visuals, or adding third-party dependencies.

## Acceptance criteria

- [ ] All five public pages render under both `/en` and `/es`; invalid locale prefixes return a 404.
- [ ] `/` and each legacy unprefixed public URL redirect to the matching `/en` route, while API and metadata/static asset routes are not redirected.
- [ ] English and Spanish versions display translated, natural user-facing copy throughout the navbar, footer, home page, tool pages, and interactive tool workspaces.
- [ ] The document `<html lang>` matches the selected locale and both locales can be statically generated.
- [ ] Every internal public-page link retains the active locale; API calls remain unprefixed.
- [ ] The ES/EN selector is accessible on desktop and mobile, visibly identifies the selected language, retains path/query/hash, and closes the mobile menu after selection.
- [ ] Each localized page has translated, unique metadata, correct canonical URL, and reciprocal English/Spanish language alternates.
- [ ] The sitemap contains exactly ten locale-prefixed public page URLs with locale alternates, robots still references it, and the manifest start URL is `/en`.
- [ ] Existing PDF workflows, downloads, validation, and API endpoints continue to work in both languages.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build` with `NEXT_PUBLIC_SITE_URL` set to a safe test URL.
- Manually verify each `/en` and `/es` public route at desktop and mobile widths, including translated UI states in every tool workspace.
- Test direct legacy URLs, an invalid locale URL, `/api/pdf/merge`, `/_next/*`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/icon`, and `/opengraph-image`; verify locale redirects only affect intended public pages.
- On `/en/merge-pdf?sample=1#upload`, switch to Spanish and confirm the destination is `/es/merge-pdf?sample=1#upload`; repeat in the mobile menu and confirm it closes.
- Inspect the rendered `<head>` for matching `/en` and `/es` pages: confirm `lang`, translated title/description, canonical URL, and reciprocal `hreflang` alternate links.
- Inspect `/sitemap.xml`, `/robots.txt`, and `/manifest.webmanifest` to confirm locale-aware URLs and start path.
