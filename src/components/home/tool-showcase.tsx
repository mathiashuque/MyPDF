"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { Combine, FileDown, FileUp, Split, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { Reveal } from "./reveal"

type Tool = {
  href: string
  label: string
  description: string
  icon: LucideIcon
}

const TOOLS: Tool[] = [
  {
    href: "/merge-pdf",
    label: "Merge PDF",
    description: "Combine multiple PDFs into a single, ordered document.",
    icon: Combine,
  },
  {
    href: "/split-pdf",
    label: "Split PDF",
    description: "Pull out page ranges or break a PDF into separate files.",
    icon: Split,
  },
  {
    href: "/convert-to-pdf",
    label: "Convert to PDF",
    description: "Turn images, documents, and spreadsheets into PDF.",
    icon: FileUp,
  },
  {
    href: "/convert-from-pdf",
    label: "Convert from PDF",
    description: "Export a PDF's content to editable document formats.",
    icon: FileDown,
  },
]

export function ToolShowcase() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {TOOLS.map((tool, index) => (
        <Reveal key={tool.href} delay={index * 0.06} className="h-full">
          <motion.div
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            <Link
              href={tool.href}
              className={cn(
                "border-border bg-card group flex h-full flex-col gap-3 rounded-xl border p-5 shadow-sm transition-colors",
                "hover:border-brand/40 hover:bg-muted/40",
                "focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:outline-none"
              )}
            >
              <span className="bg-brand/10 text-brand flex size-10 items-center justify-center rounded-lg">
                <tool.icon aria-hidden className="size-5" />
              </span>
              <span className="text-foreground font-medium">{tool.label}</span>
              <span className="text-muted-foreground text-sm">
                {tool.description}
              </span>
            </Link>
          </motion.div>
        </Reveal>
      ))}
    </div>
  )
}
