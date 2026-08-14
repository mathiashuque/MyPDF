import type { ApiErrorCode } from "@/lib/server/pdf/errors"

/**
 * Privacy-safe operational diagnostics. Never pass filenames, form data,
 * extracted text, document bytes, or stack traces here — only counts and
 * outcome metadata that would be safe in a shared log stream.
 */
type OperationLog = {
  operation: "merge" | "split" | "convert-from"
  durationMs: number
  outcome: "success" | "error"
  code?: ApiErrorCode
  inputBytes?: number
  pageCount?: number
}

export function logOperation(entry: OperationLog): void {
  console.log(
    JSON.stringify({
      at: new Date().toISOString(),
      ...entry,
    })
  )
}
