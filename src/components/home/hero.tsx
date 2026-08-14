"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { localizePath, type Locale } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"

import { HeroVisual } from "./hero-visual"
import {
  fadeUp,
  JS_REVEAL_CLASS,
  revealTransition,
  staggerContainer,
} from "./variants"

export function Hero({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  return (
    <motion.div
      className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      <div className="flex flex-col items-start gap-6">
        <motion.span
          variants={fadeUp}
          transition={revealTransition}
          className={`${JS_REVEAL_CLASS} border-border bg-muted/60 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium`}
        >
          <ShieldCheck aria-hidden className="size-3.5" />
          {dict.home.hero.badge}
        </motion.span>

        <motion.h1
          variants={fadeUp}
          transition={revealTransition}
          className={`${JS_REVEAL_CLASS} text-4xl font-semibold tracking-tight text-balance sm:text-5xl`}
        >
          {dict.home.hero.heading}
        </motion.h1>

        <motion.p
          variants={fadeUp}
          transition={revealTransition}
          className={`${JS_REVEAL_CLASS} text-muted-foreground max-w-prose text-lg text-pretty`}
        >
          {dict.home.hero.description}
        </motion.p>

        <motion.div
          variants={fadeUp}
          transition={revealTransition}
          className={`${JS_REVEAL_CLASS} flex flex-col gap-3 sm:flex-row`}
        >
          <Button asChild size="lg">
            <Link href={localizePath(lang, "/merge-pdf")}>
              {dict.home.hero.mergeButton}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={localizePath(lang, "/convert-to-pdf")}>
              {dict.home.hero.exploreButton}
            </Link>
          </Button>
        </motion.div>
      </div>

      <motion.div
        variants={fadeUp}
        transition={revealTransition}
        className={JS_REVEAL_CLASS}
      >
        <HeroVisual />
      </motion.div>
    </motion.div>
  )
}
