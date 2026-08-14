"use client"

import { MotionConfig } from "motion/react"

/**
 * Single ancestor for every animation in the app so reduced-motion handling
 * (transform/layout animations disabled, opacity preserved) is configured
 * once in the localized layout instead of per component.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
