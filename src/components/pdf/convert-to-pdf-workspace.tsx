"use client"

import { useCallback, useId, useMemo, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { AnimatePresence, motion } from "motion/react"
import { ArrowDown, ArrowUp, Loader2, X } from "lucide-react"

import { baseTransition, disclosure } from "@/components/motion/variants"
import {
  ActionBar,
  AlertPanel,
  controlClassName,
  DropSurface,
  FieldLabel,
  FileCard,
  LimitsNote,
  NotePanel,
  ResultPanel,
  SectionLabel,
  type WorkspaceStatus,
} from "@/components/pdf/workspace-ui"
import {
  triggerDownload,
  useToolResult,
} from "@/components/pdf/use-tool-result"
import { Button } from "@/components/ui/button"
import { formatMessage } from "@/i18n/format"
import type {
  ConverterCopy,
  ConvertToWorkspaceCopy,
  ValidationDictionary,
  WorkspaceCommon,
} from "@/i18n/dictionaries/types"
import type { ConversionResult } from "@/lib/convert/blocks"
import { toPdfFileName } from "@/lib/convert/filename"
import type { JpegPageSize } from "@/lib/convert/jpeg-to-pdf"
import {
  CONVERTER_ORDER,
  CONVERTERS,
  type ConverterId,
} from "@/lib/convert/registry"
import type { LoadedWorkbook } from "@/lib/convert/xlsx-to-blocks"
import { formatFileSize } from "@/lib/utils"
import { validateConvertFile } from "@/lib/validation/convert-file"

type SelectedImage = {
  id: string
  file: File
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Math.random()}`
}

function errorMessage(error: unknown, fallback: string): string {
  if (
    error instanceof Error &&
    "fileName" in error &&
    typeof (error as { fileName?: unknown }).fileName === "string"
  ) {
    return error.message
  }
  return fallback
}

async function runConversion(
  format: ConverterId,
  file: File,
  jpegFiles: SelectedImage[],
  jpegPageSize: JpegPageSize,
  xlsxState: { loaded: LoadedWorkbook | null; sheetName: string | null }
): Promise<ConversionResult> {
  switch (format) {
    case "jpeg": {
      const { convertJpegsToPdf } = await import("@/lib/convert/jpeg-to-pdf")
      return convertJpegsToPdf(
        jpegFiles.map((entry) => entry.file),
        jpegPageSize
      )
    }
    case "html": {
      const { convertHtmlToPdf } = await import("@/lib/convert/html-pdf")
      return convertHtmlToPdf(file)
    }
    case "markdown": {
      const { convertMarkdownToPdf } =
        await import("@/lib/convert/markdown-pdf")
      return convertMarkdownToPdf(file)
    }
    case "docx": {
      const { convertDocxToPdf } = await import("@/lib/convert/docx-pdf")
      return convertDocxToPdf(file)
    }
    case "xlsx": {
      if (!xlsxState.loaded || !xlsxState.sheetName) {
        throw new Error("Select a worksheet before converting.")
      }
      const { convertXlsxSheetToPdf } = await import("@/lib/convert/xlsx-pdf")
      return convertXlsxSheetToPdf(
        xlsxState.loaded,
        xlsxState.sheetName,
        file.name
      )
    }
    case "pptx": {
      const { convertPptxToPdf } = await import("@/lib/convert/pptx-to-pdf")
      return convertPptxToPdf(file)
    }
  }
}

export function ConvertToPdfWorkspace({
  dict,
  converters,
  validation,
  workspaceCommon,
}: {
  dict: ConvertToWorkspaceCopy
  converters: Record<ConverterId, ConverterCopy>
  validation: ValidationDictionary
  workspaceCommon: WorkspaceCommon
}) {
  const [format, setFormat] = useState<ConverterId>("jpeg")
  const [file, setFile] = useState<File | null>(null)
  const [jpegFiles, setJpegFiles] = useState<SelectedImage[]>([])
  const [jpegPageSize, setJpegPageSize] = useState<JpegPageSize>("fit")
  const [xlsxWorkbook, setXlsxWorkbook] = useState<LoadedWorkbook | null>(null)
  const [xlsxSheetNames, setXlsxSheetNames] = useState<string[]>([])
  const [xlsxSheetName, setXlsxSheetName] = useState<string | null>(null)
  const [status, setStatus] = useState<WorkspaceStatus>("idle")
  const [errors, setErrors] = useState<string[]>([])
  const [warnings, setWarnings] = useState<string[]>([])

  const listHeadingId = useId()
  const sheetSelectId = useId()
  const pageSizeId = useId()
  const { result, setToolResult, clearResult } = useToolResult()

  const meta = CONVERTERS[format]
  const metaCopy = converters[format]

  const resetSelection = useCallback(() => {
    setFile(null)
    setJpegFiles([])
    setXlsxWorkbook(null)
    setXlsxSheetNames([])
    setXlsxSheetName(null)
    setErrors([])
    setWarnings([])
    clearResult()
    setStatus("idle")
  }, [clearResult])

  const selectFormat = useCallback(
    (nextFormat: ConverterId) => {
      setFormat(nextFormat)
      resetSelection()
    },
    [resetSelection]
  )

  const handleXlsxFile = useCallback(
    async (nextFile: File) => {
      setFile(nextFile)
      setErrors([])
      setWarnings([])
      setStatus("idle")
      try {
        const { loadXlsxWorkbook } = await import("@/lib/convert/xlsx-pdf")
        const loaded = await loadXlsxWorkbook(nextFile)
        setXlsxWorkbook(loaded)
        setXlsxSheetNames(loaded.sheetNames)
        setXlsxSheetName(loaded.sheetNames[0])
        setStatus("ready")
      } catch (error) {
        setErrors([errorMessage(error, dict.workbookFallback)])
        setStatus("error")
      }
    },
    [dict.workbookFallback]
  )

  const onDrop = useCallback(
    (acceptedFiles: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        const reason =
          rejections[0].errors[0]?.message ?? validation.dropzoneRejected
        setErrors([`"${rejections[0].file.name}": ${reason}`])
        setStatus("error")
        return
      }

      const localizedMeta = { ...meta, label: metaCopy.label }

      if (format === "jpeg") {
        const validationErrors: string[] = []
        const validFiles: SelectedImage[] = []
        for (const candidate of acceptedFiles) {
          const result = validateConvertFile(
            candidate,
            localizedMeta,
            validation.convertFile
          )
          if (result.valid) {
            validFiles.push({ id: createId(), file: candidate })
          } else {
            validationErrors.push(`"${candidate.name}": ${result.message}`)
          }
        }
        if (validFiles.length > 0) {
          setJpegFiles((current) => [...current, ...validFiles])
          setStatus((current) => (current === "error" ? "ready" : current))
        }
        setErrors(validationErrors)
        setStatus((current) =>
          current === "idle" || current === "success" ? "ready" : current
        )
        return
      }

      const nextFile = acceptedFiles[0]
      if (!nextFile) return

      const result = validateConvertFile(
        nextFile,
        localizedMeta,
        validation.convertFile
      )
      if (!result.valid) {
        setFile(nextFile)
        setErrors([`"${nextFile.name}": ${result.message}`])
        setStatus("error")
        return
      }

      if (format === "xlsx") {
        void handleXlsxFile(nextFile)
        return
      }

      setFile(nextFile)
      setErrors([])
      setStatus("ready")
    },
    [format, meta, metaCopy, handleXlsxFile, validation]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: meta.accept,
    maxSize: meta.maxSizeBytes,
    multiple: meta.multiple,
  })

  const removeJpeg = useCallback((id: string) => {
    setJpegFiles((current) => current.filter((entry) => entry.id !== id))
  }, [])

  const moveJpeg = useCallback((id: string, direction: -1 | 1) => {
    setJpegFiles((current) => {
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

  const canConvert =
    status !== "processing" &&
    (format === "jpeg"
      ? jpegFiles.length > 0
      : format === "xlsx"
        ? file !== null && xlsxWorkbook !== null && xlsxSheetName !== null
        : file !== null && status !== "error")

  const handleConvert = useCallback(async () => {
    if (!canConvert) return
    const sourceFile = format === "jpeg" ? jpegFiles[0]?.file : file
    if (format !== "jpeg" && !sourceFile) return

    setStatus("processing")
    setErrors([])
    setWarnings([])

    try {
      const result = await runConversion(
        format,
        sourceFile as File,
        jpegFiles,
        jpegPageSize,
        { loaded: xlsxWorkbook, sheetName: xlsxSheetName }
      )
      const blob = new Blob([new Uint8Array(result.bytes)], {
        type: "application/pdf",
      })
      const downloadName =
        format === "jpeg"
          ? "images.pdf"
          : toPdfFileName((sourceFile as File).name)
      const url = setToolResult(blob, downloadName)
      triggerDownload(url, downloadName)
      setWarnings(result.warnings)
      setStatus("success")
    } catch (error) {
      setErrors([errorMessage(error, dict.errorFallback)])
      setStatus("error")
    }
  }, [
    canConvert,
    format,
    file,
    jpegFiles,
    jpegPageSize,
    xlsxWorkbook,
    xlsxSheetName,
    dict.errorFallback,
    setToolResult,
  ])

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

  const sizeHint = Math.round(meta.maxSizeBytes / (1024 * 1024))

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-semibold">
          {dict.convertFromLegend}
        </legend>
        <div className="flex flex-wrap gap-2">
          {CONVERTER_ORDER.map((id) => (
            <Button
              key={id}
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={format === id}
              onClick={() => selectFormat(id)}
            >
              {converters[id].label}
            </Button>
          ))}
        </div>
        {/* Format note swaps with the selection so the cause is obvious. */}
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
              {metaCopy.description}
            </motion.p>
          </AnimatePresence>
        </div>
      </fieldset>

      {format !== "jpeg" && (
        <AnimatePresence initial={false} mode="popLayout">
          {file ? (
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
                  onClick={resetSelection}
                  aria-label={formatMessage(dict.removeFileAria, {
                    name: file.name,
                  })}
                >
                  <X />
                </Button>
              }
            />
          ) : (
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
                inputLabel={formatMessage(dict.dropzoneFileLabel, {
                  label: metaCopy.label,
                })}
                prompt={dict.dropzoneFilePrompt}
                hint={formatMessage(dict.dropzoneFileHint, { size: sizeHint })}
                isDragActive={isDragActive}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {format === "jpeg" && (
        <>
          <DropSurface
            rootProps={getRootProps()}
            inputProps={getInputProps()}
            inputLabel={dict.dropzoneJpegLabel}
            prompt={dict.dropzoneJpegPrompt}
            hint={formatMessage(dict.dropzoneJpegHint, { size: sizeHint })}
            isDragActive={isDragActive}
          />

          <div className="border-border bg-surface-sunken/60 flex flex-wrap items-center gap-2.5 rounded-xl border p-3">
            <FieldLabel htmlFor={pageSizeId}>{dict.pageSizeLabel}</FieldLabel>
            <select
              id={pageSizeId}
              value={jpegPageSize}
              onChange={(event) =>
                setJpegPageSize(event.target.value as JpegPageSize)
              }
              className={controlClassName}
            >
              <option value="fit">{dict.pageSizeFit}</option>
              <option value="letter">{dict.pageSizeLetter}</option>
              <option value="a4">{dict.pageSizeA4}</option>
            </select>
          </div>

          <AnimatePresence initial={false}>
            {jpegFiles.length > 0 && (
              <motion.div
                layout
                variants={disclosure}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={baseTransition}
                className="flex flex-col gap-2.5"
              >
                <SectionLabel id={listHeadingId}>
                  {formatMessage(dict.pageOrderHeading, {
                    count: jpegFiles.length,
                    plural: jpegFiles.length === 1 ? "" : "s",
                  })}
                </SectionLabel>
                <ul
                  aria-labelledby={listHeadingId}
                  className="flex flex-col gap-2.5"
                >
                  <AnimatePresence initial={false} mode="popLayout">
                    {jpegFiles.map((entry, index) => (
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
                              onClick={() => moveJpeg(entry.id, -1)}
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
                              disabled={index === jpegFiles.length - 1}
                              onClick={() => moveJpeg(entry.id, 1)}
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
                              onClick={() => removeJpeg(entry.id)}
                              aria-label={formatMessage(dict.removeImageAria, {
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
        </>
      )}

      <AnimatePresence initial={false}>
        {format === "xlsx" && xlsxSheetNames.length > 0 && (
          <motion.div
            layout
            variants={disclosure}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={baseTransition}
            className="border-border bg-surface-sunken/60 flex flex-wrap items-center gap-2.5 rounded-xl border p-3"
          >
            <FieldLabel htmlFor={sheetSelectId}>
              {dict.worksheetLabel}
            </FieldLabel>
            <select
              id={sheetSelectId}
              value={xlsxSheetName ?? ""}
              onChange={(event) => setXlsxSheetName(event.target.value)}
              className={controlClassName}
            >
              {xlsxSheetNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </motion.div>
        )}
      </AnimatePresence>

      <AlertPanel messages={errors} />

      <NotePanel messages={status === "success" ? warnings : []} />

      <LimitsNote
        heading={workspaceCommon.limits.heading}
        items={[
          formatMessage(workspaceCommon.limits.maxFileSize, {
            size: formatFileSize(meta.maxSizeBytes),
          }),
        ]}
      />

      <AnimatePresence initial={false}>
        {result && (
          <ResultPanel
            copy={workspaceCommon.result}
            filename={result.filename}
            formattedSize={formatFileSize(result.size)}
            onDownload={() => triggerDownload(result.url, result.filename)}
            onClear={clearResult}
            onProcessAnother={resetSelection}
          />
        )}
      </AnimatePresence>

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
