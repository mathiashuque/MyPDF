# MyPDF

MyPDF is a bilingual web application for everyday PDF workflows. It combines a polished, responsive interface with privacy-conscious processing: compatible conversions run entirely in the browser, while server-backed operations handle files only for the lifetime of each request.

## Highlights

- Merge multiple PDFs without re-rendering their pages
- Split a PDF into validated, ordered page ranges
- Convert JPEG, HTML, Markdown, DOCX, XLSX, and PPTX files to PDF in the browser
- Export PDF text to DOCX, PPTX, XLSX, HTML, or Markdown
- English and Spanish routes, metadata, and interface copy
- Accessible interactions, reduced-motion support, responsive layouts, and localized errors
- File validation, bounded resource usage, request cancellation, and rate limiting

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Motion, `pdf-lib`, PDF.js, and focused document-format libraries. The application uses the App Router, typed locale dictionaries, shared workspace components, and thin API routes backed by dedicated PDF services.

## Run locally

Node.js 24 or later is required.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app redirects to the default English locale; Spanish is available under `/es`.

For production builds, set the canonical public URL:

```bash
NEXT_PUBLIC_SITE_URL="https://your-domain.example" npm run build
```

## Quality checks

```bash
npm run format:check
npm run lint
npm run typecheck
NEXT_PUBLIC_SITE_URL="https://your-domain.example" npm run build
```

## License

This is a source-available portfolio project, not open-source software. The code and portfolio content may be viewed and evaluated, but copying, redistribution, modification, and commercial use are restricted. See [LICENSE](LICENSE) for the full terms.
