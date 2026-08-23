"use client"

import { useCallback, useId, useMemo, useRef, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { AnimatePresence, motion } from "motion/react"
import { ArrowDown, ArrowUp, X } from "lucide-react"

import { disclosure } from "@/components/motion/variants"
import {
  ActionBar,
  AlertPanel,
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
  MergeWorkspaceCopy,
  ValidationDictionary,
  WorkspaceCommon,
} from "@/i18n/dictionaries/types"
import { mergePdfsRequest } from "@/lib/api/pdf-client"
import { MAX_MERGE_FILES, MAX_REQUEST_BYTES } from "@/lib/pdf/limits"
import { cn, formatFileSize } from "@/lib/utils"
import {
  MAX_PDF_FILE_SIZE_BYTES,
  PDF_MIME_TYPE,
  validatePdfFile,
} from "@/lib/validation/pdf-file"

type SelectedFile = {
  id: string
  file: File
}

function createFileId(file: File): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`
}

export function MergePdfWorkspace({
  lang,
  dict,
  validation,
  apiErrors,
  workspaceCommon,
}: {
  lang: Locale
  dict: MergeWorkspaceCopy
  validation: ValidationDictionary
  apiErrors: ApiErrorDictionary
  workspaceCommon: WorkspaceCommon
}) {
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([])
  const [status, setStatus] = useState<WorkspaceStatus>("idle")
  const [errors, setErrors] = useState<string[]>([])
  const [cancelled, setCancelled] = useState(false)
  const listHeadingId = useId()
  const abortControllerRef = useRef<AbortController | null>(null)
  const { result, setToolResult, clearResult } = useToolResult()

  const combinedBytes = useMemo(
    () => selectedFiles.reduce((total, entry) => total + entry.file.size, 0),
    [selectedFiles]
  )
  const overCombinedLimit = combinedBytes > MAX_REQUEST_BYTES

  const canMerge =
    selectedFiles.length >= 2 && status !== "processing" && !overCombinedLimit

  const addFiles = useCallback(
    (incomingFiles: File[], rejections: FileRejection[]) => {
      const validationErrors: string[] = []
      const validFiles: SelectedFile[] = []

      for (const file of incomingFiles) {
        const result = validatePdfFile(file, validation.pdfFile)
        if (result.valid) {
          validFiles.push({ id: createFileId(file), file })
        } else {
          validationErrors.push(`"${file.name}": ${result.message}`)
        }
      }

      for (const rejection of rejections) {
        const reason =
          rejection.errors[0]?.message ?? validation.dropzoneRejected
        validationErrors.push(`"${rejection.file.name}": ${reason}`)
      }

      if (validFiles.length > 0) {
        setSelectedFiles((current) => [...current, ...validFiles])
        setStatus((current) => (current === "error" ? "ready" : current))
      }
      setErrors(validationErrors)
      setStatus((current) =>
        current === "idle" || current === "success" ? "ready" : current
      )
    },
    [validation]
  )

  const onDrop = useCallback(
    (acceptedFiles: File[], rejections: FileRejection[]) => {
      addFiles(acceptedFiles, rejections)
    },
    [addFiles]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { [PDF_MIME_TYPE]: [".pdf"] },
    maxSize: MAX_PDF_FILE_SIZE_BYTES,
    multiple: true,
  })

  const removeFile = useCallback((id: string) => {
    setSelectedFiles((current) => current.filter((entry) => entry.id !== id))
  }, [])

  const moveFile = useCallback((id: string, direction: -1 | 1) => {
    setSelectedFiles((current) => {
      const index = current.findIndex((entry) => entry.id === id)
      const targetIndex = index + direction
      if (index === -1 || targetIndex < 0 || targetIndex >= current.length) {
        return current
      }
      const next = [...current]
      const [entry] = next.splice(index, 1)
      next.splice(targetIndex, 0, entry)
      return next
    })
  }, [])

  const handleMerge = useCallback(async () => {
    if (
      selectedFiles.length < 2 ||
      status === "processing" ||
      overCombinedLimit
    )
      return

    setStatus("processing")
    setErrors([])
    setCancelled(false)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const blob = await mergePdfsRequest(
        selectedFiles.map((entry) => entry.file),
        controller.signal
      )
      const filename = "merged.pdf"
      const url = setToolResult(blob, filename)
      triggerDownload(url, filename)
      setStatus("success")
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setCancelled(true)
        setStatus(selectedFiles.length >= 2 ? "ready" : "idle")
      } else {
        setErrors([getApiErrorMessage(error, apiErrors, dict.errorFallback)])
        setStatus("error")
      }
    } finally {
      abortControllerRef.current = null
    }
  }, [
    selectedFiles,
    status,
    overCombinedLimit,
    dict.errorFallback,
    apiErrors,
    setToolResult,
  ])

  const handleCancel = useCallback(() => {
    abortControllerRef.current?.abort()
  }, [])

  const handleProcessAnother = useCallback(() => {
    setSelectedFiles([])
    setErrors([])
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

      <AnimatePresence initial={false}>
        {selectedFiles.length > 0 && (
          <motion.div
            layout
            variants={disclosure}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex flex-col gap-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionLabel id={listHeadingId}>
                {formatMessage(dict.mergeOrderHeading, {
                  count: selectedFiles.length,
                  plural: selectedFiles.length === 1 ? "" : "s",
                })}
              </SectionLabel>
              <p
                className={cn(
                  "text-xs font-medium",
                  overCombinedLimit
                    ? "text-destructive"
                    : "text-muted-foreground"
                )}
              >
                {formatMessage(dict.combinedSizeUsage, {
                  used: formatFileSize(combinedBytes),
                  max: formatFileSize(MAX_REQUEST_BYTES),
                })}
              </p>
            </div>
            <ul
              aria-labelledby={listHeadingId}
              className="flex flex-col gap-2.5"
            >
              <AnimatePresence initial={false} mode="popLayout">
                {selectedFiles.map((entry, index) => (
                  <FileCard
                    key={entry.id}
                    as="li"
                    index={index + 1}
                    name={entry.file.name}
                    meta={formatFileSize(entry.file.size)}
                    actions={
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={index === 0}
                          onClick={() => moveFile(entry.id, -1)}
                          aria-label={formatMessage(dict.moveUp, {
                            name: entry.file.name,
                          })}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={index === selectedFiles.length - 1}
                          onClick={() => moveFile(entry.id, 1)}
                          aria-label={formatMessage(dict.moveDown, {
                            name: entry.file.name,
                          })}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => removeFile(entry.id)}
                          aria-label={formatMessage(dict.removeFileAria, {
                            name: entry.file.name,
                          })}
                        >
                          <X />
                        </Button>
                      </>
                    }
                  />
                ))}
              </AnimatePresence>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <AlertPanel
        messages={
          overCombinedLimit
            ? [
                ...errors,
                formatMessage(dict.combinedSizeExceeded, {
                  used: formatFileSize(combinedBytes),
                  max: formatFileSize(MAX_REQUEST_BYTES),
                }),
              ]
            : errors
        }
      />

      <LimitsNote
        heading={workspaceCommon.limits.heading}
        items={[
          formatMessage(workspaceCommon.limits.maxFileSize, {
            size: formatFileSize(MAX_PDF_FILE_SIZE_BYTES),
          }),
          formatMessage(workspaceCommon.limits.maxCombinedSize, {
            size: formatFileSize(MAX_REQUEST_BYTES),
          }),
          formatMessage(workspaceCommon.limits.maxFiles, {
            count: MAX_MERGE_FILES,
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
            onClick={handleMerge}
            disabled={!canMerge}
          >
            {dict.mergeButton}
          </Button>
        )}
      </ActionBar>
    </div>
  )
}
