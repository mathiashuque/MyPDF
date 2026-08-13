import { ApiError, apiErrorResponseFromUnknown } from "@/lib/server/pdf/errors"
import { isRateLimited } from "@/lib/server/pdf/rate-limit"
import { getPdfPageCount } from "@/lib/server/pdf/split"
import { extractSinglePdf } from "@/lib/server/pdf/validate-upload"

export const runtime = "nodejs"
// Keep in sync with MAX_DURATION_SECONDS in "@/lib/pdf/limits" — Next.js
// requires route segment config exports to be static literals.
export const maxDuration = 30

export async function POST(request: Request): Promise<Response> {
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
    const pageCount = await getPdfPageCount(file)

    return Response.json(
      { pageCount },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    return apiErrorResponseFromUnknown(error)
  }
}
