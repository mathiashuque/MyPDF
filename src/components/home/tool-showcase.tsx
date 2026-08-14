"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { Combine, FileDown, FileUp, Split, type LucideIcon } from "lucide-react"

import { localizePath, type Locale } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"
import { cn } from "@/lib/utils"

import { Reveal } from "./reveal"

const TOOL_ROUTES: { href: string; icon: LucideIcon }[] = [
  { href: "/merge-pdf", icon: Combine },
  { href: "/split-pdf", icon: Split },
  { href: "/convert-to-pdf", icon: FileUp },
  { href: "/convert-from-pdf", icon: FileDown },
]

export function ToolShowcase({
  dict,
  lang,
}: {
  dict: Dictionary
  lang: Locale
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {TOOL_ROUTES.map((route, index) => {
        const copy = dict.home.tools[index]
        return (
          <Reveal key={route.href} delay={index * 0.06} className="h-full">
            <motion.div
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <Link
                href={localizePath(lang, route.href)}
                className={cn(
                  "border-border bg-card group flex h-full flex-col gap-3 rounded-xl border p-5 shadow-sm transition-colors",
                  "hover:border-brand/40 hover:bg-muted/40",
                  "focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:outline-none"
                )}
              >
                <span className="bg-brand/10 text-brand flex size-10 items-center justify-center rounded-lg">
                  <route.icon aria-hidden className="size-5" />
                </span>
                <span className="text-foreground font-medium">
                  {copy.label}
                </span>
                <span className="text-muted-foreground text-sm">
                  {copy.description}
                </span>
              </Link>
            </motion.div>
          </Reveal>
        )
      })}
    </div>
  )
}
