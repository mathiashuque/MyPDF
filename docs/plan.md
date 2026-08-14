# PDF Tools Web App — Project Plan

> **Status note:** this is the original project-planning document, written before implementation began. It describes the intended direction and a broad long-term tool portfolio; it is **not** a record of current state. Most of it remains aspirational/future-facing rather than built. For what is actually implemented today, see `README.md` (architecture, tool capability table, environment/deployment) and `docs/improvements.md` (current baseline and prioritized follow-up work). Only four tools — Merge, Split, Convert to PDF, and Convert from PDF — are implemented; everything else described below (rotate, watermark, page numbers, OCR, compression, additional portfolio categories, etc.) is future scope.

## 1. Project Overview

This project is a modern web application inspired by the product structure and user experience of **iLovePDF**, built with **Next.js** and **Tailwind CSS**.

The goal is to create a fast, responsive, easy-to-use platform where users can upload PDF files and perform common document operations from one central dashboard.

The application should have its **own branding and visual identity** rather than being a pixel-for-pixel copy of iLovePDF.

The first version should focus on:

- A polished landing page
- A searchable/filterable collection of PDF tools
- Reusable tool cards
- Individual tool pages
- Drag-and-drop file uploads
- Client-side PDF processing where practical
- A clean architecture for browser-first PDF tools, with optional short-lived Vercel Route Handlers for small synchronous requests

---

## 2. Product Inspiration

The product model is inspired by iLovePDF's approach of grouping many document utilities into a single interface.

Portfolio categories include:

- Organize PDF
- Optimize PDF
- Convert to/from PDF
- Edit PDF
- PDF Security (basic, browser-compatible operations only)

The portfolio can support these tools:

- Merge PDF
- Split PDF
- Rotate PDF
- Remove pages
- Extract pages
- Organize pages
- JPG to PDF
- PDF to JPG
- Add watermark
- Add page numbers
- Basic PDF editing and page organization

The MVP does **not** need to implement all of these immediately.

---

## 3. Main Goal

Build a scalable PDF-tools website that feels:

- Simple
- Fast
- Friendly
- Trustworthy
- Mobile responsive
- Easy to extend with new tools

A user should be able to:

1. Open the website.
2. Find the PDF tool they need.
3. Open its page.
4. Upload or drag in one or more files.
5. Configure the operation if necessary.
6. Process the file.
7. Download the result.

---

## 4. MVP Scope

### Landing Page

The initial landing page should contain:

- Top navigation
- Logo / project name
- "All PDF Tools" navigation item
- Hero section
- Main tools grid
- Category filters
- Tool search
- Feature/security section
- Call-to-action section
- Footer

### Recommended MVP Tools

Start with PDF operations that are realistic to implement inside the browser:

1. Merge PDF
2. Split PDF
3. Rotate PDF
4. Remove PDF pages
5. Extract PDF pages
6. JPG to PDF
7. Add watermark
8. Add page numbers

After the application foundation is stable, add:

- PDF to JPG
- PDF editor
- Additional browser-compatible tools

---

## 5. Main Pages

Suggested routes:

```text
/
├── /tools
├── /merge-pdf
├── /split-pdf
├── /rotate-pdf
├── /remove-pages
├── /extract-pages
├── /jpg-to-pdf
├── /pdf-to-jpg
├── /watermark-pdf
├── /page-numbers
├── /privacy
└── /terms
```

Each tool route should reuse a common page structure instead of creating completely separate implementations.

---

## 6. Recommended Technologies

### Core

#### Next.js

Use **Next.js with the App Router**.

Why:

- File-based routing
- React Server Components
- API route handlers
- Good SEO
- Built-in metadata support
- Easy deployment
- Server and client code can live in the same project

Use **TypeScript** throughout the project.

---

### Tailwind CSS

Use **Tailwind CSS** for styling.

Why:

- Fast UI development
- Responsive utilities
- Easy design consistency
- Good component composition
- Works very well with Next.js

Create reusable design tokens for:

- Brand colors
- Background colors
- Text colors
- Border colors
- Border radius
- Shadows
- Container widths
- Spacing

Avoid scattering random values through the project.

---

### UI Components

Recommended:

- **shadcn/ui** for accessible primitive components
- **Radix UI** underneath shadcn where useful
- **Lucide React** for icons

Potential reusable components:

```text
Navbar
Footer
Hero
ToolCard
ToolGrid
CategoryTabs
SearchTools
FileDropzone
UploadedFileCard
ProcessingState
ProgressBar
ToolOptions
DownloadResult
FAQ
Button
Dialog
DropdownMenu
Toast
```

---

### File Uploads

Recommended:

- Native browser File API
- `react-dropzone`

Features:

- Drag and drop
- Click to browse
- File type validation
- Maximum file size validation
- Multiple files where supported
- Upload state
- Friendly errors

Example flow:

```text
Select files
    ↓
Validate files
    ↓
Show preview
    ↓
Configure operation
    ↓
Process
    ↓
Generate output
    ↓
Download
```

---

## 7. PDF Technologies

### pdf-lib

Use **pdf-lib** for PDF operations, either client-side or inside a short-lived
Vercel Route Handler, depending on the tool.

Good use cases:

- Merge PDFs (implemented via a Route Handler)
- Split PDFs (implemented via a Route Handler)
- Copy pages
- Remove pages
- Rotate pages
- Add text
- Add watermarks
- Add page numbers
- Create PDFs from images
- Basic metadata changes

Prefer local browser processing when practical, since it avoids sending
document contents to the server at all. When a tool's logic is better owned
by a typed API boundary (as with Merge and Split), keep the Route Handler
synchronous, in-memory, and stateless: the document exists only for the
duration of the request and is never persisted.

Advantages of local browser processing:

- Better privacy
- Less backend cost
- Faster for small files
- No upload/storage infrastructure required

---

### PDF.js

Use **PDF.js / `pdfjs-dist`** for rendering PDF pages in the browser.

Good use cases:

- Page previews
- Thumbnail generation
- Page selection UI
- Visual page organizer
- PDF viewer

A useful combination is:

```text
pdf-lib
→ modifies the PDF

PDF.js
→ renders the PDF for previews
```

---

## 8. Portfolio Scope and Platform Boundaries

This is a browser-first portfolio project deployed as a single Next.js application on Vercel. Do not introduce a separate backend, database, object storage, queue, worker, account system, or payment system.

Supported operations must complete in the user's browser or, when a server request is genuinely useful, inside one short-lived Vercel Route Handler while the request is open.

Keep the scope to predictable, small-to-medium document operations. Exclude advanced PDF repair, durable processing history, resumable or asynchronous jobs, large-file/batch processing, and native Office-file conversions.

---

## 9. Suggested Architecture

### MVP

```text
Browser
   │
   ▼
Next.js Application
   │
   ├── Landing page
   ├── Tool pages
   ├── React components
   └── Client-side PDF processing
           │
           ├── pdf-lib
           └── PDF.js
```

This architecture is enough for the first useful version.

## 10. Design Direction

The interface should be inspired by the usability of PDF utility websites without directly copying another site's exact design.

### Visual Style

Use:

- Large, clear heading
- White or very light neutral background
- Strong brand accent color
- Rounded cards
- Subtle borders
- Small shadows
- Friendly icons
- Clear hover states
- Large upload button
- Generous spacing

### Tool Cards

Each tool card should contain:

- Icon
- Name
- One-sentence description
- Category
- Optional badge such as `NEW`

Example:

```text
┌────────────────────────────┐
│  [icon]                    │
│                            │
│  Merge PDF                 │
│                            │
│  Combine multiple PDFs     │
│  into one document.        │
└────────────────────────────┘
```

The entire card should be clickable.

---

## 11. Responsive Design

The app must work well on:

- Mobile
- Tablet
- Laptop
- Desktop

Possible tool grid:

```text
Mobile:      1 column
Small tablet: 2 columns
Desktop:     3-4 columns
Wide screen: 4-5 columns
```

Keep upload interfaces especially simple on mobile.

---

## 12. Tool Configuration

Avoid hardcoding every tool card directly into JSX.

Create a shared configuration file.

Example:

```ts
export type Tool = {
  id: string
  title: string
  description: string
  href: string
  category: ToolCategory
  icon: LucideIcon
  badge?: string
}

export const tools: Tool[] = [
  {
    id: "merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDFs into one document.",
    href: "/merge-pdf",
    category: "organize",
    icon: Files,
  },
]
```

This makes it easy to:

- Build the homepage grid
- Build category filters
- Build search
- Build navigation
- Add tools later

---

## 13. Suggested Project Structure

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   │
│   ├── tools/
│   │   └── page.tsx
│   │
│   ├── merge-pdf/
│   │   └── page.tsx
│   │
│   ├── split-pdf/
│   │   └── page.tsx
│   │
│   └── api/
│
├── components/
│   ├── layout/
│   │   ├── navbar.tsx
│   │   └── footer.tsx
│   │
│   ├── tools/
│   │   ├── tool-card.tsx
│   │   ├── tool-grid.tsx
│   │   ├── tool-search.tsx
│   │   └── category-filter.tsx
│   │
│   ├── pdf/
│   │   ├── file-dropzone.tsx
│   │   ├── file-list.tsx
│   │   ├── pdf-preview.tsx
│   │   ├── page-thumbnail.tsx
│   │   └── download-result.tsx
│   │
│   └── ui/
│
├── config/
│   ├── site.ts
│   └── tools.ts
│
├── lib/
│   ├── pdf/
│   │   ├── merge.ts
│   │   ├── split.ts
│   │   ├── rotate.ts
│   │   └── watermark.ts
│   │
│   ├── validation/
│   └── utils.ts
│
├── hooks/
│   ├── use-file-upload.ts
│   └── use-pdf-processing.ts
│
└── types/
    └── tools.ts
```

The exact structure can evolve as the project grows.

---

## 14. Reusable Tool Page Layout

Most PDF tools should share the same visual structure.

Example:

```text
Tool Header
    ↓
Title
Description
    ↓
File Dropzone
    ↓
Uploaded Files / PDF Preview
    ↓
Tool-specific Options
    ↓
Primary Action Button
    ↓
Processing State
    ↓
Download Result
```

Create a reusable `ToolShell` or `ToolLayout` component so every tool feels consistent.

---

## 15. State Management

For the MVP, prefer:

- React local state
- React Context where necessary

Add Zustand only if file/workflow state becomes difficult to manage.

Possible states:

```text
idle
files-selected
configuring
processing
success
error
```

A small state machine approach can make tool workflows easier to reason about.

---

## 16. File Handling Rules

Every file-processing tool should define:

- Accepted MIME types
- Maximum file size
- Maximum number of files
- Whether multiple files are required
- Error messages

Example:

```ts
const MAX_FILE_SIZE = 50 * 1024 * 1024
```

Never trust only the filename extension.

---

## 17. Privacy and Security

Privacy is especially important for document tools.

### Client-side Tools

Prefer local browser processing whenever possible.

Clearly communicate:

> Your files are processed locally in your browser and are not uploaded to our servers.

Only make this claim when the implementation actually behaves that way.

---

## 18. Accessibility

The site should support:

- Keyboard navigation
- Visible focus states
- Semantic HTML
- Form labels
- ARIA labels where needed
- Sufficient color contrast
- Screen-reader-friendly upload states
- Reduced-motion preferences

Do not make drag-and-drop the only method for choosing files.

---

## 19. SEO

Each tool should have its own indexable route.

For example:

```text
/merge-pdf
/split-pdf
/jpg-to-pdf
```

Each page should have:

- Unique title
- Unique meta description
- Canonical URL
- Clear H1
- Helpful explanatory copy
- FAQ content when useful
- Open Graph metadata

Next.js metadata APIs can manage this cleanly.

---

## 20. Performance

Important optimizations:

- Lazy-load PDF preview code
- Dynamically import heavy browser libraries
- Avoid loading `pdfjs-dist` on pages that do not need it
- Use Server Components for static landing-page content
- Use Client Components only where interaction is necessary
- Revoke generated object URLs after use
- Avoid keeping unnecessary ArrayBuffers in memory
- Limit the number and resolution of page thumbnails
- Add file-size limits

Large PDFs can consume significant browser memory, so test with realistic documents.

---

## 21. Testing

Recommended stack:

### Unit Tests

- Vitest
- React Testing Library

Test:

- Tool configuration
- Validation
- PDF helper functions
- UI states

### End-to-End

- Playwright

Test key workflows:

```text
Open Merge PDF
→ upload two PDFs
→ reorder them
→ merge
→ download output
```

Also test:

- Invalid files
- Large files
- Mobile layouts
- Processing errors
- Keyboard navigation

---

## 22. Development Tools

Recommended development setup:

- TypeScript
- ESLint
- Prettier
- Git
- GitHub
- Husky optional
- lint-staged optional

Useful package categories:

```text
Framework
- next
- react
- react-dom

Styling
- tailwindcss

UI
- lucide-react
- shadcn/ui
- radix-ui

PDF
- pdf-lib
- pdfjs-dist

Uploads
- react-dropzone

Validation
- zod

Testing
- vitest
- @testing-library/react
- playwright
```

Only install dependencies when they solve a concrete need.

---

## 23. Deployment

### MVP

Recommended:

- Vercel for the Next.js frontend

The application is deployed as a single Vercel project. Some tools (for example Merge and Split) process PDF files synchronously inside short-lived Vercel Route Handlers rather than in the browser; others process files entirely client-side. In both cases, result files are downloaded directly by the user and neither source nor result documents are stored by the application — server-processed files exist only in memory for the duration of the request.

---

## 24. Development Phases

### Phase 1 — Foundation

Build:

- Next.js project
- TypeScript
- Tailwind
- Base typography
- Color system
- Navbar
- Footer
- Responsive layout

Goal:

Create the visual foundation of the product.

---

### Phase 2 — Homepage

Build:

- Hero
- Tool data configuration
- Tool cards
- Responsive grid
- Category tabs
- Search
- Hover/focus states

Goal:

Users can immediately discover all available tools.

---

### Phase 3 — Upload Experience

Build:

- Shared tool page layout
- Drag-and-drop
- File picker
- File validation
- File list
- Remove file
- Processing states
- Error states
- Download state

Goal:

Have a reusable workflow that every PDF tool can use.

---

### Phase 4 — First Functional Tool

Implement **Merge PDF** first.

Why:

- Easy to understand
- Useful
- Demonstrates multi-file uploads
- Demonstrates browser PDF processing
- Establishes patterns for later tools

Workflow:

```text
Upload PDFs
→ reorder
→ click Merge
→ merge using pdf-lib
→ create Blob
→ download result
```

---

### Phase 5 — More Client-Side Tools

Add:

- Split PDF
- Rotate PDF
- Remove pages
- Extract pages
- JPG to PDF
- Watermark
- Page numbers

Reuse as much infrastructure as possible.

---

### Phase 6 — PDF Preview / Organizer

Add:

- PDF.js rendering
- Page thumbnails
- Page selection
- Reordering
- Rotation
- Delete page
- Better visual split/extract workflows

This is where the application starts feeling like a complete PDF product.

---

### Phase 7 — Polish and Portfolio Readiness

Finish:

- Accessibility review
- Responsive-device testing
- Helpful empty and error states
- Tool-page metadata and explanatory copy
- Focused unit and end-to-end tests
- Vercel deployment

---

## 25. Suggested First Milestone

The first production-quality milestone should contain:

```text
Homepage
├── Responsive navbar
├── Hero
├── Search
├── Category filters
├── Tool grid
└── Footer

Merge PDF
├── Drag-and-drop
├── Multiple PDF upload
├── Reordering
├── File removal
├── Merge with pdf-lib
└── Download merged file

Shared
├── TypeScript
├── Tailwind design system
├── Responsive layouts
├── Error handling
└── Basic tests
```

This produces a small but genuinely functional product instead of a large collection of unfinished tool pages.

---

## 26. Initial Technical Stack

A strong starting stack is:

```text
Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

UI
- shadcn/ui
- Lucide React

PDF Processing
- pdf-lib
- pdfjs-dist

File Selection
- react-dropzone

Validation
- Zod

Testing
- Vitest
- React Testing Library
- Playwright

Deployment
- Vercel
```

---

## 27. Product Principles

Use these rules to guide development.

### 1. Make the common task obvious

A user visiting `/merge-pdf` should immediately see how to select PDFs.

### 2. Keep tools consistent

Uploading, processing, errors, and downloading should behave similarly across every tool.

### 3. Process locally when possible

Browser processing improves both privacy and infrastructure cost.

### 4. Do not build everything at once

One polished, functional PDF tool is more valuable than thirty fake buttons.

### 5. Keep heavy PDF libraries isolated

Do not make the landing page download code needed only for PDF editing.

### 6. Design mobile-first

Many users will open PDF tools from phones.

### 7. Make privacy understandable

Users are uploading potentially sensitive documents. The application must clearly explain what happens to their files.

---

## 28. Definition of Done for MVP

The MVP is ready when:

- The homepage looks polished on mobile and desktop.
- The tool grid is generated from shared configuration.
- Search and category filtering work.
- Each active tool has a dedicated route.
- Merge PDF works via its Route Handler.
- Users can reorder uploaded PDFs.
- Errors are handled clearly.
- The merged PDF downloads correctly.
- Heavy PDF code is not unnecessarily loaded on the homepage.
- The project passes linting and tests.
- Core keyboard navigation works.
- The app is deployed.

---

## 29. Recommended Starting Order

Build in this order:

```text
1. Next.js + Tailwind setup
2. Global design system
3. Navbar + footer
4. Homepage hero
5. Tools configuration
6. Tool cards/grid
7. Category filtering
8. Search
9. Shared tool page shell
10. File dropzone
11. Merge PDF
12. PDF preview
13. Split / rotate / remove pages
14. Testing
15. Deployment
```

Keep every feature within the browser-first, Vercel-only scope.

---

## 30. End Vision

The completed portfolio project is a polished, privacy-conscious PDF utility site. Its progression is:

```text
Beautiful landing page
        ↓
Useful browser PDF tools
        ↓
Advanced PDF editor
        ↓
More browser-compatible tools
```

The objective is to build a **fast, trustworthy, reusable PDF-tool experience** with Next.js and Tailwind, then refine its quality rather than adding infrastructure-heavy features.
