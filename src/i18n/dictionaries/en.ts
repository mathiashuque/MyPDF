import type { Dictionary } from "./types"

const en: Dictionary = {
  meta: {
    homeTitle: "MyPDF — Merge, split, and convert PDFs online",
    description:
      "Merge, split, and convert PDFs online. No account required — upload, process, and download.",
  },
  nav: {
    primaryLabel: "Primary",
    links: {
      merge: "Merge PDF",
      split: "Split PDF",
      convertTo: "Convert to PDF",
      convertFrom: "Convert from PDF",
    },
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: {
      label: "Language",
      en: "English",
      es: "Español",
    },
  },
  footer: {
    attribution: "— a portfolio project.",
    builtBy: "Built by",
    privacyLink: "Privacy",
    termsLink: "Terms",
  },
  home: {
    hero: {
      badge: "No account required",
      heading: "Merge, split, and convert PDFs in seconds",
      description:
        "MyPDF is a focused set of document utilities: combine files, split pages apart, and convert to and from PDF. Upload, process, and download — no sign-up, no clutter.",
      mergeButton: "Merge PDFs",
      exploreButton: "Explore conversions",
    },
    toolsHeading: "Every tool, one place",
    whyHeading: "Why MyPDF",
    howHeading: "How it works",
    tools: {
      merge: {
        label: "Merge PDF",
        description: "Combine multiple PDFs into a single, ordered document.",
      },
      split: {
        label: "Split PDF",
        description: "Divide the whole document into the parts you choose.",
      },
      "convert-to": {
        label: "Convert to PDF",
        description: "Turn images, documents, and spreadsheets into PDF.",
      },
      "convert-from": {
        label: "Convert from PDF",
        description: "Export a PDF's content to editable document formats.",
      },
    },
    values: [
      {
        title: "Short-lived processing",
        description:
          "Files are processed on the server for each request and are not stored afterward.",
      },
      {
        title: "No account required",
        description: "Use every tool immediately — no sign-up or login.",
      },
      {
        title: "Clear output, on demand",
        description: "Upload, process, and download the result directly.",
      },
    ],
    steps: [
      {
        title: "Choose a tool",
        description: "Pick merge, split, or a conversion from the navigation.",
      },
      {
        title: "Upload & configure",
        description: "Add your file and set any options the tool needs.",
      },
      {
        title: "Download the result",
        description: "Get your processed file back in seconds.",
      },
    ],
    cta: {
      title: "Ready to combine your PDFs?",
      description: "Merge PDFs in seconds — no account needed.",
      button: "Merge PDFs",
    },
    processingLocation: {
      browser: "Processed in your browser — nothing is uploaded.",
      server:
        "Processed on our server — sent for this request only, not stored.",
    },
    capability: {
      heading: "What leaves your device",
      summary:
        "Convert to PDF runs entirely in your browser; your file never leaves your device. Merge, Split, and Convert from PDF upload your file for short-lived, in-memory processing and it is discarded once the result is returned.",
    },
  },
  pages: {
    merge: {
      title: "Merge PDF — Combine PDF Files Online",
      description:
        "Merge multiple PDF files into one document. Reorder files before combining, then download the result.",
      h1: "Merge PDF",
      intro: [
        "Combine multiple PDF files into a single document. Add your files, arrange them in the order you want, and merge. Your files are sent to this app for processing and are discarded immediately after the merged PDF is returned — they are not stored. Keep this page open until your download begins; this version is best suited to small files.",
      ],
      workspace: {
        dropzoneLabel: "Select PDF files to merge",
        dropzonePrompt: "Drag and drop PDF files here, or click to browse",
        dropzoneHint: "PDF files only, up to {size} MB each.",
        mergeOrderHeading: "Merge order ({count} file{plural})",
        moveUp: "Move {name} up",
        moveDown: "Move {name} down",
        removeFileAria: "Remove {name}",
        mergeButton: "Merge PDFs",
        statusProcessing: "Merging your PDFs…",
        statusSuccess: "Your merged PDF has been downloaded.",
        statusError: "Merging failed. Review the errors below and try again.",
        errorFallback:
          "The PDFs could not be merged. Please check the selected files.",
        combinedSizeUsage: "{used} of {max} used",
        combinedSizeExceeded:
          "Selected files total {used}, over the {max} combined limit. Remove some files to continue.",
      },
    },
    split: {
      title: "Split PDF — Divide a PDF into Multiple Files",
      description:
        "Split a PDF into page ranges and download the results as a ZIP archive.",
      h1: "Split PDF",
      intro: [
        "Divide a single PDF into multiple files by dividing every page of the document into the parts you choose — each part is a contiguous, non-overlapping range, and together the parts cover the whole PDF from first page to last. Add a PDF, mark where each part should end, and split. Your file is sent to this app for processing and is discarded immediately after the result is returned — it is not stored. Keep this page open until your download begins; this version is best suited to small files.",
      ],
      workspace: {
        dropzoneLabel: "Select a PDF file to split",
        dropzonePrompt: "Drag and drop a PDF file here, or click to browse",
        dropzoneHint: "PDF files only, up to {size} MB.",
        removeFileAria: "Remove {name}",
        pageRangesHeading: "Page ranges",
        addRangeButton: "Add range",
        addRangeDisabledHint:
          "Every range is a single page — no range can be split further.",
        rangeLabel: "Range {index}",
        fromPageLabel: "From page",
        toPageLabel: "To page",
        removeRangeAria: "Remove range {index}",
        splitButton: "Split PDF",
        statusProcessing: "Splitting your PDF…",
        statusSuccess: "Your split PDFs have been downloaded as a ZIP archive.",
        statusError: "Fix the errors below and try again.",
        errorFallback:
          "The PDF could not be split. Please check the selected file.",
        readFallback: "The PDF could not be read.",
        pageCountSuffix: " · {count} page{plural}",
      },
    },
    convertTo: {
      title: "Convert to PDF — JPG, HTML, Markdown, Word, Excel, PowerPoint",
      description:
        "Convert JPG images, HTML, Markdown, Word, Excel, and PowerPoint files to PDF entirely in your browser. Nothing is uploaded.",
      h1: "Convert to PDF",
      intro: [
        "Convert JPG images, HTML, Markdown, Word (.docx), Excel (.xlsx), or PowerPoint (.pptx) files to PDF. Everything is processed locally in your browser — your file is never uploaded. Office document conversion is best-effort and does not aim for pixel-perfect fidelity with Microsoft Office or Adobe.",
      ],
      workspace: {
        convertFromLegend: "Convert from",
        dropzoneFileLabel: "Select a {label} file to convert",
        dropzoneFilePrompt: "Drag and drop a file here, or click to browse",
        dropzoneFileHint: "Up to {size} MB.",
        dropzoneJpegLabel: "Select JPEG images to convert",
        dropzoneJpegPrompt:
          "Drag and drop JPEG images here, or click to browse",
        dropzoneJpegHint: "Up to {size} MB each.",
        removeFileAria: "Remove {name}",
        pageSizeLabel: "Page size",
        pageSizeFit: "Fit to image",
        pageSizeLetter: "US Letter",
        pageSizeA4: "A4",
        pageOrderHeading: "Page order ({count} image{plural})",
        moveUp: "Move {name} up",
        moveDown: "Move {name} down",
        removeImageAria: "Remove {name}",
        worksheetLabel: "Worksheet",
        convertButton: "Convert to PDF",
        statusProcessing: "Converting your file…",
        statusSuccess: "Your PDF has been downloaded.",
        statusError:
          "Conversion failed. Review the errors below and try again.",
        errorFallback: "The file could not be converted.",
        workbookFallback: "The workbook could not be read.",
      },
    },
    privacy: {
      title: "Privacy — MyPDF",
      description:
        "How MyPDF handles your files: what is uploaded, what stays in your browser, and what is logged.",
      h1: "Privacy",
      intro:
        "This page describes how MyPDF actually handles your files today. It is a plain-language product summary, not a substitute for legal review — if you need a formal privacy policy for a real deployment, have it reviewed by counsel.",
      sections: [
        {
          heading: "Which tools upload your file",
          paragraphs: [
            "Convert to PDF runs entirely in your browser. Your file is never uploaded — it is read, converted, and turned into a downloadable PDF on your own device.",
            "Merge PDF, Split PDF, and Convert from PDF upload your file to this app's server so it can be processed. The file is sent only for the duration of that one request.",
          ],
        },
        {
          heading: "How server-processed files are handled",
          paragraphs: [
            "Files uploaded to Merge, Split, or Convert from PDF are held in memory only for the duration of the request that processes them. They are not written to a database, object storage, or disk, and are not intentionally retained anywhere after the response is sent.",
          ],
        },
        {
          heading: "Configured limits",
          paragraphs: [
            "Merge accepts up to 10 files, each up to 4 MB, with the combined upload capped at 4 MB and each PDF capped at 500 pages.",
            "Split accepts one PDF up to 4 MB and up to 500 pages, and up to 50 output ranges per request.",
            "Convert from PDF accepts one PDF up to 4 MB and up to 100 pages, since text extraction and document generation are more resource-intensive per page.",
            "These limits exist because this app runs on serverless functions with a hard request-body ceiling and a bounded execution time, not as an arbitrary restriction.",
          ],
        },
        {
          heading: "What is logged",
          paragraphs: [
            "Server-backed operations record a structured diagnostic entry: the operation type, how long it took, whether it succeeded or failed, an error code when applicable, the input byte count, and the page count. Filenames and document content are never logged.",
          ],
        },
        {
          heading: "Office conversion fidelity",
          paragraphs: [
            "Convert from PDF is best-effort text extraction, not a layout-accurate conversion — fonts, exact positioning, forms, annotations, charts, and complex tables are not reproduced, and scanned or image-only pages are not supported. Office-format conversions in Convert to PDF are similarly best-effort and can lose layout or formatting fidelity, or fail on unsupported content.",
          ],
        },
      ],
    },
    terms: {
      title: "Terms — MyPDF",
      description:
        "The practical terms of using MyPDF's file conversion tools.",
      h1: "Terms",
      intro:
        "MyPDF is a portfolio project offered as-is, without an account system or service-level guarantee. This page is a plain-language summary, not a legal document — it is not a substitute for legal review.",
      sections: [
        {
          heading: "No account, no warranty",
          paragraphs: [
            "MyPDF does not require an account and does not offer any uptime or correctness guarantee. Tools are provided as-is; verify important results before relying on them.",
          ],
        },
        {
          heading: "Your responsibility for uploaded content",
          paragraphs: [
            "You are responsible for the files you upload to Merge, Split, or Convert from PDF, and for having the right to process them. Do not upload files you do not have permission to process.",
          ],
        },
        {
          heading: "How your files are used",
          paragraphs: [
            "Uploaded files are used only to perform the requested operation and are held in memory for the duration of that request — see the Privacy page for details on what is and is not retained or logged.",
          ],
        },
        {
          heading: "Best-effort conversion",
          paragraphs: [
            "Office format conversions (both to and from PDF) are best-effort and can lose layout, formatting, or unsupported content, or fail outright on documents outside the supported subset.",
          ],
        },
      ],
    },
    convertFrom: {
      title: "Convert from PDF — Word, PowerPoint, Excel, HTML, Markdown",
      description:
        "Convert a PDF to Word, PowerPoint, Excel, HTML, or Markdown with best-effort editable or structured text.",
      h1: "Convert from PDF",
      intro: [
        "Convert a PDF to Word (.docx), PowerPoint (.pptx), Excel (.xlsx), HTML, or Markdown. Your file is sent to this app for short-lived processing and is discarded immediately after the converted file is returned — it is not stored. Keep this page open until your download begins; this version is best suited to small, text-based PDFs.",
        "This is a best-effort text extraction, not a layout-accurate conversion: fonts, exact positioning, forms, annotations, charts, and complex tables are not reproduced. Scanned or image-only pages are not supported, since this tool does not perform OCR.",
      ],
      workspace: {
        dropzoneLabel: "Select a PDF file to convert",
        dropzonePrompt: "Drag and drop a PDF file here, or click to browse",
        dropzoneHint: "PDF files only, up to {size} MB.",
        removeFileAria: "Remove {name}",
        convertToLegend: "Convert to",
        convertButton: "Convert PDF",
        statusProcessing: "Converting your PDF…",
        statusSuccess: "Your converted file has been downloaded.",
        statusError:
          "Conversion failed. Review the errors below and try again.",
        errorFallback:
          "The PDF could not be converted. Please check the selected file.",
      },
    },
  },
  converters: {
    jpeg: {
      label: "JPG / JPEG images",
      description:
        "Each image becomes one PDF page, scaled proportionally and in the order shown below.",
    },
    html: {
      label: "HTML",
      description:
        "A safe subset of semantic HTML and inline styling is converted. Scripts, event handlers, and remote assets are never executed or fetched.",
    },
    markdown: {
      label: "Markdown",
      description:
        "CommonMark-style Markdown is rendered as a paginated document. Only images embedded as data URLs are included; remote images are skipped.",
    },
    docx: {
      label: "Word (.docx)",
      description:
        "Best-effort semantic conversion of paragraphs, headings, lists, tables, links, and locally embedded images. Word's page layout, tracked changes, fields, charts, SmartArt, headers, and footers are not preserved.",
    },
    xlsx: {
      label: "Excel (.xlsx)",
      description:
        "Renders one selected worksheet as a table with repeated headers. Formulas show their last calculated value; charts, pivot tables, macros, and external connections are not included.",
    },
    pptx: {
      label: "PowerPoint (.pptx)",
      description:
        "Renders supported slide text, basic shapes, tables, and images one slide per PDF page. Animations, transitions, charts, video, audio, and SmartArt are not rendered.",
    },
  },
  convertFromFormats: {
    docx: {
      label: "Word (.docx)",
      capability:
        "Best-effort editable text: headings, paragraphs, and lists with page breaks. Typography, exact layout, annotations, forms, and vector artwork are not preserved.",
    },
    pptx: {
      label: "PowerPoint (.pptx)",
      capability:
        "Best-effort editable text: one slide per source page with extracted text in a readable block. Fonts, charts, animations, transitions, and embedded media are not preserved.",
    },
    xlsx: {
      label: "Excel (.xlsx)",
      capability:
        "Best-effort editable text: one worksheet per source page with extracted text as rows. Table structure is not inferred; charts, calculations, and formatting are not preserved.",
    },
    html: {
      label: "HTML (.html)",
      capability:
        "Best-effort structured text: a self-contained, sanitized HTML document with headings, paragraphs, lists, and validated links. No scripts, iframes, or remote assets.",
    },
    markdown: {
      label: "Markdown (.md)",
      capability:
        "Best-effort structured text: CommonMark-style Markdown with headings, paragraphs, lists, and page markers.",
    },
  },
  validation: {
    pdfFile: {
      empty: "File is empty.",
      tooLarge: "File exceeds the {size} MB size limit.",
      notPdf: "File is not a PDF.",
    },
    convertFile: {
      empty: "File is empty.",
      tooLarge: "File exceeds the {size} MB size limit.",
      wrongFormat: "File does not match the expected format for {label}.",
    },
    pageRange: {
      addAnother: "Add at least one more range to split.",
      enterBoth: "Enter both a start and end page.",
      wholeNumbers: "Page numbers must be whole numbers.",
      outOfRange: "Pages must be between 1 and {count}.",
      startAfterEnd: "Start page must not be after end page.",
      missingRange: "Pages {from}-{to} are missing from the ranges.",
      overlap: "This range overlaps with another range at page {page}.",
    },
    dropzoneRejected: "File was rejected.",
  },
  workspaceCommon: {
    fileSizeAndPage: "{size} · {count} page{plural}",
    removeFile: "Remove {name}",
    statusProcessingGeneric: "Processing…",
    limits: {
      heading: "Limits",
      maxFileSize: "Max {size} per file",
      maxCombinedSize: "Max {size} combined",
      maxFiles: "Up to {count} files",
      maxPages: "Up to {count} pages",
      maxRanges: "Up to {count} ranges",
    },
    filesHandlingLink: "How we handle your files",
    result: {
      heading: "Result",
      filenameAndSize: "{name} · {size}",
      downloadButton: "Download",
      clearButton: "Clear result",
      processAnotherButton: "Process another file",
      cancelButton: "Cancel",
      statusCancelled: "Cancelled.",
    },
  },
  apiErrors: {
    invalid_content_type:
      "The request could not be processed. Please try again.",
    invalid_field:
      "The request is missing required information. Please try again.",
    missing_file: "No file was received. Please select a file and try again.",
    invalid_file_type: "This file type is not supported.",
    empty_file: "The selected file is empty.",
    file_too_large: "The selected file is too large.",
    too_many_files: "Too many files were selected.",
    not_enough_files: "Select at least two files to continue.",
    request_too_large:
      "The combined upload is too large. Try fewer or smaller files.",
    unreadable_pdf: "This PDF could not be read. It may be corrupted.",
    page_count_exceeded: "This PDF has too many pages for this tool.",
    invalid_ranges: "The page ranges are invalid. Review them and try again.",
    output_count_exceeded: "This would produce too many output files.",
    encrypted_pdf: "This PDF is password-protected and cannot be processed.",
    no_extractable_text: "No readable text could be found in this PDF.",
    text_too_long: "This PDF's text content is too large for this tool.",
    invalid_format: "The selected format is not supported.",
    rate_limited: "Too many requests. Please wait a moment and try again.",
    internal_error: "Something went wrong while processing your request.",
  },
}

export default en
