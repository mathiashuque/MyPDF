import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { MotionProvider } from "@/components/home/motion-provider"
import { Reveal } from "@/components/home/reveal"
import { ToolShowcase } from "@/components/home/tool-showcase"
import { ValueStrip } from "@/components/home/value-strip"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = {
  title: `${siteConfig.name} — Merge, split, and convert PDFs online`,
  description:
    "Merge, split, and convert PDFs in seconds. No account required — upload, process, and download.",
}

export default function Home() {
  return (
    <MotionProvider>
      {/* Reveal animations rely on JavaScript; without it this forces the
          same content back to its final, fully visible resting state. */}
      <noscript>
        <style>{`.js-reveal{opacity:1 !important;transform:none !important}`}</style>
      </noscript>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-20 px-4 py-16 sm:py-24">
        <section aria-label="Introduction">
          <Hero />
        </section>

        <section
          aria-labelledby="tools-heading"
          className="flex flex-col gap-8"
        >
          <h2
            id="tools-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            Every tool, one place
          </h2>
          <ToolShowcase />
        </section>

        <section
          aria-labelledby="value-heading"
          className="flex flex-col gap-8"
        >
          <h2
            id="value-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            Why PDF Tools
          </h2>
          <ValueStrip />
        </section>

        <section
          aria-labelledby="how-it-works-heading"
          className="flex flex-col gap-8"
        >
          <h2
            id="how-it-works-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            How it works
          </h2>
          <HowItWorks />
        </section>

        <Reveal className="border-border bg-card flex flex-col items-start gap-4 rounded-2xl border p-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-foreground text-xl font-semibold">
              Ready to combine your PDFs?
            </p>
            <p className="text-muted-foreground text-sm">
              Merge PDFs in seconds — no account needed.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/merge-pdf">Merge PDFs</Link>
          </Button>
        </Reveal>
      </main>

      <footer className="border-border border-t">
        <div className="text-muted-foreground mx-auto w-full max-w-5xl px-4 py-6 text-sm">
          {siteConfig.name} — a portfolio project.
        </div>
      </footer>
    </MotionProvider>
  )
}
