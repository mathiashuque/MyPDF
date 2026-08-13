import {
  MAX_MERGE_FILES,
  MAX_PDF_FILE_BYTES,
  PDF_MIME_TYPE,
} from "@/lib/pdf/limits"

import { ApiError } from "./errors"

function isPdfLike(file: File): boolean {
  return (
    file.type === PDF_MIME_TYPE ||
    file.type === "" ||
    file.name.toLowerCase().endsWith(".pdf")
  )
}

function validateOne(entry: FormDataEntryValue | null, field: string): File {
  if (entry === null || typeof entry === "string") {
    throw new ApiError(
      400,
      "missing_file",
      `Expected a file for "${field}".`,
      field
    )
  }
  const file = entry
  if (!isPdfLike(file)) {
    throw new ApiError(400, "invalid_file_type", "File is not a PDF.", field)
  }
  if (file.size === 0) {
    throw new ApiError(400, "empty_file", "File is empty.", field)
  }
  if (file.size > MAX_PDF_FILE_BYTES) {
    throw new ApiError(
      400,
      "file_too_large",
      `File exceeds the ${Math.round(MAX_PDF_FILE_BYTES / (1024 * 1024))} MB size limit.`,
      field
    )
  }
  return file
}

/** Extracts and validates exactly one PDF file from a required form field. */
export function extractSinglePdf(formData: FormData, field: string): File {
  return validateOne(formData.get(field), field)
}

/**
 * Extracts and validates an ordered list of PDF files from a repeated form
 * field (e.g. `files`, appended multiple times in submission order).
 */
export function extractOrderedPdfs(formData: FormData, field: string): File[] {
  const entries = formData.getAll(field)
  if (entries.length === 0) {
    throw new ApiError(
      400,
      "missing_file",
      `Expected files for "${field}".`,
      field
    )
  }
  if (entries.length > MAX_MERGE_FILES) {
    throw new ApiError(
      400,
      "too_many_files",
      `No more than ${MAX_MERGE_FILES} files are allowed per request.`,
      field
    )
  }

  const files = entries.map((entry) => validateOne(entry, field))

  const totalBytes = files.reduce((sum, file) => sum + file.size, 0)
  if (totalBytes > MAX_PDF_FILE_BYTES) {
    throw new ApiError(
      400,
      "request_too_large",
      `Combined file size exceeds the ${Math.round(MAX_PDF_FILE_BYTES / (1024 * 1024))} MB request limit.`,
      field
    )
  }

  return files
}
