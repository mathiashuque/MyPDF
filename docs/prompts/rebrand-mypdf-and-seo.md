# Rebrand PDF Tools as MyPDF and Establish Technical SEO

## Goal

Make **MyPDF** the consistent public brand and give the Next.js 16 application a solid, production-ready SEO foundation: accurate metadata, share previews, crawler discovery, and recognizable browser/device icons.

## Context

- This is a Next.js 16.3 App Router application using TypeScript, Tailwind CSS, and the `@/*` import alias.
- The current public product name is `PDF Tools`, defined in `src/config/site.ts` and rendered by the navbar, home page, page titles, and README.
- `src/app/layout.tsx` currently supplies only a basic root title and description.
- The existing indexable public routes are `/`, `/merge-pdf`, `/split-pdf`, `/convert-to-pdf`, and `/convert-from-pdf`. Each tool route already exports page-specific metadata.
- There are no existing app icons, web manifest, Open Graph/Twitter image, `robots` route, `sitemap` route, or configured production site URL.
- Read `AGENTS.md`, `CLAUDE.md`, and the relevant Next.js 16 documentation under `node_modules/next/dist/docs/`—especially the Metadata and OG Images guide plus the `app-icons`, `robots`, and `sitemap` file-convention references—before changing implementation code.

## Requirements

- Rebrand the public-facing application from `PDF Tools` to `MyPDF`.
  - Change `siteConfig.name` in `src/config/site.ts` to `MyPDF`.
  - Update visible home-page copy in `src/app/page.tsx` and `src/components/home/hero.tsx`.
  - Update every rendered metadata title that uses `PDF Tools`, including the root layout and the four tool pages.
  - Update `README.md` to use the new project name.
  - Search the repository for `PDF Tools` before completing. Update current product-facing references; do not rewrite historical planning/implementation prompts whose text describes the former state unless they are actively rendered or otherwise part of the shipped product.
- Establish a single, typed source of truth for the canonical production URL. Use a documented environment variable such as `NEXT_PUBLIC_SITE_URL`; normalize/validate it enough to prevent malformed URL joining, and never use `localhost` as production metadata. If the repository or deployment configuration supplies an authoritative production URL, use that instead of inventing a domain.
- Configure root metadata in `src/app/layout.tsx` using the Next.js `Metadata` API:
  - Set `metadataBase` from the canonical site URL.
  - Use a title template so child routes consistently end in `| MyPDF` without duplicating the brand.
  - Supply a concise, accurate default description for MyPDF’s available merge, split, and PDF conversion tools.
  - Set an accurate application name, `authors`/publisher only if there is existing repository evidence for them, relevant keyword-style metadata only if it remains natural and non-spammy, and `robots` directives that allow indexing and following.
  - Add `openGraph` and `twitter` defaults with consistent MyPDF title, description, site name, URL/type, and the root share image.
- Retain concise, unique titles and descriptions for the home page and each current tool page. Adjust their title values to work with the root title template and make each description accurate to the actual processing model—do not claim client-only processing for server-processed tools or imply privacy guarantees beyond the current copy.
- Add a branded social-sharing image using Next.js’ file-based metadata convention (for example, `src/app/opengraph-image.tsx`). It must render as a static 1200×630 PNG, clearly display `MyPDF`, and communicate the existing merge/split/convert value proposition. Keep the design simple and use only fonts/assets available at build time; do not add an external image service or a new dependency. Ensure Twitter uses the same image, either via the root metadata or a matching metadata file convention.
- Add a recognizable MyPDF app icon and Apple touch icon through Next.js file-based metadata conventions. A generated `src/app/icon.tsx` and `src/app/apple-icon.tsx` are acceptable. Use a clean, high-contrast, text-free or minimally marked visual that remains legible at small sizes; export the correct dimensions and content type. Do not add manually authored `<link>` tags for assets Next.js can manage.
- Add a web app manifest via Next.js metadata configuration or the `src/app/manifest.ts` convention. It must use the MyPDF name and short name, use the canonical site URL for start URL where appropriate, reference the supplied icons, and avoid claiming offline/PWA functionality that the app does not provide.
- Add `src/app/robots.ts` and `src/app/sitemap.ts` using Next.js metadata conventions.
  - Allow normal crawlers to access public pages.
  - Include the canonical `/sitemap.xml` URL in robots output.
  - Include exactly the five current public routes in the sitemap, all as canonical absolute URLs. Do not include API routes, nonexistent pages, or development URLs.
- Preserve the root layout as a Server Component and avoid changing PDF workflows, API routes, routing behavior, styling unrelated to the brand copy, or the existing privacy/process descriptions.

## Implementation guidance

- Prefer the current Next.js 16 App Router Metadata API and file conventions over custom `<head>` elements, static files duplicated in `public/`, or third-party SEO packages.
- Put the canonical site URL helper/configuration near `src/config/site.ts` if that is the smallest cohesive location. Document the required variable in `.env.example` or README only if the project already has a configuration-documentation convention; do not commit a real deployment URL or secret.
- Use `metadataBase` and relative metadata paths so canonical URLs and share-image URLs resolve consistently from one source of truth.
- Ensure the title template produces a sensible homepage title and does not result in duplicated text such as `MyPDF | MyPDF`.
- Keep metadata static/build-time where possible. The icon and Open Graph image routes must use only the CSS/layout capabilities supported by `ImageResponse` (flexbox, not CSS grid).
- Treat the URL configuration as an explicit deployment prerequisite. If no value can be safely selected for local development, choose a documented, deterministic development fallback only for local builds, while making it clear that production must set the canonical public URL.
- Do not add analytics, Search Console verification tokens, structured data with unverified organization facts, cookie banners, service workers, authentication, or new product features.

## Non-goals

- Altering the PDF processing implementation, tool capabilities, API contracts, or privacy guarantees.
- Creating additional tool routes, blog/content pages, localized routes, or SEO landing pages.
- Registering a domain, submitting the sitemap to a search engine, configuring deployment environment variables remotely, or adding third-party tracking.
- Redesigning the application beyond its literal product-name copy and the new metadata visual assets.

## Acceptance criteria

- [ ] The navbar, homepage, all browser titles, and README call the product `MyPDF`; no shipped user-facing `PDF Tools` brand remains.
- [ ] The root metadata has a canonical `metadataBase`, a non-duplicating MyPDF title strategy, accurate description, index/follow robots directives, Open Graph metadata, and Twitter metadata.
- [ ] The homepage and each of the four tool routes have accurate, distinct title/description metadata ending in the MyPDF brand exactly once.
- [ ] The app serves a valid, recognizably branded favicon/app icon and Apple touch icon through Next.js conventions, with no custom duplicate head tags.
- [ ] Sharing the home page exposes a 1200×630 MyPDF Open Graph image and corresponding Twitter preview image metadata.
- [ ] `/manifest.webmanifest` (or the framework-generated manifest URL) provides MyPDF naming and valid icon references without overstating application capabilities.
- [ ] `/robots.txt` permits crawling and points to the canonical `/sitemap.xml`.
- [ ] `/sitemap.xml` contains only `/`, `/merge-pdf`, `/split-pdf`, `/convert-to-pdf`, and `/convert-from-pdf`, all using the configured production origin.
- [ ] No real domain has been guessed or committed when one was not already available; the required canonical URL configuration is documented.
- [ ] Existing public routes and PDF workflows continue to work unchanged.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build` with the canonical site URL environment variable set to a safe test URL.
- Start the app and inspect the rendered `<head>` for `/` and one tool page: title, meta description, canonical URL, robots, Open Graph, Twitter, manifest, favicon, and Apple touch-icon links should be present and consistent.
- Open the generated icon, Apple icon, Open Graph image, manifest, `/robots.txt`, and `/sitemap.xml` directly; verify their status, dimensions/content, URLs, and route lists.
- Search rendered source and repository product files for `PDF Tools` to confirm only intentional historical documentation references remain.
