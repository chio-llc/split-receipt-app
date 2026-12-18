import type { ReactNode } from "react"

export type GuideStep = {
  title: string
  detail: string
  body: ReactNode
}

export function StepList({ steps }: { steps: GuideStep[] }) {
  return (
    <ol className="flex flex-col gap-4">
      {steps.map((step, index) => (
        <li key={step.title} className="panel p-4 sm:p-5">
          <p className="text-xs font-semibold text-[oklch(0.55_0.16_32)]">
            Step {index + 1} of {steps.length}
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">{step.title}</h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">{step.detail}</p>
          <div className="mt-4">{step.body}</div>
        </li>
      ))}
    </ol>
  )
}
