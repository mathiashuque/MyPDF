import { Reveal } from "@/components/motion/reveal"

/** Shared section header: accent tick + H2, so every band opens the same way. */
export function SectionHeading({
  id,
  children,
}: {
  id: string
  children: React.ReactNode
}) {
  return (
    <Reveal className="flex flex-col gap-3">
      <span aria-hidden className="bg-brand h-1 w-10 rounded-full" />
      <h2 id={id} className="text-2xl font-semibold sm:text-3xl">
        {children}
      </h2>
    </Reveal>
  )
}
