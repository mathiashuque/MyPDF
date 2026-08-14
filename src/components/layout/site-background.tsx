"use client"

import { motion, useReducedMotion } from "motion/react"

import { ambientTransition } from "@/components/motion/variants"

/**
 * Ambient page canvas: tinted paper, a faded ruled grid, and two soft color
 * fields that drift very slowly. Radial gradients are used instead of blur
 * filters so the looping motion stays transform-only and cheap. Fixed,
 * decorative, and never interactive.
 */
export function SiteBackground() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="paper-grid absolute inset-0 opacity-60"
        style={{
          maskImage:
            "radial-gradient(ellipse 90% 60% at 50% 0%, black, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 60% at 50% 0%, black, transparent 75%)",
        }}
      />

      <motion.div
        animate={
          shouldReduceMotion ? undefined : { x: [0, 36, 0], y: [0, 18, 0] }
        }
        transition={ambientTransition}
        className="absolute -top-64 left-1/2 h-[42rem] w-[42rem] -translate-x-[60%] rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklch, var(--brand) 20%, transparent), transparent)",
        }}
      />

      <motion.div
        animate={
          shouldReduceMotion ? undefined : { x: [0, -30, 0], y: [0, -24, 0] }
        }
        transition={{ ...ambientTransition, duration: 19 }}
        className="absolute -top-40 right-0 h-[32rem] w-[32rem] translate-x-1/4 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklch, var(--tool-split) 16%, transparent), transparent)",
        }}
      />
    </div>
  )
}
