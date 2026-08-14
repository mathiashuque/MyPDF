import { formatMessage } from "@/i18n/format"

export type PageRange = {
  id: string
  from: string
  to: string
}

export type ParsedPageRange = {
  id: string
  from: number
  to: number
}

export type PageRangeValidationMessages = {
  addAnother: string
  enterBoth: string
  wholeNumbers: string
  outOfRange: string
  startAfterEnd: string
  missingRange: string
  overlap: string
}

export type PageRangeValidationResult =
  | { valid: true; ranges: ParsedPageRange[] }
  | { valid: false; errors: Map<string, string> }

/** English defaults for server-side callers that have no locale context. */
const DEFAULT_MESSAGES: PageRangeValidationMessages = {
  addAnother: "Add at least one more range to split.",
  enterBoth: "Enter both a start and end page.",
  wholeNumbers: "Page numbers must be whole numbers.",
  outOfRange: "Pages must be between 1 and {count}.",
  startAfterEnd: "Start page must not be after end page.",
  missingRange: "Pages {from}-{to} are missing from the ranges.",
  overlap: "This range overlaps with another range at page {page}.",
}

/**
 * Validates that the given ranges form an ordered, non-overlapping,
 * contiguous partition of pages 1..pageCount.
 */
export function validatePageRanges(
  ranges: PageRange[],
  pageCount: number,
  messages: PageRangeValidationMessages = DEFAULT_MESSAGES
): PageRangeValidationResult {
  const errors = new Map<string, string>()

  if (ranges.length < 2) {
    if (ranges.length === 1) {
      errors.set(ranges[0].id, messages.addAnother)
    }
    return { valid: false, errors }
  }

  const parsed: ParsedPageRange[] = []

  for (const range of ranges) {
    const from = Number(range.from)
    const to = Number(range.to)

    if (range.from.trim() === "" || range.to.trim() === "") {
      errors.set(range.id, messages.enterBoth)
      continue
    }
    if (!Number.isInteger(from) || !Number.isInteger(to)) {
      errors.set(range.id, messages.wholeNumbers)
      continue
    }
    if (from < 1 || to < 1 || from > pageCount || to > pageCount) {
      errors.set(
        range.id,
        formatMessage(messages.outOfRange, { count: pageCount })
      )
      continue
    }
    if (from > to) {
      errors.set(range.id, messages.startAfterEnd)
      continue
    }

    parsed.push({ id: range.id, from, to })
  }

  if (errors.size > 0) {
    return { valid: false, errors }
  }

  const sorted = [...parsed].sort((a, b) => a.from - b.from)

  let expectedNext = 1
  for (const range of sorted) {
    if (range.from > expectedNext) {
      errors.set(
        range.id,
        formatMessage(messages.missingRange, {
          from: expectedNext,
          to: range.from - 1,
        })
      )
      break
    }
    if (range.from < expectedNext) {
      errors.set(
        range.id,
        formatMessage(messages.overlap, { page: range.from })
      )
      break
    }
    expectedNext = range.to + 1
  }

  if (errors.size === 0 && expectedNext <= pageCount) {
    const last = sorted[sorted.length - 1]
    errors.set(
      last.id,
      formatMessage(messages.missingRange, {
        from: expectedNext,
        to: pageCount,
      })
    )
  }

  if (errors.size > 0) {
    return { valid: false, errors }
  }

  return { valid: true, ranges: parsed }
}
