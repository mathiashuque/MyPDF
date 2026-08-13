"use client"

import { useCallback, useId, useMemo, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { Loader2, Plus, UploadCloud, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  ApiClientError,
  inspectSplitPdfRequest,
  splitPdfRequest,
} from "@/lib/api/pdf-client"
import { cn, formatFileSize } from "@/lib/utils"
import {
  MAX_PDF_FILE_SIZE_BYTES,
  PDF_MIME_TYPE,
  validatePdfFile,
} from "@/lib/validation/pdf-file"
import { validatePageRanges, type PageRange } from "@/lib/validation/page-range"

type SplitStatus = "idle" | "ready" | "processing" | "success" | "error"

function createRangeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `range-${Math.random()}`
}

function baseFileName(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".")
  return lastDot > 0 ? fileName.slice(0, lastDot) : fileName
}

export function SplitPdfWorkspace() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState<number | null>(null)
  const [ranges, setRanges] = useState<PageRange[]>([])
  const [status, setStatus] = useState<SplitStatus>("idle")
  const [fileErrors, setFileErrors] = useState<string[]>([])
  const rangesHeadingId = useId()

  const resetForNewFile = useCallback(async (nextFile: File) => {
    setFile(nextFile)
    setPageCount(null)
    setRanges([])
    setFileErrors([])
    setStatus("idle")

    try {
      const { pageCount: count } = await inspectSplitPdfRequest(nextFile)
      setPageCount(count)
      setRanges([{ id: createRangeId(), from: "1", to: String(count) }])
      setStatus("ready")
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "The PDF could not be read."
      setFileErrors([message])
      setStatus("error")
    }
  }, [])

  const onDrop = useCallback(
    (acceptedFiles: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        const reason = rejections[0].errors[0]?.message ?? "File was rejected."
        setFileErrors([`"${rejections[0].file.name}": ${reason}`])
        setStatus("error")
        return
      }

      const nextFile = acceptedFiles[0]
      if (!nextFile) return

      const result = validatePdfFile(nextFile)
      if (!result.valid) {
        setFile(nextFile)
        setPageCount(null)
        setRanges([])
        setFileErrors([`"${nextFile.name}": ${result.message}`])
        setStatus("error")
        return
      }

      void resetForNewFile(nextFile)
    },
    [resetForNewFile]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { [PDF_MIME_TYPE]: [".pdf"] },
    maxSize: MAX_PDF_FILE_SIZE_BYTES,
    multiple: false,
  })

  const removeFile = useCallback(() => {
    setFile(null)
    setPageCount(null)
    setRanges([])
    setFileErrors([])
    setStatus("idle")
  }, [])

  const updateRange = useCallback(
    (id: string, field: "from" | "to", value: string) => {
      setRanges((current) =>
        current.map((range) =>
          range.id === id ? { ...range, [field]: value } : range
        )
      )
      setStatus((current) => (current === "error" ? "ready" : current))
    },
    []
  )

  const removeRange = useCallback((id: string) => {
    setRanges((current) => current.filter((range) => range.id !== id))
    setStatus((current) => (current === "error" ? "ready" : current))
  }, [])

  const splittableRangeId = useMemo(() => {
    for (const range of ranges) {
      const from = Number(range.from)
      const to = Number(range.to)
      if (Number.isInteger(from) && Number.isInteger(to) && to - from >= 1) {
        return range.id
      }
    }
    return null
  }, [ranges])

  const addRange = useCallback(() => {
    if (!splittableRangeId) return

    setRanges((current) => {
      const index = current.findIndex((r) => r.id === splittableRangeId)
      if (index === -1) return current
      const target = current[index]
      const from = Number(target.from)
      const to = Number(target.to)
      const mid = from + Math.floor((to - from) / 2)

      const first: PageRange = {
        id: target.id,
        from: String(from),
        to: String(mid),
      }
      const second: PageRange = {
        id: createRangeId(),
        from: String(mid + 1),
        to: String(to),
      }

      const next = [...current]
      next.splice(index, 1, first, second)
      return next
    })
    setStatus((current) => (current === "error" ? "ready" : current))
  }, [splittableRangeId])

  const validation = useMemo(() => {
    if (pageCount === null) return null
    return validatePageRanges(ranges, pageCount)
  }, [ranges, pageCount])

  const canSplit =
    file !== null &&
    pageCount !== null &&
    validation !== null &&
    validation.valid &&
    status !== "processing"

  const handleSplit = useCallback(async () => {
    if (!file || !validation || !validation.valid || status === "processing")
      return

    setStatus("processing")
    setFileErrors([])

    try {
      const blob = await splitPdfRequest(file, ranges)
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${baseFileName(file.name)}-split.zip`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      setStatus("success")
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "The PDF could not be split. Please check the selected file."
      setFileErrors([message])
      setStatus("error")
    }
  }, [file, ranges, validation, status])

  const statusMessage = useMemo(() => {
    switch (status) {
      case "processing":
        return "Splitting your PDF…"
      case "success":
        return "Your split PDFs have been downloaded as a ZIP archive."
      case "error":
        return "Fix the errors below and try again."
      default:
        return null
    }
  }, [status])

  return (
    <div className="flex flex-col gap-6">
      {!file ? (
        <div
          {...getRootProps({
            className: cn(
              "flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border p-10 text-center transition-colors",
              "hover:border-primary/60 hover:bg-muted/40",
              "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              isDragActive && "border-primary bg-muted/40"
            ),
          })}
        >
          <input {...getInputProps()} aria-label="Select a PDF file to split" />
          <UploadCloud className="text-muted-foreground size-8" aria-hidden />
          <p className="text-sm font-medium">
            Drag and drop a PDF file here, or click to browse
          </p>
          <p className="text-muted-foreground text-xs">
            PDF files only, up to{" "}
            {Math.round(MAX_PDF_FILE_SIZE_BYTES / (1024 * 1024))} MB.
          </p>
        </div>
      ) : (
        <div className="border-border flex items-center gap-3 rounded-lg border p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-muted-foreground text-xs">
              {formatFileSize(file.size)}
              {pageCount !== null &&
                ` · ${pageCount} page${pageCount === 1 ? "" : "s"}`}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={removeFile}
            aria-label={`Remove ${file.name}`}
          >
            <X />
          </Button>
        </div>
      )}

      {pageCount !== null && ranges.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id={rangesHeadingId} className="text-sm font-medium">
              Page ranges
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addRange}
              disabled={!splittableRangeId}
              title={
                splittableRangeId
                  ? undefined
                  : "Every range is a single page — no range can be split further."
              }
            >
              <Plus /> Add range
            </Button>
          </div>

          <ul aria-labelledby={rangesHeadingId} className="flex flex-col gap-2">
            {ranges.map((range, index) => {
              const rangeError = validation?.valid
                ? undefined
                : validation?.errors.get(range.id)
              const fromId = `range-${range.id}-from`
              const toId = `range-${range.id}-to`
              const errorId = `range-${range.id}-error`

              return (
                <li
                  key={range.id}
                  className="border-border flex flex-col gap-2 rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground w-16 shrink-0 text-xs font-medium">
                      Range {index + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <label htmlFor={fromId} className="text-xs font-medium">
                        From page
                      </label>
                      <input
                        id={fromId}
                        type="number"
                        min={1}
                        max={pageCount}
                        value={range.from}
                        onChange={(event) =>
                          updateRange(range.id, "from", event.target.value)
                        }
                        aria-invalid={rangeError ? true : undefined}
                        aria-describedby={rangeError ? errorId : undefined}
                        className="border-border focus-visible:border-ring focus-visible:ring-ring/50 w-20 rounded-md border bg-transparent px-2 py-1 text-sm outline-none focus-visible:ring-3"
                      />
                      <label htmlFor={toId} className="text-xs font-medium">
                        To page
                      </label>
                      <input
                        id={toId}
                        type="number"
                        min={1}
                        max={pageCount}
                        value={range.to}
                        onChange={(event) =>
                          updateRange(range.id, "to", event.target.value)
                        }
                        aria-invalid={rangeError ? true : undefined}
                        aria-describedby={rangeError ? errorId : undefined}
                        className="border-border focus-visible:border-ring focus-visible:ring-ring/50 w-20 rounded-md border bg-transparent px-2 py-1 text-sm outline-none focus-visible:ring-3"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="ml-auto"
                      onClick={() => removeRange(range.id)}
                      aria-label={`Remove range ${index + 1}`}
                    >
                      <X />
                    </Button>
                  </div>
                  {rangeError && (
                    <p
                      id={errorId}
                      role="alert"
                      className="text-destructive text-xs"
                    >
                      {rangeError}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {fileErrors.length > 0 && (
        <div
          role="alert"
          className="border-destructive/40 bg-destructive/10 text-destructive flex flex-col gap-1 rounded-lg border p-3 text-sm"
        >
          {fileErrors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button type="button" onClick={handleSplit} disabled={!canSplit}>
          {status === "processing" && (
            <Loader2 className="animate-spin" aria-hidden />
          )}
          Split PDF
        </Button>
        <p
          role="status"
          aria-live="polite"
          className="text-muted-foreground text-sm"
        >
          {statusMessage}
        </p>
      </div>
    </div>
  )
}
