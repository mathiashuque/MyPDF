import { Clock, ShieldCheck, Download, type LucideIcon } from "lucide-react"

import type { Dictionary } from "@/i18n/dictionaries"

import { Reveal } from "./reveal"

const ICONS: LucideIcon[] = [Clock, ShieldCheck, Download]

export function ValueStrip({ dict }: { dict: Dictionary }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {dict.home.values.map((value, index) => {
        const Icon = ICONS[index]
        return (
          <li key={value.title} className="h-full">
            <Reveal delay={index * 0.06} className="h-full">
              <div className="border-border bg-card flex h-full flex-col gap-2 rounded-xl border p-5">
                <Icon aria-hidden className="text-brand size-5" />
                <p className="text-foreground font-medium">{value.title}</p>
                <p className="text-muted-foreground text-sm">
                  {value.description}
                </p>
              </div>
            </Reveal>
          </li>
        )
      })}
    </ul>
  )
}
