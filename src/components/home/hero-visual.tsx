"use client"

import { motion, useReducedMotion } from "motion/react"
import {
  AlignLeft,
  Check,
  Image as ImageIcon,
  Table2,
  type LucideIcon,
} from "lucide-react"

import {
  easeOut,
  easeInOut,
  JS_REVEAL_CLASS,
} from "@/components/motion/variants"

/**
 * Decorative, abstract stand-in for "a document" — three sheets that fly in
 * scattered and settle into an aligned stack (the signature MyPDF merge
 * motif), then drift very slowly. Purely illustrative: aria-hidden and never
 * claims to preview a real file.
 *
 * Each sheet's *resting* placement is a plain CSS transform on an outer
 * wrapper, and Motion only animates the offset back to zero. That way the
 * no-JS `transform:none !important` fallback still lands on the aligned
 * stack instead of collapsing every sheet onto the same spot.
 */

type Sheet = {
  /** Resting placement, as static utility classes. */
  restClassName: string
  /** Offset the sheet animates in from, relative to its resting placement. */
  from: { x: number; y: number; rotate: number }
  /** Phase offsets so the sheets never bob in lockstep. */
  float: { duration: number; distance: number }
}

const SHEETS: Sheet[] = [
  {
    restClassName: "-translate-x-12 -rotate-[8deg]",
    from: { x: -72, y: 40, rotate: -18 },
    float: { duration: 7, distance: -7 },
  },
  {
    restClassName: "translate-x-12 rotate-[7deg]",
    from: { x: 72, y: 46, rotate: 17 },
    float: { duration: 8, distance: 7 },
  },
]

const CONTENT_ICONS: LucideIcon[] = [ImageIcon, Table2]

export function HeroVisual() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div
      aria-hidden
      className="relative mx-auto flex h-72 w-full max-w-md items-center justify-center sm:h-80"
    >
      {/* Brand halo behind the stack. */}
      <div
        className="absolute h-64 w-64 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklch, var(--brand) 22%, transparent), transparent)",
        }}
      />

      {SHEETS.map((sheet, index) => (
        <div key={index} className={`absolute ${sheet.restClassName}`}>
          <motion.div
            className={JS_REVEAL_CLASS}
            initial={{
              opacity: 0,
              x: sheet.from.x,
              y: sheet.from.y,
              rotate: sheet.from.rotate,
            }}
            animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
            transition={{ duration: 0.85, ease: easeOut, delay: 0.1 * index }}
          >
            <motion.div
              animate={
                shouldReduceMotion
                  ? undefined
                  : { y: [0, sheet.float.distance, 0] }
              }
              transition={{
                duration: sheet.float.duration,
                repeat: Infinity,
                ease: easeInOut,
              }}
              className="border-border bg-surface-sunken shadow-lift h-52 w-40 rounded-2xl border sm:h-56 sm:w-44"
            >
              <div className="flex h-full flex-col gap-2.5 p-4 opacity-60">
                <div className="bg-muted h-2 w-3/4 rounded-full" />
                <div className="bg-muted h-2 w-full rounded-full" />
                <div className="bg-muted h-2 w-2/3 rounded-full" />
                <div className="bg-muted mt-auto h-2 w-1/2 rounded-full" />
              </div>
            </motion.div>
          </motion.div>
        </div>
      ))}

      {/* Front sheet: the "result" of the merge, in full contrast. */}
      <motion.div
        className={`${JS_REVEAL_CLASS} relative`}
        initial={{ opacity: 0, y: 44, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: easeOut, delay: 0.22 }}
      >
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: easeInOut }}
          className="border-border bg-surface-raised shadow-panel relative flex h-60 w-44 flex-col gap-3 rounded-2xl border p-4 sm:h-64 sm:w-48"
        >
          <div className="bg-brand-soft text-brand flex size-9 items-center justify-center rounded-xl">
            <AlignLeft className="size-4.5" />
          </div>
          <div className="bg-muted h-2 w-4/5 rounded-full" />
          <div className="bg-muted h-2 w-full rounded-full" />
          <div className="bg-muted h-2 w-3/5 rounded-full" />
          <div className="mt-1 flex items-center gap-2">
            {CONTENT_ICONS.map((Icon, index) => (
              <div
                key={index}
                className="bg-surface-sunken text-muted-foreground flex size-9 items-center justify-center rounded-xl"
              >
                <Icon className="size-4" />
              </div>
            ))}
          </div>
          <div className="bg-muted mt-auto h-2 w-2/3 rounded-full" />

          {/* Completion cue lands after the sheets have aligned. */}
          <motion.span
            className={`${JS_REVEAL_CLASS} bg-success text-success-foreground absolute -right-3 -bottom-3 flex size-9 items-center justify-center rounded-full shadow-lg`}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: easeOut, delay: 1.05 }}
          >
            <Check className="size-4.5" strokeWidth={3} />
          </motion.span>
        </motion.div>
      </motion.div>
    </div>
  )
}
