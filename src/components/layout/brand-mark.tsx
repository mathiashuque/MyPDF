import { cn } from "@/lib/utils"

/**
 * Code-native MyPDF glyph: a sheet with a folded corner and two ruled lines,
 * set on a brand-gradient tile. Decorative — the wordmark next to it carries
 * the accessible name.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "from-brand to-brand-strong text-brand-foreground grid size-8 shrink-0 place-items-center rounded-[0.6rem] bg-gradient-to-br shadow-[0_2px_8px_-2px_var(--brand)]",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[60%]"
      >
        <path d="M14 3H7.5A1.5 1.5 0 0 0 6 4.5v15A1.5 1.5 0 0 0 7.5 21h9a1.5 1.5 0 0 0 1.5-1.5V7z" />
        <path d="M14 3v4h4" />
        <path d="M9.5 12.5h5" />
        <path d="M9.5 16h3" />
      </svg>
    </span>
  )
}
