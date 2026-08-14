import type { ApiErrorDictionary } from "@/i18n/dictionaries/types"
import { ApiClientError } from "@/lib/api/pdf-client"

/**
 * Resolves a caught error to localized copy. Never returns the raw
 * server-authored `error.message` — that's always English, so an `/es`
 * user would otherwise see English text inside an otherwise localized
 * page. Unknown/unmapped codes fall back to the tool's generic
 * `errorFallback` copy.
 */
export function getApiErrorMessage(
  error: unknown,
  apiErrors: ApiErrorDictionary,
  fallback: string
): string {
  if (error instanceof ApiClientError && error.code in apiErrors) {
    return apiErrors[error.code as keyof ApiErrorDictionary]
  }
  return fallback
}
