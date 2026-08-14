"use client"

import { useCallback, useId, useMemo, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { ArrowDown, ArrowUp, Loader2, UploadCloud, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { formatMessage } from "@/i18n/format"
import type {
  MergeWorkspaceCopy,
  ValidationDictionary,
} from "@/i18n/dictionaries/types"
import { ApiClientError, mergePdfsRequest } from "@/lib/api/pdf-client"
import { cn, formatFileSize } from "@/lib/utils"
import {
  MAX_PDF_FILE_SIZE_BYTES,
  PDF_MIME_TYPE,
  validatePdfFile,
} from "@/lib/validation/pdf-file"

type MergeStatus = "idle" | "ready" | "processing" | "success" | "error"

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
  dict,
  validation,
}: {
  dict: MergeWorkspaceCopy
  validation: ValidationDictionary
}) {
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([])
  const [status, setStatus] = useState<MergeStatus>("idle")
  const [errors, setErrors] = useState<string[]>([])
  const listHeadingId = useId()

  const canMerge = selectedFiles.length >= 2 && status !== "processing"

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
    if (selectedFiles.length < 2 || status === "processing") return

    setStatus("processing")
    setErrors([])

    try {
      const blob = await mergePdfsRequest(
        selectedFiles.map((entry) => entry.file)
      )
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = "merged.pdf"
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      setStatus("success")
    } catch (error) {
      const message =
        error instanceof ApiClientError ? error.message : dict.errorFallback
      setErrors([message])
      setStatus("error")
    }
  }, [selectedFiles, status, dict.errorFallback])

  const statusMessage = useMemo(() => {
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
  }, [status, dict])

  return (
    <div className="flex flex-col gap-6">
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
        <input {...getInputProps()} aria-label={dict.dropzoneLabel} />
        <UploadCloud className="text-muted-foreground size-8" aria-hidden />
        <p className="text-sm font-medium">{dict.dropzonePrompt}</p>
        <p className="text-muted-foreground text-xs">
          {formatMessage(dict.dropzoneHint, {
            size: Math.round(MAX_PDF_FILE_SIZE_BYTES / (1024 * 1024)),
          })}
        </p>
      </div>

      {selectedFiles.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 id={listHeadingId} className="text-sm font-medium">
            {formatMessage(dict.mergeOrderHeading, {
              count: selectedFiles.length,
              plural: selectedFiles.length === 1 ? "" : "s",
            })}
          </h2>
          <ul aria-labelledby={listHeadingId} className="flex flex-col gap-2">
            {selectedFiles.map((entry, index) => (
              <li
                key={entry.id}
                className="border-border flex items-center gap-3 rounded-lg border p-3"
              >
                <span
                  className="bg-muted text-muted-foreground flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium"
                  aria-hidden
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {entry.file.name}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {formatFileSize(entry.file.size)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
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
                    onClick={() => removeFile(entry.id)}
                    aria-label={formatMessage(dict.removeFileAria, {
                      name: entry.file.name,
                    })}
                  >
                    <X />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {errors.length > 0 && (
        <div
          role="alert"
          className="border-destructive/40 bg-destructive/10 text-destructive flex flex-col gap-1 rounded-lg border p-3 text-sm"
        >
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button type="button" onClick={handleMerge} disabled={!canMerge}>
          {status === "processing" && (
            <Loader2 className="animate-spin" aria-hidden />
          )}
          {dict.mergeButton}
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
