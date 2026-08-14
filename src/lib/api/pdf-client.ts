import type { ConvertFromFormat } from "@/lib/pdf/convert-from-formats"
import type { PageRange } from "@/lib/validation/page-range"

export class ApiClientError extends Error {
  readonly status: number
  readonly code: string
  readonly field?: string

  constructor(status: number, code: string, message: string, field?: string) {
    super(message)
    this.name = "ApiClientError"
    this.status = status
    this.code = code
    this.field = field
  }
}

async function errorFromResponse(response: Response): Promise<ApiClientError> {
  try {
    const body: unknown = await response.json()
    if (
      body &&
      typeof body === "object" &&
      "error" in body &&
      body.error &&
      typeof body.error === "object" &&
      "message" in body.error &&
      typeof body.error.message === "string"
    ) {
      const code =
        "code" in body.error && typeof body.error.code === "string"
          ? body.error.code
          : "unknown_error"
      const field =
        "field" in body.error && typeof body.error.field === "string"
          ? body.error.field
          : undefined
      return new ApiClientError(
        response.status,
        code,
        body.error.message,
        field
      )
    }
  } catch {
    // fall through to generic error below
  }
  return new ApiClientError(
    response.status,
    "unknown_error",
    "The request failed. Please try again."
  )
}

async function postForBlob(
  url: string,
  formData: FormData,
  signal?: AbortSignal
): Promise<Blob> {
  const response = await fetch(url, { method: "POST", body: formData, signal })
  if (!response.ok) {
    throw await errorFromResponse(response)
  }
  return response.blob()
}

async function postForJson<T>(
  url: string,
  formData: FormData,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(url, { method: "POST", body: formData, signal })
  if (!response.ok) {
    throw await errorFromResponse(response)
  }
  return response.json() as Promise<T>
}

export async function mergePdfsRequest(
  files: File[],
  signal?: AbortSignal
): Promise<Blob> {
  const formData = new FormData()
  for (const file of files) {
    formData.append("files", file)
  }
  return postForBlob("/api/pdf/merge", formData, signal)
}

export async function inspectSplitPdfRequest(
  file: File,
  signal?: AbortSignal
): Promise<{ pageCount: number }> {
  const formData = new FormData()
  formData.append("file", file)
  return postForJson<{ pageCount: number }>(
    "/api/pdf/split/inspect",
    formData,
    signal
  )
}

export async function splitPdfRequest(
  file: File,
  ranges: PageRange[],
  signal?: AbortSignal
): Promise<Blob> {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("ranges", JSON.stringify(ranges))
  return postForBlob("/api/pdf/split", formData, signal)
}

export async function convertFromPdfRequest(
  file: File,
  format: ConvertFromFormat,
  signal?: AbortSignal
): Promise<Blob> {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("format", format)
  return postForBlob("/api/pdf/convert-from", formData, signal)
}
