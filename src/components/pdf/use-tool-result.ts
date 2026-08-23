"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/**
 * A retained tool output: the raw blob plus a stable object URL created
 * once via `URL.createObjectURL`. Kept alive after the convenience
 * auto-download so the user can re-download manually, rather than the old
 * pattern of revoking the URL immediately after a synthetic click.
 */
export type ToolResult = {
  blob: Blob
  filename: string
  size: number
  url: string
}

/**
 * Manages the lifecycle of a single retained tool result. The object URL is
 * revoked whenever it's replaced by a new result, explicitly cleared, or the
 * owning component unmounts — never left dangling.
 */
/**
 * Downloads via a detached, immediately-removed `<a>` click. Unlike the old
 * pattern this never revokes the object URL — callers own that lifecycle
 * (via `useToolResult`) so the same URL can be re-used for a manual
 * re-download later.
 */
export function triggerDownload(url: string, filename: string): void {
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export function useToolResult() {
  const [result, setResult] = useState<ToolResult | null>(null)
  const urlRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current)
        urlRef.current = null
      }
    }
  }, [])

  const setToolResult = useCallback((blob: Blob, filename: string) => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
    }
    const url = URL.createObjectURL(blob)
    urlRef.current = url
    setResult({ blob, filename, size: blob.size, url })
    return url
  }, [])

  const clearResult = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = null
    }
    setResult(null)
  }, [])

  return { result, setToolResult, clearResult }
}
