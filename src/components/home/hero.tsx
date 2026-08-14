"use client"

import Link from "next/link"
import { ArrowRight, ShieldCheck } from "lucide-react"

import { EntranceGroup, RevealItem } from "@/components/motion/reveal"
import { Button } from "@/components/ui/button"
import { localizePath, type Locale } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"

import { HeroVisual } from "./hero-visual"

export function Hero({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  return (
    <EntranceGroup className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
      <div className="flex flex-col items-start gap-6">
        <RevealItem
          as="span"
          className="border-brand/20 bg-brand-soft text-brand inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold"
        >
          <ShieldCheck aria-hidden className="size-3.5" />
          {dict.home.hero.badge}
        </RevealItem>

        <RevealItem
          as="h1"
          className="text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-6xl"
        >
          {dict.home.hero.heading}
        </RevealItem>

        <RevealItem
          as="p"
          className="text-muted-foreground max-w-prose text-lg text-pretty"
        >
          {dict.home.hero.description}
        </RevealItem>

        <RevealItem className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button asChild size="lg">
            <Link href={localizePath(lang, "/merge-pdf")}>
              {dict.home.hero.mergeButton}
              <ArrowRight
                aria-hidden
                className="transition-transform group-hover/button:translate-x-0.5"
              />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={localizePath(lang, "/convert-to-pdf")}>
              {dict.home.hero.exploreButton}
            </Link>
          </Button>
        </RevealItem>
      </div>

      <RevealItem variant="sheet">
        <HeroVisual />
      </RevealItem>
    </EntranceGroup>
  )
}
