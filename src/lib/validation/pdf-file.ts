import { z } from "zod"

export const MAX_PDF_FILE_SIZE_BYTES = 50 * 1024 * 1024 // 50 MB per file

export const PDF_MIME_TYPE = "application/pdf"

export const pdfFileSchema = z
  .instanceof(File)
  .refine((file) => file.size > 0, {
    message: "File is empty.",
  })
  .refine((file) => file.size <= MAX_PDF_FILE_SIZE_BYTES, {
    message: `File exceeds the ${MAX_PDF_FILE_SIZE_BYTES / (1024 * 1024)} MB size limit.`,
  })
  .refine(
    (file) =>
      file.type === PDF_MIME_TYPE || file.name.toLowerCase().endsWith(".pdf"),
    { message: "File is not a PDF." }
  )

export type PdfFileValidationResult =
  { valid: true } | { valid: false; message: string }

export function validatePdfFile(file: File): PdfFileValidationResult {
  const result = pdfFileSchema.safeParse(file)
  if (result.success) {
    return { valid: true }
  }
  return { valid: false, message: result.error.issues[0].message }
}
