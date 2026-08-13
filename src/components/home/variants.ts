import type { Transition, Variants } from "motion/react"

/**
 * Shared easing/timing so entrance and reveal animations feel consistent
 * without every section redeclaring its own transition.
 */
export const easeOut: Transition["ease"] = [0.16, 1, 0.3, 1]

export const revealTransition: Transition = {
  duration: 0.5,
  ease: easeOut,
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
}

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
}

/**
 * Marker class picked up by the no-JS `<noscript>` override in
 * `src/app/page.tsx`, which forces reveal-animated content back to its
 * final, fully visible state when JavaScript never runs.
 */
export const JS_REVEAL_CLASS = "js-reveal"
