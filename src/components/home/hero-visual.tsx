"use client"

import { motion, useReducedMotion } from "motion/react"
import { AlignLeft, Image as ImageIcon, Table2 } from "lucide-react"

/**
 * Decorative, abstract stand-in for "a document" — layered cards suggesting
 * a merge, plus small motifs for text/image/table content. Purely
 * illustrative: aria-hidden and never claims to preview a real file.
 */
export function HeroVisual() {
  const shouldReduceMotion = useReducedMotion()

  const floatBack = shouldReduceMotion
    ? undefined
    : { y: [0, -6, 0], rotate: [-6, -4, -6] }
  const floatFront = shouldReduceMotion ? undefined : { y: [0, 6, 0] }

  return (
    <div
      aria-hidden
      className="relative mx-auto flex h-64 w-full max-w-sm items-center justify-center sm:h-72"
    >
      <motion.div
        animate={floatBack}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="border-border bg-card absolute h-48 w-36 -translate-x-10 -rotate-6 rounded-2xl border shadow-sm sm:h-52 sm:w-40"
      />
      <motion.div
        animate={
          shouldReduceMotion ? undefined : { y: [0, -4, 0], rotate: [6, 8, 6] }
        }
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="border-border bg-card absolute h-48 w-36 translate-x-10 rotate-6 rounded-2xl border shadow-sm sm:h-52 sm:w-40"
      />
      <motion.div
        animate={floatFront}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="border-border bg-background relative flex h-52 w-40 flex-col gap-3 rounded-2xl border p-4 shadow-md sm:h-56 sm:w-44"
      >
        <div className="bg-brand/15 flex size-8 items-center justify-center rounded-lg">
          <AlignLeft className="text-brand size-4" />
        </div>
        <div className="bg-muted h-2 w-4/5 rounded-full" />
        <div className="bg-muted h-2 w-full rounded-full" />
        <div className="bg-muted h-2 w-3/5 rounded-full" />
        <div className="mt-1 flex items-center gap-2">
          <div className="bg-muted flex size-9 items-center justify-center rounded-lg">
            <ImageIcon className="text-muted-foreground size-4" />
          </div>
          <div className="bg-muted flex size-9 items-center justify-center rounded-lg">
            <Table2 className="text-muted-foreground size-4" />
          </div>
        </div>
        <div className="bg-muted mt-auto h-2 w-2/3 rounded-full" />
      </motion.div>
    </div>
  )
}
