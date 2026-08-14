"use client"

import Link from "next/link"
import { motion } from "motion/react"
import {
  ArrowRight,
  Combine,
  FileDown,
  FileUp,
  Split,
  type LucideIcon,
} from "lucide-react"

import { RevealGroup, RevealItem } from "@/components/motion/reveal"
import { cardHover, cardTap } from "@/components/motion/variants"
import { localizePath, type Locale } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"
import { cn } from "@/lib/utils"

const TOOL_ROUTES: { href: string; icon: LucideIcon; tool: string }[] = [
  { href: "/merge-pdf", icon: Combine, tool: "merge" },
  { href: "/split-pdf", icon: Split, tool: "split" },
  { href: "/convert-to-pdf", icon: FileUp, tool: "import" },
  { href: "/convert-from-pdf", icon: FileDown, tool: "export" },
]

export function ToolShowcase({
  dict,
  lang,
}: {
  dict: Dictionary
  lang: Locale
}) {
  return (
    <RevealGroup
      as="ul"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {TOOL_ROUTES.map((route, index) => {
        const copy = dict.home.tools[index]
        return (
          <RevealItem
            key={route.href}
            as="li"
            variant="sheet"
            className="h-full"
          >
            <motion.div
              whileHover={cardHover}
              whileTap={cardTap}
              data-tool={route.tool}
              className="h-full"
            >
              <Link
                href={localizePath(lang, route.href)}
                className={cn(
                  "surface-card group relative flex h-full flex-col gap-3 overflow-hidden p-5",
                  "transition-[box-shadow,border-color] duration-200",
                  "hover:border-tool/35 hover:shadow-lift",
                  "focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:outline-none"
                )}
              >
                {/* Accent edge that fills in on hover/focus. */}
                <span
                  aria-hidden
                  className="bg-tool absolute inset-x-0 top-0 h-1 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
                <span
                  aria-hidden
                  className="bg-tool-soft text-tool flex size-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:-rotate-6"
                >
                  <route.icon className="size-5.5" />
                </span>
                <span className="text-foreground font-semibold">
                  {copy.label}
                </span>
                <span className="text-muted-foreground text-sm">
                  {copy.description}
                </span>
                <ArrowRight
                  aria-hidden
                  className="text-tool mt-auto size-4 translate-y-1 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                />
              </Link>
            </motion.div>
          </RevealItem>
        )
      })}
    </RevealGroup>
  )
}
