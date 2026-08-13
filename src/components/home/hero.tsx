"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"

import { HeroVisual } from "./hero-visual"
import {
  fadeUp,
  JS_REVEAL_CLASS,
  revealTransition,
  staggerContainer,
} from "./variants"

export function Hero() {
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
          No account required
        </motion.span>

        <motion.h1
          variants={fadeUp}
          transition={revealTransition}
          className={`${JS_REVEAL_CLASS} text-4xl font-semibold tracking-tight text-balance sm:text-5xl`}
        >
          Merge, split, and convert PDFs in seconds
        </motion.h1>

        <motion.p
          variants={fadeUp}
          transition={revealTransition}
          className={`${JS_REVEAL_CLASS} text-muted-foreground max-w-prose text-lg text-pretty`}
        >
          PDF Tools is a focused set of document utilities: combine files, split
          pages apart, and convert to and from PDF. Upload, process, and
          download — no sign-up, no clutter.
        </motion.p>

        <motion.div
          variants={fadeUp}
          transition={revealTransition}
          className={`${JS_REVEAL_CLASS} flex flex-col gap-3 sm:flex-row`}
        >
          <Button asChild size="lg">
            <Link href="/merge-pdf">Merge PDFs</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/convert-to-pdf">Explore conversions</Link>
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
