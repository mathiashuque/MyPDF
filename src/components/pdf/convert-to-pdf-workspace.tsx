"use client"

import { useCallback, useId, useMemo, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { ArrowDown, ArrowUp, Loader2, UploadCloud, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { formatMessage } from "@/i18n/format"
import type {
  ConverterCopy,
  ConvertToWorkspaceCopy,
  ValidationDictionary,
} from "@/i18n/dictionaries/types"
import type { ConversionResult } from "@/lib/convert/blocks"
import { toPdfFileName } from "@/lib/convert/filename"
import { convertJpegsToPdf, type JpegPageSize } from "@/lib/convert/jpeg-to-pdf"
import {
  CONVERTER_ORDER,
  CONVERTERS,
  type ConverterId,
} from "@/lib/convert/registry"
import type { LoadedWorkbook } from "@/lib/convert/xlsx-to-blocks"
import { cn, formatFileSize } from "@/lib/utils"
import { validateConvertFile } from "@/lib/validation/convert-file"

type Status = "idle" | "ready" | "processing" | "success" | "error"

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
    case "jpeg":
      return convertJpegsToPdf(
        jpegFiles.map((entry) => entry.file),
        jpegPageSize
      )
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
}: {
  dict: ConvertToWorkspaceCopy
  converters: Record<ConverterId, ConverterCopy>
  validation: ValidationDictionary
}) {
  const [format, setFormat] = useState<ConverterId>("jpeg")
  const [file, setFile] = useState<File | null>(null)
  const [jpegFiles, setJpegFiles] = useState<SelectedImage[]>([])
  const [jpegPageSize, setJpegPageSize] = useState<JpegPageSize>("fit")
  const [xlsxWorkbook, setXlsxWorkbook] = useState<LoadedWorkbook | null>(null)
  const [xlsxSheetNames, setXlsxSheetNames] = useState<string[]>([])
  const [xlsxSheetName, setXlsxSheetName] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>("idle")
  const [errors, setErrors] = useState<string[]>([])
  const [warnings, setWarnings] = useState<string[]>([])

  const listHeadingId = useId()
  const sheetSelectId = useId()
  const pageSizeId = useId()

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
    setStatus("idle")
  }, [])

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
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = downloadName
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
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

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">
          {dict.convertFromLegend}
        </legend>
        <div className="flex flex-wrap gap-2">
          {CONVERTER_ORDER.map((id) => (
            <Button
              key={id}
              type="button"
              variant={format === id ? "default" : "outline"}
              size="sm"
              aria-pressed={format === id}
              onClick={() => selectFormat(id)}
            >
              {converters[id].label}
            </Button>
          ))}
        </div>
        <p className="text-muted-foreground text-xs">{metaCopy.description}</p>
      </fieldset>

      {format !== "jpeg" && file ? (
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
            onClick={resetSelection}
            aria-label={formatMessage(dict.removeFileAria, {
              name: file.name,
            })}
          >
            <X />
          </Button>
        </div>
      ) : format !== "jpeg" ? (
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
          <input
            {...getInputProps()}
            aria-label={formatMessage(dict.dropzoneFileLabel, {
              label: metaCopy.label,
            })}
          />
          <UploadCloud className="text-muted-foreground size-8" aria-hidden />
          <p className="text-sm font-medium">{dict.dropzoneFilePrompt}</p>
          <p className="text-muted-foreground text-xs">
            {formatMessage(dict.dropzoneFileHint, {
              size: Math.round(meta.maxSizeBytes / (1024 * 1024)),
            })}
          </p>
        </div>
      ) : null}

      {format === "jpeg" && (
        <>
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
            <input {...getInputProps()} aria-label={dict.dropzoneJpegLabel} />
            <UploadCloud className="text-muted-foreground size-8" aria-hidden />
            <p className="text-sm font-medium">{dict.dropzoneJpegPrompt}</p>
            <p className="text-muted-foreground text-xs">
              {formatMessage(dict.dropzoneJpegHint, {
                size: Math.round(meta.maxSizeBytes / (1024 * 1024)),
              })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor={pageSizeId} className="text-sm font-medium">
              {dict.pageSizeLabel}
            </label>
            <select
              id={pageSizeId}
              value={jpegPageSize}
              onChange={(event) =>
                setJpegPageSize(event.target.value as JpegPageSize)
              }
              className="border-border focus-visible:border-ring focus-visible:ring-ring/50 rounded-md border bg-transparent px-2 py-1 text-sm outline-none focus-visible:ring-3"
            >
              <option value="fit">{dict.pageSizeFit}</option>
              <option value="letter">{dict.pageSizeLetter}</option>
              <option value="a4">{dict.pageSizeA4}</option>
            </select>
          </div>

          {jpegFiles.length > 0 && (
            <div className="flex flex-col gap-2">
              <h2 id={listHeadingId} className="text-sm font-medium">
                {formatMessage(dict.pageOrderHeading, {
                  count: jpegFiles.length,
                  plural: jpegFiles.length === 1 ? "" : "s",
                })}
              </h2>
              <ul
                aria-labelledby={listHeadingId}
                className="flex flex-col gap-2"
              >
                {jpegFiles.map((entry, index) => (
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
                        onClick={() => removeJpeg(entry.id)}
                        aria-label={formatMessage(dict.removeImageAria, {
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
        </>
      )}

      {format === "xlsx" && xlsxSheetNames.length > 0 && (
        <div className="flex items-center gap-2">
          <label htmlFor={sheetSelectId} className="text-sm font-medium">
            {dict.worksheetLabel}
          </label>
          <select
            id={sheetSelectId}
            value={xlsxSheetName ?? ""}
            onChange={(event) => setXlsxSheetName(event.target.value)}
            className="border-border focus-visible:border-ring focus-visible:ring-ring/50 rounded-md border bg-transparent px-2 py-1 text-sm outline-none focus-visible:ring-3"
          >
            {xlsxSheetNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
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

      {status === "success" && warnings.length > 0 && (
        <div className="border-border bg-muted/40 flex flex-col gap-1 rounded-lg border p-3 text-sm">
          {warnings.map((warning) => (
            <p key={warning}>{warning}</p>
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
