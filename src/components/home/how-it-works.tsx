import { Reveal } from "./reveal"

const STEPS = [
  {
    title: "Choose a tool",
    description: "Pick merge, split, or a conversion from the navigation.",
  },
  {
    title: "Upload & configure",
    description: "Add your file and set any options the tool needs.",
  },
  {
    title: "Download the result",
    description: "Get your processed file back in seconds.",
  },
]

export function HowItWorks() {
  return (
    <ol className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {STEPS.map((step, index) => (
        <li key={step.title} className="h-full">
          <Reveal delay={index * 0.06} className="h-full">
            <div className="border-border bg-card flex h-full flex-col gap-2 rounded-xl border p-5">
              <span className="bg-brand/10 text-brand flex size-8 items-center justify-center rounded-full text-sm font-semibold">
                {index + 1}
              </span>
              <p className="text-foreground font-medium">{step.title}</p>
              <p className="text-muted-foreground text-sm">
                {step.description}
              </p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  )
}
