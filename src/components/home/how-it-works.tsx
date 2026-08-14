import { RevealGroup, RevealItem } from "@/components/motion/reveal"
import type { Dictionary } from "@/i18n/dictionaries"

/**
 * Numbered steps threaded onto a dashed rule, so the section reads as a
 * sequence rather than three interchangeable cards.
 */
export function HowItWorks({ dict }: { dict: Dictionary }) {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="border-border-strong absolute top-6 right-8 left-8 hidden border-t-2 border-dashed sm:block"
      />
      <RevealGroup
        as="ol"
        stagger={0.1}
        className="relative grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6"
      >
        {dict.home.steps.map((step, index) => (
          <RevealItem
            key={step.title}
            as="li"
            className="flex flex-col items-start gap-3 sm:items-center sm:text-center"
          >
            <span className="from-brand to-brand-strong text-brand-foreground shadow-lift ring-background flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br text-lg font-semibold ring-8">
              {index + 1}
            </span>
            <p className="text-foreground font-semibold">{step.title}</p>
            <p className="text-muted-foreground max-w-xs text-sm">
              {step.description}
            </p>
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  )
}
