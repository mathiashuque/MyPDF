import type { Dictionary } from "@/i18n/dictionaries"

import { Reveal } from "./reveal"

export function HowItWorks({ dict }: { dict: Dictionary }) {
  return (
    <ol className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {dict.home.steps.map((step, index) => (
        <li key={step.title} className="h-full">
          <Reveal delay={index * 0.06} className="h-full">
            <div className="border-border bg-card flex h-full flex-col gap-2 rounded-xl border p-5">
              <span className="bg-brand/10 text-brand flex size-8 items-center justify-center rounded-full text-sm font-semibold">
                {index + 1}
              </span>
              <p className="text-foreground font-medium">{step.title}</p>
              <p className="text-muted-foreground text-sm">
                {step.description}
              </p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  )
}
