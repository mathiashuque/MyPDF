import type { Transition, Variants } from "motion/react"

/**
 * One timing/easing language for the whole app. Components pick a named
 * transition instead of inventing durations, so entrances, hovers, list
 * changes, and status swaps all feel like the same product.
 */
export const easeOut: Transition["ease"] = [0.16, 1, 0.3, 1]
export const easeInOut: Transition["ease"] = [0.65, 0, 0.35, 1]

/** Immediate feedback: hover, press, toggles. */
export const snapTransition: Transition = { duration: 0.18, ease: easeOut }

/** Functional UI change: disclosure, status swap, list insertion. */
export const baseTransition: Transition = { duration: 0.28, ease: easeOut }

/** Content arriving on screen: headings, cards, sections. */
export const revealTransition: Transition = { duration: 0.5, ease: easeOut }

/** Slow ambient drift for decorative layers only. */
export const ambientTransition: Transition = {
  duration: 14,
  repeat: Infinity,
  ease: easeInOut,
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

/**
 * Signature MyPDF entrance: a sheet settling into place — it arrives slightly
 * below, scaled down, and off-axis, then aligns. Reused for hero layers, tool
 * cards, and the workspace panel.
 */
export const sheetSettle: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1 },
}

/** Rows entering and leaving a dynamic list (file rows, ranges, alerts). */
export const listItem: Variants = {
  hidden: { opacity: 0, y: -8, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, x: -12, scale: 0.98 },
}

/** Panels that appear in response to state (errors, warnings, status). */
export const disclosure: Variants = {
  hidden: { opacity: 0, y: -6 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
}

export function staggerContainer(
  staggerChildren = 0.07,
  delayChildren = 0.04
): Variants {
  return {
    hidden: {},
    visible: { transition: { staggerChildren, delayChildren } },
  }
}

/** Restrained lift shared by every clickable card. */
export const cardHover = { y: -4, transition: snapTransition }
export const cardTap = { y: -1, scale: 0.99, transition: snapTransition }

/**
 * Marker class picked up by the no-JS `<noscript>` override in the localized
 * layout, which forces every reveal-animated element back to its final,
 * fully visible resting state when JavaScript never runs.
 */
export const JS_REVEAL_CLASS = "js-reveal"
