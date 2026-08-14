"use client"

import { useCallback, useId, useMemo, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { Loader2, UploadCloud, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { formatMessage } from "@/i18n/format"
import type {
  ConvertFromFormatCopy,
  ConvertFromWorkspaceCopy,
  ValidationDictionary,
} from "@/i18n/dictionaries/types"
import { ApiClientError, convertFromPdfRequest } from "@/lib/api/pdf-client"
import {
  CONVERT_FROM_FORMAT_META,
  CONVERT_FROM_FORMAT_ORDER,
  type ConvertFromFormat,
} from "@/lib/pdf/convert-from-formats"
import { cn, formatFileSize } from "@/lib/utils"
import {
  MAX_PDF_FILE_SIZE_BYTES,
  PDF_MIME_TYPE,
  validatePdfFile,
} from "@/lib/validation/pdf-file"

type Status = "idle" | "ready" | "processing" | "success" | "error"

function baseFileName(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".")
  return lastDot > 0 ? fileName.slice(0, lastDot) : fileName
}

export function ConvertFromPdfWorkspace({
  dict,
  formats,
  validation,
}: {
  dict: ConvertFromWorkspaceCopy
  formats: Record<ConvertFromFormat, ConvertFromFormatCopy>
  validation: ValidationDictionary
}) {
  const [file, setFile] = useState<File | null>(null)
  const [format, setFormat] = useState<ConvertFromFormat>("docx")
  const [status, setStatus] = useState<Status>("idle")
  const [errors, setErrors] = useState<string[]>([])
  const formatHeadingId = useId()

  const onDrop = useCallback(
    (acceptedFiles: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        const reason =
          rejections[0].errors[0]?.message ?? validation.dropzoneRejected
        setErrors([`"${rejections[0].file.name}": ${reason}`])
        setStatus("error")
        return
      }

      const nextFile = acceptedFiles[0]
      if (!nextFile) return

      const result = validatePdfFile(nextFile, validation.pdfFile)
      if (!result.valid) {
        setFile(nextFile)
        setErrors([`"${nextFile.name}": ${result.message}`])
        setStatus("error")
        return
      }

      setFile(nextFile)
      setErrors([])
      setStatus("ready")
    },
    [validation]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { [PDF_MIME_TYPE]: [".pdf"] },
    maxSize: MAX_PDF_FILE_SIZE_BYTES,
    multiple: false,
  })

  const removeFile = useCallback(() => {
    setFile(null)
    setErrors([])
    setStatus("idle")
  }, [])

  const canConvert = file !== null && status !== "processing"

  const handleConvert = useCallback(async () => {
    if (!file || status === "processing") return

    setStatus("processing")
    setErrors([])

    try {
      const blob = await convertFromPdfRequest(file, format)
      const meta = CONVERT_FROM_FORMAT_META[format]
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${baseFileName(file.name)}.${meta.extension}`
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
  }, [file, format, status, dict.errorFallback])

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
          <input {...getInputProps()} aria-label={dict.dropzoneLabel} />
          <UploadCloud className="text-muted-foreground size-8" aria-hidden />
          <p className="text-sm font-medium">{dict.dropzonePrompt}</p>
          <p className="text-muted-foreground text-xs">
            {formatMessage(dict.dropzoneHint, {
              size: Math.round(MAX_PDF_FILE_SIZE_BYTES / (1024 * 1024)),
            })}
          </p>
        </div>
      ) : (
        <div className="border-border flex items-center gap-3 rounded-lg border p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-muted-foreground text-xs">
              {formatFileSize(file.size)}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={removeFile}
            aria-label={formatMessage(dict.removeFileAria, {
              name: file.name,
            })}
          >
            <X />
          </Button>
        </div>
      )}

      <fieldset className="flex flex-col gap-2">
        <legend id={formatHeadingId} className="text-sm font-medium">
          {dict.convertToLegend}
        </legend>
        <div className="flex flex-wrap gap-2">
          {CONVERT_FROM_FORMAT_ORDER.map((id) => (
            <Button
              key={id}
              type="button"
              variant={format === id ? "default" : "outline"}
              size="sm"
              aria-pressed={format === id}
              onClick={() => setFormat(id)}
            >
              {formats[id].label}
            </Button>
          ))}
        </div>
        <p className="text-muted-foreground text-xs">
          {formats[format].capability}
        </p>
      </fieldset>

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
        <Button type="button" onClick={handleConvert} disabled={!canConvert}>
          {status === "processing" && (
            <Loader2 className="animate-spin" aria-hidden />
          )}
          {dict.convertButton}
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
