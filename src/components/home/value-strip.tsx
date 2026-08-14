import { Clock, ShieldCheck, Download, type LucideIcon } from "lucide-react"

import { RevealGroup, RevealItem } from "@/components/motion/reveal"
import type { Dictionary } from "@/i18n/dictionaries"

const ICONS: LucideIcon[] = [Clock, ShieldCheck, Download]

/**
 * Deliberately not a row of cards: one tinted panel divided by hairlines, so
 * this section reads differently from the tool grid above it.
 */
export function ValueStrip({ dict }: { dict: Dictionary }) {
  return (
    <div className="border-brand/15 bg-brand-soft/50 overflow-hidden rounded-3xl border">
      <RevealGroup
        as="ul"
        className="divide-border/70 grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        {dict.home.values.map((value, index) => {
          const Icon = ICONS[index]
          return (
            <RevealItem
              key={value.title}
              as="li"
              className="flex flex-col gap-3 p-6 sm:p-7"
            >
              <span
                aria-hidden
                className="bg-surface-raised text-brand shadow-card flex size-11 items-center justify-center rounded-full"
              >
                <Icon className="size-5" />
              </span>
              <p className="text-foreground font-semibold">{value.title}</p>
              <p className="text-muted-foreground text-sm">
                {value.description}
              </p>
            </RevealItem>
          )
        })}
      </RevealGroup>
    </div>
  )
}
