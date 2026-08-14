export type ToolCard = {
  label: string
  description: string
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
    tools: ToolCard[]
    values: ValueCard[]
    steps: StepCard[]
    cta: {
      title: string
      description: string
      button: string
    }
  }
  pages: {
    merge: PageCopy & { workspace: MergeWorkspaceCopy }
    split: PageCopy & { workspace: SplitWorkspaceCopy }
    convertTo: PageCopy & { workspace: ConvertToWorkspaceCopy }
    convertFrom: PageCopy & { workspace: ConvertFromWorkspaceCopy }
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
}
