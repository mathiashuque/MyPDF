"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRight } from "lucide-react"

import { RevealGroup, RevealItem } from "@/components/motion/reveal"
import { cardHover, cardTap } from "@/components/motion/variants"
import { TOOL_CATALOG } from "@/config/tools"
import { localizePath, type Locale } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"
import { cn } from "@/lib/utils"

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
      {TOOL_CATALOG.map((tool) => {
        const copy = dict.home.tools[tool.id]
        return (
          <RevealItem key={tool.id} as="li" variant="sheet" className="h-full">
            <motion.div
              whileHover={cardHover}
              whileTap={cardTap}
              data-tool={tool.accent}
              className="h-full"
            >
              <Link
                href={localizePath(lang, tool.route)}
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
                  <tool.icon className="size-5.5" />
                </span>
                <span className="text-foreground font-semibold">
                  {copy.label}
                </span>
                <span className="text-muted-foreground text-sm">
                  {copy.description}
                </span>
                <span className="text-muted-foreground mt-auto text-xs">
                  {tool.processingLocation === "browser"
                    ? dict.home.processingLocation.browser
                    : dict.home.processingLocation.server}
                </span>
                <ArrowRight
                  aria-hidden
                  className="text-tool absolute right-5 bottom-5 size-4 translate-y-1 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                />
              </Link>
            </motion.div>
          </RevealItem>
        )
      })}
    </RevealGroup>
  )
}
