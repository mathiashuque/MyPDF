import type { ToolId } from "@/config/tools"
import type { ApiErrorCode } from "@/lib/server/pdf/errors"

/**
 * Localized copy for every stable API error code, keyed by code so a
 * missing translation fails `tsc` instead of silently falling through to
 * `errorFallback` at runtime. Workspaces look up the code from
 * `ApiClientError` here first, and only fall back to the tool's generic
 * `errorFallback` copy for unrecognized/unknown codes.
 */
export type ApiErrorDictionary = Record<ApiErrorCode, string>

export type ToolCard = {
  label: string
  description: string
}

/** Per-tool copy keyed by the catalog's stable `ToolId`, not array position. */
export type ToolCardDictionary = Record<ToolId, ToolCard>

/** Localized "processed in your browser" / "processed on our server" labels. */
export type ProcessingLocationDictionary = {
  browser: string
  server: string
}

export type ValueCard = {
  title: string
  description: string
}

export type StepCard = {
  title: string
  description: string
}

export type PageCopy = {
  title: string
  description: string
  h1: string
  intro: string[]
}

/** One heading + body-paragraphs block on the privacy/terms pages. */
export type LegalSection = {
  heading: string
  paragraphs: string[]
}

export type LegalPageCopy = {
  title: string
  description: string
  h1: string
  intro: string
  sections: LegalSection[]
}

export type ConverterCopy = {
  label: string
  description: string
}

export type ConvertFromFormatCopy = {
  label: string
  capability: string
}

export type ValidationDictionary = {
  pdfFile: {
    empty: string
    tooLarge: string
    notPdf: string
  }
  convertFile: {
    empty: string
    tooLarge: string
    wrongFormat: string
  }
  pageRange: {
    addAnother: string
    enterBoth: string
    wholeNumbers: string
    outOfRange: string
    startAfterEnd: string
    missingRange: string
    overlap: string
  }
  dropzoneRejected: string
}

export type WorkspaceCommon = {
  fileSizeAndPage: string
  removeFile: string
  statusProcessingGeneric: string
  limits: LimitsCopy
  result: ResultCopy
  /** Link near the limits note on server-backed workspaces, pointing to /privacy. */
  filesHandlingLink: string
}

/**
 * Copy for the shared `ResultPanel` primitive — retained-result display,
 * manual re-download, clear, and "process another" actions — plus the
 * neutral "cancelled" status shown when a user aborts an in-flight
 * server-backed request. Shared across all four workspaces.
 */
export type ResultCopy = {
  heading: string
  filenameAndSize: string
  downloadButton: string
  clearButton: string
  processAnotherButton: string
  cancelButton: string
  statusCancelled: string
}

/**
 * Copy for the reusable `LimitsNote` primitive. Each workspace assembles its
 * own subset of these templated lines (via `formatMessage`) from the numeric
 * constants that actually apply to it — never hardcoded numbers in copy.
 */
export type LimitsCopy = {
  heading: string
  maxFileSize: string
  maxCombinedSize: string
  maxFiles: string
  maxPages: string
  maxRanges: string
}

export type MergeWorkspaceCopy = {
  dropzoneLabel: string
  dropzonePrompt: string
  dropzoneHint: string
  mergeOrderHeading: string
  moveUp: string
  moveDown: string
  removeFileAria: string
  mergeButton: string
  statusProcessing: string
  statusSuccess: string
  statusError: string
  errorFallback: string
  combinedSizeUsage: string
  combinedSizeExceeded: string
}

export type SplitWorkspaceCopy = {
  dropzoneLabel: string
  dropzonePrompt: string
  dropzoneHint: string
  removeFileAria: string
  pageRangesHeading: string
  addRangeButton: string
  addRangeDisabledHint: string
  rangeLabel: string
  fromPageLabel: string
  toPageLabel: string
  removeRangeAria: string
  splitButton: string
  statusProcessing: string
  statusSuccess: string
  statusError: string
  errorFallback: string
  readFallback: string
  pageCountSuffix: string
}

export type ConvertToWorkspaceCopy = {
  convertFromLegend: string
  dropzoneFileLabel: string
  dropzoneFilePrompt: string
  dropzoneFileHint: string
  dropzoneJpegLabel: string
  dropzoneJpegPrompt: string
  dropzoneJpegHint: string
  removeFileAria: string
  pageSizeLabel: string
  pageSizeFit: string
  pageSizeLetter: string
  pageSizeA4: string
  pageOrderHeading: string
  moveUp: string
  moveDown: string
  removeImageAria: string
  worksheetLabel: string
  convertButton: string
  statusProcessing: string
  statusSuccess: string
  statusError: string
  errorFallback: string
  workbookFallback: string
}

export type ConvertFromWorkspaceCopy = {
  dropzoneLabel: string
  dropzonePrompt: string
  dropzoneHint: string
  removeFileAria: string
  convertToLegend: string
  convertButton: string
  statusProcessing: string
  statusSuccess: string
  statusError: string
  errorFallback: string
}

export type Dictionary = {
  meta: {
    homeTitle: string
    description: string
  }
  nav: {
    primaryLabel: string
    links: {
      merge: string
      split: string
      convertTo: string
      convertFrom: string
    }
    openMenu: string
    closeMenu: string
    language: {
      label: string
      en: string
      es: string
    }
  }
  footer: {
    attribution: string
    builtBy: string
    privacyLink: string
    termsLink: string
  }
  home: {
    hero: {
      badge: string
      heading: string
      description: string
      mergeButton: string
      exploreButton: string
    }
    toolsHeading: string
    whyHeading: string
    howHeading: string
    tools: ToolCardDictionary
    values: ValueCard[]
    steps: StepCard[]
    cta: {
      title: string
      description: string
      button: string
    }
    processingLocation: ProcessingLocationDictionary
    capability: {
      heading: string
      summary: string
    }
  }
  pages: {
    merge: PageCopy & { workspace: MergeWorkspaceCopy }
    split: PageCopy & { workspace: SplitWorkspaceCopy }
    convertTo: PageCopy & { workspace: ConvertToWorkspaceCopy }
    convertFrom: PageCopy & { workspace: ConvertFromWorkspaceCopy }
    privacy: LegalPageCopy
    terms: LegalPageCopy
  }
  converters: Record<
    "jpeg" | "html" | "markdown" | "docx" | "xlsx" | "pptx",
    ConverterCopy
  >
  convertFromFormats: Record<
    "docx" | "pptx" | "xlsx" | "html" | "markdown",
    ConvertFromFormatCopy
  >
  validation: ValidationDictionary
  workspaceCommon: WorkspaceCommon
  apiErrors: ApiErrorDictionary
}
