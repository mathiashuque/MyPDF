"use client"

import { useCallback, useId, useMemo, useRef, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { AnimatePresence, motion } from "motion/react"
import { Plus, X } from "lucide-react"

import {
  baseTransition,
  disclosure,
  listItem,
} from "@/components/motion/variants"
import {
  ActionBar,
  AlertPanel,
  controlClassName,
  DropSurface,
  FileCard,
  FilesHandlingLink,
  LimitsNote,
  ResultPanel,
  SectionLabel,
  type WorkspaceStatus,
} from "@/components/pdf/workspace-ui"
import {
  triggerDownload,
  useToolResult,
} from "@/components/pdf/use-tool-result"
import { Button } from "@/components/ui/button"
import { getApiErrorMessage } from "@/i18n/api-error-message"
import type { Locale } from "@/i18n/config"
import { formatMessage } from "@/i18n/format"
import type {
  ApiErrorDictionary,
  SplitWorkspaceCopy,
  ValidationDictionary,
  WorkspaceCommon,
} from "@/i18n/dictionaries/types"
import { inspectSplitPdfRequest, splitPdfRequest } from "@/lib/api/pdf-client"
import { MAX_PDF_PAGE_COUNT, MAX_SPLIT_RANGES } from "@/lib/pdf/limits"
import { cn, formatFileSize } from "@/lib/utils"
import {
  MAX_PDF_FILE_SIZE_BYTES,
  PDF_MIME_TYPE,
  validatePdfFile,
} from "@/lib/validation/pdf-file"
import { validatePageRanges, type PageRange } from "@/lib/validation/page-range"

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

const numberInputClassName = cn(
  controlClassName,
  "w-20 text-center tabular-nums"
)

export function SplitPdfWorkspace({
  lang,
  dict,
  validation,
  apiErrors,
  workspaceCommon,
}: {
  lang: Locale
  dict: SplitWorkspaceCopy
  validation: ValidationDictionary
  apiErrors: ApiErrorDictionary
  workspaceCommon: WorkspaceCommon
}) {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState<number | null>(null)
  const [ranges, setRanges] = useState<PageRange[]>([])
  const [status, setStatus] = useState<WorkspaceStatus>("idle")
  const [fileErrors, setFileErrors] = useState<string[]>([])
  const [cancelled, setCancelled] = useState(false)
  const rangesHeadingId = useId()
  const abortControllerRef = useRef<AbortController | null>(null)
  const { result, setToolResult, clearResult } = useToolResult()

  const resetForNewFile = useCallback(
    async (nextFile: File) => {
      setFile(nextFile)
      setPageCount(null)
      setRanges([])
      setFileErrors([])
      setCancelled(false)
      clearResult()
      setStatus("idle")

      try {
        const { pageCount: count } = await inspectSplitPdfRequest(nextFile)
        setPageCount(count)
        setRanges([{ id: createRangeId(), from: "1", to: String(count) }])
        setStatus("ready")
      } catch (error) {
        setFileErrors([getApiErrorMessage(error, apiErrors, dict.readFallback)])
        setStatus("error")
      }
    },
    [dict.readFallback, apiErrors, clearResult]
  )

  const onDrop = useCallback(
    (acceptedFiles: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        const reason =
          rejections[0].errors[0]?.message ?? validation.dropzoneRejected
        setFileErrors([`"${rejections[0].file.name}": ${reason}`])
        setStatus("error")
        return
      }

      const nextFile = acceptedFiles[0]
      if (!nextFile) return

      const result = validatePdfFile(nextFile, validation.pdfFile)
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
    [resetForNewFile, validation]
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
    setCancelled(false)
    clearResult()
    setStatus("idle")
  }, [clearResult])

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
    if (ranges.length >= MAX_SPLIT_RANGES) return null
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

  const validationResult = useMemo(() => {
    if (pageCount === null) return null
    return validatePageRanges(ranges, pageCount, validation.pageRange)
  }, [ranges, pageCount, validation.pageRange])

  const canSplit =
    file !== null &&
    pageCount !== null &&
    validationResult !== null &&
    validationResult.valid &&
    status !== "processing"

  const handleSplit = useCallback(async () => {
    if (
      !file ||
      !validationResult ||
      !validationResult.valid ||
      status === "processing"
    )
      return

    setStatus("processing")
    setFileErrors([])
    setCancelled(false)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const blob = await splitPdfRequest(file, ranges, controller.signal)
      const filename = `${baseFileName(file.name)}-split.zip`
      const url = setToolResult(blob, filename)
      triggerDownload(url, filename)
      setStatus("success")
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setCancelled(true)
        setStatus("ready")
      } else {
        setFileErrors([
          getApiErrorMessage(error, apiErrors, dict.errorFallback),
        ])
        setStatus("error")
      }
    } finally {
      abortControllerRef.current = null
    }
  }, [
    file,
    ranges,
    validationResult,
    status,
    dict.errorFallback,
    apiErrors,
    setToolResult,
  ])

  const handleCancel = useCallback(() => {
    abortControllerRef.current?.abort()
  }, [])

  const handleProcessAnother = useCallback(() => {
    setFile(null)
    setPageCount(null)
    setRanges([])
    setFileErrors([])
    setCancelled(false)
    clearResult()
    setStatus("idle")
  }, [clearResult])

  const statusMessage = useMemo(() => {
    if (cancelled) return workspaceCommon.result.statusCancelled
    switch (status) {
      case "processing":
        return dict.statusProcessing
      case "success":
        return dict.statusSuccess
      case "error":
        return dict.statusError
      default:
        return null
    }
  }, [status, dict, cancelled, workspaceCommon])

  return (
    <div className="flex flex-col gap-5">
      <AnimatePresence initial={false} mode="popLayout">
        {!file ? (
          <motion.div
            key="dropzone"
            variants={disclosure}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={baseTransition}
          >
            <DropSurface
              rootProps={getRootProps()}
              inputProps={getInputProps()}
              inputLabel={dict.dropzoneLabel}
              prompt={dict.dropzonePrompt}
              hint={formatMessage(dict.dropzoneHint, {
                size: Math.round(MAX_PDF_FILE_SIZE_BYTES / (1024 * 1024)),
              })}
              isDragActive={isDragActive}
            />
          </motion.div>
        ) : (
          <FileCard
            key="file"
            name={file.name}
            meta={
              <>
                {formatFileSize(file.size)}
                {pageCount !== null &&
                  formatMessage(dict.pageCountSuffix, {
                    count: pageCount,
                    plural: pageCount === 1 ? "" : "s",
                  })}
              </>
            }
            actions={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="hover:bg-destructive/10 hover:text-destructive"
                onClick={removeFile}
                aria-label={formatMessage(dict.removeFileAria, {
                  name: file.name,
                })}
              >
                <X />
              </Button>
            }
          />
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {pageCount !== null && ranges.length > 0 && (
          <motion.div
            layout
            variants={disclosure}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={baseTransition}
            className="flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <SectionLabel id={rangesHeadingId}>
                {dict.pageRangesHeading}
              </SectionLabel>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addRange}
                disabled={!splittableRangeId}
                title={
                  splittableRangeId ? undefined : dict.addRangeDisabledHint
                }
              >
                <Plus /> {dict.addRangeButton}
              </Button>
            </div>

            <ul
              aria-labelledby={rangesHeadingId}
              className="flex flex-col gap-2.5"
            >
              <AnimatePresence initial={false} mode="popLayout">
                {ranges.map((range, index) => {
                  const rangeError = validationResult?.valid
                    ? undefined
                    : validationResult?.errors.get(range.id)
                  const fromId = `range-${range.id}-from`
                  const toId = `range-${range.id}-to`
                  const errorId = `range-${range.id}-error`

                  return (
                    <motion.li
                      key={range.id}
                      layout
                      variants={listItem}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      transition={baseTransition}
                      className={cn(
                        "bg-surface-raised shadow-card flex flex-col gap-3 rounded-xl border p-3 transition-colors",
                        rangeError ? "border-destructive/45" : "border-border"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="bg-tool-soft text-tool rounded-md px-2 py-0.5 text-xs font-semibold">
                          {formatMessage(dict.rangeLabel, { index: index + 1 })}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => removeRange(range.id)}
                          aria-label={formatMessage(dict.removeRangeAria, {
                            index: index + 1,
                          })}
                        >
                          <X />
                        </Button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={fromId}
                            className="text-muted-foreground text-xs font-medium"
                          >
                            {dict.fromPageLabel}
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
                            className={numberInputClassName}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={toId}
                            className="text-muted-foreground text-xs font-medium"
                          >
                            {dict.toPageLabel}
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
                            className={numberInputClassName}
                          />
                        </div>
                      </div>

                      <AnimatePresence initial={false}>
                        {rangeError && (
                          <motion.p
                            id={errorId}
                            role="alert"
                            variants={disclosure}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={baseTransition}
                            className="text-destructive text-xs"
                          >
                            {rangeError}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <AlertPanel messages={fileErrors} />

      <LimitsNote
        heading={workspaceCommon.limits.heading}
        items={[
          formatMessage(workspaceCommon.limits.maxFileSize, {
            size: formatFileSize(MAX_PDF_FILE_SIZE_BYTES),
          }),
          formatMessage(workspaceCommon.limits.maxPages, {
            count: MAX_PDF_PAGE_COUNT,
          }),
          formatMessage(workspaceCommon.limits.maxRanges, {
            count: MAX_SPLIT_RANGES,
          }),
        ]}
      />
      <FilesHandlingLink
        lang={lang}
        label={workspaceCommon.filesHandlingLink}
      />

      <AnimatePresence initial={false}>
        {result && (
          <ResultPanel
            copy={workspaceCommon.result}
            filename={result.filename}
            formattedSize={formatFileSize(result.size)}
            onDownload={() => triggerDownload(result.url, result.filename)}
            onClear={clearResult}
            onProcessAnother={handleProcessAnother}
          />
        )}
      </AnimatePresence>

      <ActionBar status={status} message={statusMessage}>
        {status === "processing" ? (
          <Button type="button" variant="outline" onClick={handleCancel}>
            {workspaceCommon.result.cancelButton}
          </Button>
        ) : (
          <Button
            type="button"
            variant="tool"
            onClick={handleSplit}
            disabled={!canSplit}
          >
            {dict.splitButton}
          </Button>
        )}
      </ActionBar>
    </div>
  )
}
