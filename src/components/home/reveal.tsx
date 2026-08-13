"use client"

import { motion } from "motion/react"

import { cn } from "@/lib/utils"

import { fadeUp, JS_REVEAL_CLASS, revealTransition } from "./variants"

/**
 * One-time, low-distance reveal used for the tool cards, value strip, and
 * how-it-works steps. Triggers once when scrolled into view.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      className={cn(JS_REVEAL_CLASS, className)}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
      transition={{ ...revealTransition, delay }}
    >
      {children}
    </motion.div>
  )
}
