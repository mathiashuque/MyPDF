import {
  CONVERT_FROM_FORMATS,
  isConvertFromFormat,
} from "@/lib/server/pdf/convert-from-registry"
import { logOperation } from "@/lib/server/pdf/diagnostics"
import { ApiError, apiErrorResponseFromUnknown } from "@/lib/server/pdf/errors"
import { extractPdfDocument } from "@/lib/server/pdf/extract/pdfjs-extract"
import {
  contentDispositionAttachment,
  sanitizeFilename,
} from "@/lib/server/pdf/filename"
import { isRateLimited } from "@/lib/server/pdf/rate-limit"
import { extractSinglePdf } from "@/lib/server/pdf/validate-upload"

export const runtime = "nodejs"
// Keep in sync with MAX_CONVERT_FROM_DURATION_SECONDS in "@/lib/pdf/limits" —
// Next.js requires route segment config exports to be static literals.
export const maxDuration = 45

function baseFileName(fileName: string): string {
  const withoutExtension = fileName.replace(/\.pdf$/i, "")
  return sanitizeFilename(withoutExtension, "document")
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = Date.now()
  let inputBytes = 0
  try {
    if (isRateLimited(request)) {
      throw new ApiError(
        429,
        "rate_limited",
        "Too many requests. Please wait a moment and try again."
      )
    }

    const contentType = request.headers.get("content-type") ?? ""
    if (!contentType.includes("multipart/form-data")) {
      throw new ApiError(
        415,
        "invalid_content_type",
        "Request must be multipart/form-data."
      )
    }

    const formData = await request.formData()
    const file = extractSinglePdf(formData, "file")
    inputBytes = file.size

    const formatField = formData.get("format")
    if (typeof formatField !== "string" || !isConvertFromFormat(formatField)) {
      throw new ApiError(
        400,
        "invalid_format",
        `Unsupported output format. Choose one of: ${Object.keys(CONVERT_FROM_FORMATS).join(", ")}.`,
        "format"
      )
    }

    const meta = CONVERT_FROM_FORMATS[formatField]
    const bytes = new Uint8Array(await file.arrayBuffer())
    const extracted = await extractPdfDocument(bytes)
    const output = await meta.write(extracted)

    const filename = `${baseFileName(file.name)}.${meta.extension}`

    logOperation({
      operation: "convert-from",
      durationMs: Date.now() - startedAt,
      outcome: "success",
      inputBytes,
    })

    return new Response(new Uint8Array(output), {
      status: 200,
      headers: {
        "Content-Type": meta.mimeType,
        "Content-Disposition": contentDispositionAttachment(filename),
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    logOperation({
      operation: "convert-from",
      durationMs: Date.now() - startedAt,
      outcome: "error",
      code: error instanceof ApiError ? error.code : undefined,
      inputBytes,
    })
    return apiErrorResponseFromUnknown(error)
  }
}
