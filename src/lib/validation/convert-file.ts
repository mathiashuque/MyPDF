import type { ConverterMeta } from "@/lib/convert/registry"

export type FileValidationResult =
  { valid: true } | { valid: false; message: string }

function matchesAccept(file: File, accept: Record<string, string[]>): boolean {
  const name = file.name.toLowerCase()
  const extensions = Object.values(accept).flat()
  const mimeTypes = Object.keys(accept)

  const extensionMatches = extensions.some((extension) =>
    name.endsWith(extension)
  )
  const mimeMatches = file.type !== "" && mimeTypes.includes(file.type)

  return extensionMatches || mimeMatches
}

/**
 * Early client-side validation before a file is handed to a format parser.
 * Extension/MIME checks only rule out obviously wrong files; the parser
 * itself is the source of truth for whether a file is actually readable.
 */
export function validateConvertFile(
  file: File,
  meta: ConverterMeta
): FileValidationResult {
  if (file.size === 0) {
    return { valid: false, message: "File is empty." }
  }
  if (file.size > meta.maxSizeBytes) {
    return {
      valid: false,
      message: `File exceeds the ${Math.round(meta.maxSizeBytes / (1024 * 1024))} MB size limit.`,
    }
  }
  if (!matchesAccept(file, meta.accept)) {
    return {
      valid: false,
      message: `File does not match the expected format for ${meta.label}.`,
    }
  }
  return { valid: true }
}
