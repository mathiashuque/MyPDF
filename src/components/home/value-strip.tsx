import { Clock, ShieldCheck, Download } from "lucide-react"

import { Reveal } from "./reveal"

const VALUES = [
  {
    icon: Clock,
    title: "Short-lived processing",
    description:
      "Files are processed on the server for each request and are not stored afterward.",
  },
  {
    icon: ShieldCheck,
    title: "No account required",
    description: "Use every tool immediately — no sign-up or login.",
  },
  {
    icon: Download,
    title: "Clear output, on demand",
    description: "Upload, process, and download the result directly.",
  },
]

export function ValueStrip() {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {VALUES.map((value, index) => (
        <li key={value.title} className="h-full">
          <Reveal delay={index * 0.06} className="h-full">
            <div className="border-border bg-card flex h-full flex-col gap-2 rounded-xl border p-5">
              <value.icon aria-hidden className="text-brand size-5" />
              <p className="text-foreground font-medium">{value.title}</p>
              <p className="text-muted-foreground text-sm">
                {value.description}
              </p>
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  )
}
