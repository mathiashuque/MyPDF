"use client"

import { useCallback, useId, useMemo, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { AnimatePresence, motion } from "motion/react"
import { Loader2, X } from "lucide-react"

import { baseTransition, disclosure } from "@/components/motion/variants"
import {
  ActionBar,
  AlertPanel,
  DropSurface,
  FileCard,
  LimitsNote,
  type WorkspaceStatus,
} from "@/components/pdf/workspace-ui"
import { Button } from "@/components/ui/button"
import { getApiErrorMessage } from "@/i18n/api-error-message"
import { formatMessage } from "@/i18n/format"
import type {
  ApiErrorDictionary,
  ConvertFromFormatCopy,
  ConvertFromWorkspaceCopy,
  ValidationDictionary,
  WorkspaceCommon,
} from "@/i18n/dictionaries/types"
import { convertFromPdfRequest } from "@/lib/api/pdf-client"
import {
  CONVERT_FROM_FORMAT_META,
  CONVERT_FROM_FORMAT_ORDER,
  type ConvertFromFormat,
} from "@/lib/pdf/convert-from-formats"
import { MAX_CONVERT_FROM_PAGE_COUNT } from "@/lib/pdf/limits"
import { formatFileSize } from "@/lib/utils"
import {
  MAX_PDF_FILE_SIZE_BYTES,
  PDF_MIME_TYPE,
  validatePdfFile,
} from "@/lib/validation/pdf-file"

function baseFileName(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".")
  return lastDot > 0 ? fileName.slice(0, lastDot) : fileName
}

export function ConvertFromPdfWorkspace({
  dict,
  formats,
  validation,
  apiErrors,
  workspaceCommon,
}: {
  dict: ConvertFromWorkspaceCopy
  formats: Record<ConvertFromFormat, ConvertFromFormatCopy>
  validation: ValidationDictionary
  apiErrors: ApiErrorDictionary
  workspaceCommon: WorkspaceCommon
}) {
  const [file, setFile] = useState<File | null>(null)
  const [format, setFormat] = useState<ConvertFromFormat>("docx")
  const [status, setStatus] = useState<WorkspaceStatus>("idle")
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
      setErrors([getApiErrorMessage(error, apiErrors, dict.errorFallback)])
      setStatus("error")
    }
  }, [file, format, status, dict.errorFallback, apiErrors])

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
            meta={formatFileSize(file.size)}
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

      <fieldset className="flex flex-col gap-3">
        <legend id={formatHeadingId} className="text-sm font-semibold">
          {dict.convertToLegend}
        </legend>
        <div className="flex flex-wrap gap-2">
          {CONVERT_FROM_FORMAT_ORDER.map((id) => (
            <Button
              key={id}
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={format === id}
              onClick={() => setFormat(id)}
            >
              {formats[id].label}
            </Button>
          ))}
        </div>
        {/* Capability note swaps with the selection so the cause is obvious. */}
        <div className="min-h-8">
          <AnimatePresence initial={false} mode="wait">
            <motion.p
              key={format}
              variants={disclosure}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={baseTransition}
              className="border-border bg-surface-sunken/70 text-muted-foreground rounded-lg border px-3 py-2 text-xs"
            >
              {formats[format].capability}
            </motion.p>
          </AnimatePresence>
        </div>
      </fieldset>

      <AlertPanel messages={errors} />

      <LimitsNote
        heading={workspaceCommon.limits.heading}
        items={[
          formatMessage(workspaceCommon.limits.maxFileSize, {
            size: formatFileSize(MAX_PDF_FILE_SIZE_BYTES),
          }),
          formatMessage(workspaceCommon.limits.maxPages, {
            count: MAX_CONVERT_FROM_PAGE_COUNT,
          }),
        ]}
      />

      <ActionBar status={status} message={statusMessage}>
        <Button
          type="button"
          variant="tool"
          onClick={handleConvert}
          disabled={!canConvert}
        >
          {status === "processing" && (
            <Loader2 className="animate-spin" aria-hidden />
          )}
          {dict.convertButton}
        </Button>
      </ActionBar>
    </div>
  )
}
