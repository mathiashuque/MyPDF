export type ApiErrorCode =
  | "invalid_content_type"
  | "invalid_field"
  | "missing_file"
  | "invalid_file_type"
  | "empty_file"
  | "file_too_large"
  | "too_many_files"
  | "not_enough_files"
  | "request_too_large"
  | "unreadable_pdf"
  | "page_count_exceeded"
  | "invalid_ranges"
  | "output_count_exceeded"
  | "encrypted_pdf"
  | "no_extractable_text"
  | "text_too_long"
  | "invalid_format"
  | "rate_limited"
  | "internal_error"

export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode
  readonly field?: string

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    field?: string
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.field = field
  }
}

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode
    message: string
    field?: string
  }
}

export function apiErrorResponse(error: ApiError): Response {
  const body: ApiErrorBody = {
    error: {
      code: error.code,
      message: error.message,
      ...(error.field ? { field: error.field } : {}),
    },
  }
  return Response.json(body, {
    status: error.status,
    headers: { "Cache-Control": "no-store" },
  })
}

/**
 * Maps any thrown value to a safe response. Never includes stack traces or
 * parser-internal messages for unexpected errors.
 */
export function apiErrorResponseFromUnknown(error: unknown): Response {
  if (error instanceof ApiError) {
    return apiErrorResponse(error)
  }
  return Response.json(
    {
      error: {
        code: "internal_error" satisfies ApiErrorCode,
        message: "Something went wrong while processing your request.",
      },
    } satisfies ApiErrorBody,
    { status: 500, headers: { "Cache-Control": "no-store" } }
  )
}
