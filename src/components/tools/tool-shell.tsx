import type { LucideIcon } from "lucide-react"

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal"

export type ToolAccent = "merge" | "split" | "import" | "export"

/**
 * Shared page frame for the four tool routes: accent wash, icon + H1 lockup,
 * lead copy, and the raised panel the workspace lives in. `data-tool` sets
 * `--tool` for everything inside, so the workspace primitives pick up the
 * route's accent without taking a color prop.
 */
export function ToolShell({
  tool,
  icon: Icon,
  heading,
  intro,
  children,
}: {
  tool: ToolAccent
  icon: LucideIcon
  heading: string
  intro: string[]
  children: React.ReactNode
}) {
  return (
    <main
      data-tool={tool}
      className="relative mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12 sm:py-16"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72"
        style={{
          background:
            "radial-gradient(ellipse 70% 100% at 50% 0%, color-mix(in oklch, var(--tool) 16%, transparent), transparent)",
        }}
      />

      <RevealGroup as="div" className="flex flex-col gap-4">
        <RevealItem className="flex items-center gap-3.5">
          <span
            aria-hidden
            className="bg-tool-soft text-tool ring-tool/15 flex size-12 shrink-0 items-center justify-center rounded-2xl ring-1"
          >
            <Icon className="size-6" />
          </span>
          <h1 className="text-3xl font-semibold sm:text-4xl">{heading}</h1>
        </RevealItem>

        {intro.map((paragraph) => (
          <RevealItem
            key={paragraph}
            as="p"
            className="text-muted-foreground max-w-prose text-[0.95rem] leading-relaxed"
          >
            {paragraph}
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal
        variant="sheet"
        className="surface-card shadow-lift p-5 sm:p-7"
        delay={0.08}
      >
        {children}
      </Reveal>
    </main>
  )
}
