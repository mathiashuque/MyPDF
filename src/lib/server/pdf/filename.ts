/**
 * Sanitizes an untrusted, user-supplied filename for safe use in a
 * Content-Disposition header or a ZIP entry name. Strips path separators,
 * control characters, and quotes; never used as a filesystem path.
 */
export function sanitizeFilename(name: string, fallback = "file"): string {
  const withoutPath = name.split(/[/\\]/).pop() ?? name
  const stripped = withoutPath.replace(/[\x00-\x1f\x7f"]/g, "").trim()
  const safe = stripped.replace(/[^\w.\- ]+/g, "_").slice(0, 150)
  return safe.length > 0 ? safe : fallback
}

export function contentDispositionAttachment(filename: string): string {
  const safe = sanitizeFilename(filename, "download")
  const asciiFallback = safe.replace(/[^\x20-\x7e]/g, "_")
  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(safe)}`
}
