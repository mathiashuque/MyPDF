"use client"

import { motion } from "motion/react"

import { cn } from "@/lib/utils"

import {
  fadeUp,
  JS_REVEAL_CLASS,
  revealTransition,
  sheetSettle,
  staggerContainer,
} from "./variants"

/**
 * The animated elements are kept semantic on purpose: sections, lists, and
 * list items keep their own tag so motion never flattens the document
 * outline into a stack of divs.
 */
const ELEMENTS = {
  div: motion.div,
  section: motion.section,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  span: motion.span,
  h1: motion.h1,
  h2: motion.h2,
  p: motion.p,
} as const

type ElementKey = keyof typeof ELEMENTS

type CommonProps = {
  children: React.ReactNode
  className?: string
  as?: ElementKey
}

/**
 * One-time reveal triggered when the element scrolls into view. Used for
 * standalone blocks that are not part of a staggered group.
 */
export function Reveal({
  children,
  className,
  as = "div",
  delay = 0,
  variant = "fadeUp",
}: CommonProps & { delay?: number; variant?: "fadeUp" | "sheet" }) {
  const Component = ELEMENTS[as]
  return (
    <Component
      className={cn(JS_REVEAL_CLASS, className)}
      variants={variant === "sheet" ? sheetSettle : fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      transition={{ ...revealTransition, delay }}
    >
      {children}
    </Component>
  )
}

/**
 * Staggered group: children reveal in sequence once the group enters view.
 * Pair with `RevealItem` so the timing lives in one place.
 */
export function RevealGroup({
  children,
  className,
  as = "div",
  stagger = 0.07,
  delayChildren = 0.04,
}: CommonProps & { stagger?: number; delayChildren?: number }) {
  const Component = ELEMENTS[as]
  return (
    <Component
      className={className}
      variants={staggerContainer(stagger, delayChildren)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </Component>
  )
}

export function RevealItem({
  children,
  className,
  as = "div",
  variant = "fadeUp",
}: CommonProps & { variant?: "fadeUp" | "sheet" }) {
  const Component = ELEMENTS[as]
  return (
    <Component
      className={cn(JS_REVEAL_CLASS, className)}
      variants={variant === "sheet" ? sheetSettle : fadeUp}
      transition={revealTransition}
    >
      {children}
    </Component>
  )
}

/**
 * Above-the-fold variant of `RevealGroup`: plays immediately on mount rather
 * than waiting for a scroll intersection that has already happened.
 */
export function EntranceGroup({
  children,
  className,
  as = "div",
  stagger = 0.08,
  delayChildren = 0.05,
}: CommonProps & { stagger?: number; delayChildren?: number }) {
  const Component = ELEMENTS[as]
  return (
    <Component
      className={className}
      variants={staggerContainer(stagger, delayChildren)}
      initial="hidden"
      animate="visible"
    >
      {children}
    </Component>
  )
}
