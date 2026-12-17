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
          <p className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Step {index + 1} of {steps.length}
          </p>
          <h2 className="font-heading text-xl tracking-tight sm:text-2xl">{step.title}</h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">{step.detail}</p>
          <div className="mt-4">{step.body}</div>
        </li>
      ))}
    </ol>
  )
}
