"use client"

import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Info,
  Loader2,
  UploadCloud,
} from "lucide-react"
import type { DropzoneInputProps, DropzoneRootProps } from "react-dropzone"

import {
  baseTransition,
  disclosure,
  easeInOut,
  listItem,
  snapTransition,
} from "@/components/motion/variants"
import { Button } from "@/components/ui/button"
import { formatMessage } from "@/i18n/format"
import type { Locale } from "@/i18n/config"
import { localizePath } from "@/i18n/config"
import type { ResultCopy } from "@/i18n/dictionaries/types"
import { cn } from "@/lib/utils"

export type WorkspaceStatus =
  "idle" | "ready" | "processing" | "success" | "error"

/**
 * Shared presentation for the four workspaces. Each primitive reads the
 * ambient `--tool` accent set by `ToolShell`, so the same drop zone renders
 * indigo on Merge and amber on Convert from PDF without any extra wiring.
 */

/** Ink/paper treatment for the native selects and number inputs. */
export const controlClassName =
  "border-border bg-surface-raised text-foreground shadow-card rounded-lg border px-2.5 py-1.5 text-sm outline-none transition-colors hover:border-border-strong focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <label htmlFor={htmlFor} className="text-foreground text-sm font-medium">
      {children}
    </label>
  )
}

export function SectionLabel({
  id,
  children,
}: {
  id?: string
  children: React.ReactNode
}) {
  return (
    <h2 id={id} className="text-foreground text-sm font-semibold">
      {children}
    </h2>
  )
}

/**
 * Upload surface. States are carried by border, fill, ring, and the icon
 * treatment together — never by color alone — and the drag-active state adds
 * a distinct lift so the target is obvious mid-drag.
 */
export function DropSurface({
  rootProps,
  inputProps,
  inputLabel,
  prompt,
  hint,
  isDragActive,
}: {
  rootProps: DropzoneRootProps
  inputProps: DropzoneInputProps
  inputLabel: string
  prompt: string
  hint: string
  isDragActive: boolean
}) {
  /*
   * The surface itself is a plain div: react-dropzone's root props include an
   * `onDrag` handler whose signature conflicts with Motion's drag gesture, so
   * the drag-active lift is done in CSS and Motion is reserved for the icon.
   */
  return (
    <div
      {...rootProps}
      data-drag-active={isDragActive || undefined}
      className={cn(
        "group relative flex cursor-pointer flex-col items-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed p-8 text-center sm:p-10",
        "transition-[background-color,border-color,box-shadow,transform] duration-200",
        "data-[drag-active]:scale-[1.01]",
        "border-border bg-surface-sunken/50",
        "hover:border-tool/50 hover:bg-tool-soft/50",
        "focus-visible:border-tool focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:outline-none",
        "data-[drag-active]:border-tool data-[drag-active]:bg-tool-soft data-[drag-active]:ring-tool/15 data-[drag-active]:ring-4"
      )}
    >
      <input {...inputProps} aria-label={inputLabel} />

      <motion.span
        aria-hidden
        animate={isDragActive ? { y: -4, scale: 1.08 } : { y: 0, scale: 1 }}
        transition={snapTransition}
        className="bg-surface-raised text-tool shadow-card ring-tool/10 flex size-14 items-center justify-center rounded-2xl ring-1 transition-colors"
      >
        <UploadCloud className="size-6" />
      </motion.span>

      <p className="text-foreground text-[0.95rem] font-medium">{prompt}</p>
      <p className="text-muted-foreground text-sm">{hint}</p>
    </div>
  )
}

/**
 * A selected file. Rendered as an `<li>` by callers that own a list, or as a
 * standalone card for single-file tools.
 */
export function FileCard({
  index,
  name,
  meta,
  actions,
  as = "div",
}: {
  index?: number
  name: string
  meta: React.ReactNode
  actions: React.ReactNode
  as?: "div" | "li"
}) {
  const Component = as === "li" ? motion.li : motion.div
  return (
    <Component
      layout
      variants={listItem}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={baseTransition}
      className="border-border bg-surface-raised shadow-card hover:border-border-strong flex items-center gap-3 rounded-xl border p-3 transition-colors"
    >
      {index !== undefined && (
        <span
          aria-hidden
          className="bg-tool-soft text-tool flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold"
        >
          {index}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="text-muted-foreground text-xs">{meta}</p>
      </div>
      <div className="flex shrink-0 items-center gap-0.5">{actions}</div>
    </Component>
  )
}

/** Blocking problems the user must resolve. Icon + color + role="alert". */
export function AlertPanel({ messages }: { messages: string[] }) {
  return (
    <AnimatePresence initial={false}>
      {messages.length > 0 && (
        <motion.div
          role="alert"
          layout
          variants={disclosure}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={baseTransition}
          className="border-destructive/35 bg-destructive-soft text-destructive flex gap-3 rounded-xl border p-3.5 text-sm"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4.5 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            {messages.map((message) => (
              <p key={message} className="break-words">
                {message}
              </p>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Non-blocking conversion caveats shown alongside a successful result. */
export function NotePanel({ messages }: { messages: string[] }) {
  return (
    <AnimatePresence initial={false}>
      {messages.length > 0 && (
        <motion.div
          layout
          variants={disclosure}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={baseTransition}
          className="border-warning/35 bg-warning-soft text-foreground flex gap-3 rounded-xl border p-3.5 text-sm"
        >
          <Info aria-hidden className="text-warning mt-0.5 size-4.5 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            {messages.map((message) => (
              <p key={message} className="break-words">
                {message}
              </p>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * Retained-result display shown once a workspace has produced output. The
 * blob and its object URL stay alive (owned by `useToolResult`) so the
 * "Download" button here re-triggers a download from the same URL rather
 * than a synthetic click-then-revoke — the user can download again as many
 * times as they like until they clear or replace the result.
 */
export function ResultPanel({
  copy,
  filename,
  formattedSize,
  onDownload,
  onClear,
  onProcessAnother,
}: {
  copy: ResultCopy
  filename: string
  formattedSize: string
  onDownload: () => void
  onClear: () => void
  onProcessAnother: () => void
}) {
  return (
    <motion.div
      layout
      variants={disclosure}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={baseTransition}
      className="border-border bg-surface-raised shadow-card flex flex-col gap-3 rounded-xl border p-3.5"
    >
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs font-medium">
          {copy.heading}
        </p>
        <p className="truncate text-sm font-medium">
          {formatMessage(copy.filenameAndSize, {
            name: filename,
            size: formattedSize,
          })}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="tool" size="sm" onClick={onDownload}>
          <Download aria-hidden /> {copy.downloadButton}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onClear}>
          {copy.clearButton}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onProcessAnother}
        >
          {copy.processAnotherButton}
        </Button>
      </div>
    </motion.div>
  )
}

/**
 * Indeterminate activity bar for the processing state. The API reports no
 * real progress, so this signals "working", while the live region below
 * carries the actual announcement.
 */
export function ProcessingBar({ active }: { active: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {active && (
        <motion.div
          aria-hidden
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 4 }}
          exit={{ opacity: 0, height: 0 }}
          transition={baseTransition}
          className="bg-tool-soft overflow-hidden rounded-full"
        >
          <motion.div
            animate={{ x: ["-100%", "300%"] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: easeInOut }}
            className="bg-tool h-full w-1/3 rounded-full"
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const STATUS_ICON = {
  processing: Loader2,
  success: CheckCircle2,
  error: AlertCircle,
} as const

const STATUS_TONE = {
  processing: "text-muted-foreground",
  success: "text-success",
  error: "text-destructive",
} as const

/**
 * Persistent, non-blocking note listing the operational limits that apply to
 * a workspace (max file size, page count, etc). Distinct from `AlertPanel`
 * (blocking errors) and `NotePanel` (warnings) — this is calm, muted
 * reference text, always visible near the workspace controls. Callers supply
 * already-formatted, already-localized lines; the component renders no
 * numbers of its own.
 */
export function LimitsNote({
  heading,
  items,
}: {
  heading: string
  items: string[]
}) {
  if (items.length === 0) return null

  return (
    <p className="text-muted-foreground text-xs">
      <span className="font-medium">{heading}:</span> {items.join(" · ")}
    </p>
  )
}

/**
 * Small link to the privacy page, shown next to `LimitsNote` on the three
 * server-backed workspaces (Merge, Split, Convert from PDF) so users can
 * see how their upload is handled without leaving the tool.
 */
export function FilesHandlingLink({
  lang,
  label,
}: {
  lang: Locale
  label: string
}) {
  return (
    <Link
      href={localizePath(lang, "/privacy")}
      className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-4"
    >
      {label}
    </Link>
  )
}

/**
 * The workspace action bar: primary action plus a permanently mounted live
 * region. Keeping the region in the DOM at all times is what lets screen
 * readers announce status changes; only its contents animate.
 */
export function ActionBar({
  status,
  message,
  children,
}: {
  status: WorkspaceStatus
  message: string | null
  children: React.ReactNode
}) {
  const tone =
    status === "processing" || status === "success" || status === "error"
      ? status
      : null
  const Icon = tone ? STATUS_ICON[tone] : null

  return (
    <div className="border-border/70 flex flex-col gap-3 border-t pt-5">
      <ProcessingBar active={status === "processing"} />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {children}
        <p
          role="status"
          aria-live="polite"
          className={cn(
            "flex min-h-5 items-center gap-1.5 text-sm",
            tone ? STATUS_TONE[tone] : "text-muted-foreground"
          )}
        >
          <AnimatePresence initial={false} mode="wait">
            {message && (
              <motion.span
                key={message}
                variants={disclosure}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={baseTransition}
                className="flex items-center gap-1.5"
              >
                {Icon && (
                  <Icon
                    aria-hidden
                    className={cn(
                      "size-4 shrink-0",
                      status === "processing" && "animate-spin"
                    )}
                  />
                )}
                {message}
              </motion.span>
            )}
          </AnimatePresence>
        </p>
      </div>
    </div>
  )
}
