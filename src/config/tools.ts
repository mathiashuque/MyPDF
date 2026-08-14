import { Combine, FileDown, FileUp, Split, type LucideIcon } from "lucide-react"

import type { ToolAccent } from "@/components/tools/tool-shell"

export type ToolId = "merge" | "split" | "convert-to" | "convert-from"

export const TOOL_IDS: readonly ToolId[] = [
  "merge",
  "split",
  "convert-to",
  "convert-from",
]

export type ToolCatalogEntry = {
  id: ToolId
  /** Unprefixed route, e.g. "/merge-pdf". Locale-prefix with `localizePath`. */
  route: string
  icon: LucideIcon
  /** CSS accent key consumed by `[data-tool]` selectors in globals.css. */
  accent: ToolAccent
  category: "combine" | "organize" | "convert"
  /**
   * Where the file bytes are processed. Convert to PDF runs entirely in the
   * browser (nothing is uploaded); the other three tools upload to this
   * app's server for short-lived, in-memory processing.
   */
  processingLocation: "browser" | "server"
  available: boolean
  /** Locales this tool is offered in. All four ship in both locales today. */
  locales: readonly ["en", "es"]
}

/**
 * Single source of truth for tool metadata (route, icon, accent, processing
 * location). Order here is the canonical display order across the navbar,
 * homepage showcase, and sitemap. Translated copy (labels/descriptions)
 * lives in the locale dictionaries, keyed by the same `ToolId` — see
 * `Dictionary["home"]["tools"]` and `Dictionary["pages"]`.
 */
export const TOOL_CATALOG: readonly ToolCatalogEntry[] = [
  {
    id: "merge",
    route: "/merge-pdf",
    icon: Combine,
    accent: "merge",
    category: "combine",
    processingLocation: "server",
    available: true,
    locales: ["en", "es"],
  },
  {
    id: "split",
    route: "/split-pdf",
    icon: Split,
    accent: "split",
    category: "organize",
    processingLocation: "server",
    available: true,
    locales: ["en", "es"],
  },
  {
    id: "convert-to",
    route: "/convert-to-pdf",
    icon: FileUp,
    accent: "import",
    category: "convert",
    processingLocation: "browser",
    available: true,
    locales: ["en", "es"],
  },
  {
    id: "convert-from",
    route: "/convert-from-pdf",
    icon: FileDown,
    accent: "export",
    category: "convert",
    processingLocation: "server",
    available: true,
    locales: ["en", "es"],
  },
]

export function getToolCatalogEntry(id: ToolId): ToolCatalogEntry {
  const entry = TOOL_CATALOG.find((tool) => tool.id === id)
  if (!entry) throw new Error(`Unknown tool id: ${id}`)
  return entry
}
