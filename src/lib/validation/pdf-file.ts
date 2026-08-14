import { formatMessage } from "@/i18n/format"
import { MAX_PDF_FILE_BYTES, PDF_MIME_TYPE } from "@/lib/pdf/limits"

export const MAX_PDF_FILE_SIZE_BYTES = MAX_PDF_FILE_BYTES

export { PDF_MIME_TYPE }

export type PdfFileValidationMessages = {
  empty: string
  tooLarge: string
  notPdf: string
}

export type PdfFileValidationResult =
  { valid: true } | { valid: false; message: string }

export function validatePdfFile(
  file: File,
  messages: PdfFileValidationMessages
): PdfFileValidationResult {
  if (file.size === 0) {
    return { valid: false, message: messages.empty }
  }
  if (file.size > MAX_PDF_FILE_SIZE_BYTES) {
    return {
      valid: false,
      message: formatMessage(messages.tooLarge, {
        size: MAX_PDF_FILE_SIZE_BYTES / (1024 * 1024),
      }),
    }
  }
  if (
    file.type !== PDF_MIME_TYPE &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    return { valid: false, message: messages.notPdf }
  }
  return { valid: true }
}
