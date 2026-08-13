"use client"

import { MotionConfig } from "motion/react"

/**
 * Single ancestor for every homepage animation so reduced-motion handling
 * (transform/layout animations disabled, opacity preserved) is configured
 * once instead of per component.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
