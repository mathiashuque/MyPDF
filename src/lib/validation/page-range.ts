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

export type PageRangeValidationResult =
  | { valid: true; ranges: ParsedPageRange[] }
  | { valid: false; errors: Map<string, string> }

/**
 * Validates that the given ranges form an ordered, non-overlapping,
 * contiguous partition of pages 1..pageCount.
 */
export function validatePageRanges(
  ranges: PageRange[],
  pageCount: number
): PageRangeValidationResult {
  const errors = new Map<string, string>()

  if (ranges.length < 2) {
    if (ranges.length === 1) {
      errors.set(ranges[0].id, "Add at least one more range to split.")
    }
    return { valid: false, errors }
  }

  const parsed: ParsedPageRange[] = []

  for (const range of ranges) {
    const from = Number(range.from)
    const to = Number(range.to)

    if (range.from.trim() === "" || range.to.trim() === "") {
      errors.set(range.id, "Enter both a start and end page.")
      continue
    }
    if (!Number.isInteger(from) || !Number.isInteger(to)) {
      errors.set(range.id, "Page numbers must be whole numbers.")
      continue
    }
    if (from < 1 || to < 1 || from > pageCount || to > pageCount) {
      errors.set(range.id, `Pages must be between 1 and ${pageCount}.`)
      continue
    }
    if (from > to) {
      errors.set(range.id, "Start page must not be after end page.")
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
        `Pages ${expectedNext}-${range.from - 1} are missing from the ranges.`
      )
      break
    }
    if (range.from < expectedNext) {
      errors.set(
        range.id,
        `This range overlaps with another range at page ${range.from}.`
      )
      break
    }
    expectedNext = range.to + 1
  }

  if (errors.size === 0 && expectedNext <= pageCount) {
    const last = sorted[sorted.length - 1]
    errors.set(
      last.id,
      `Pages ${expectedNext}-${pageCount} are missing from the ranges.`
    )
  }

  if (errors.size > 0) {
    return { valid: false, errors }
  }

  return { valid: true, ranges: parsed }
}
