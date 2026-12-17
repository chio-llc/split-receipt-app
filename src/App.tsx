import { Columns3, List, RotateCcw } from "lucide-react"
import { useState } from "react"

import { BillProvider, useBillState } from "@/bill-context"
import { BoardView } from "@/components/BoardView"
import { CaptureBar } from "@/components/CaptureBar"
import { DonateButton } from "@/components/DonateButton"
import { InstallHint } from "@/components/InstallHint"
import { LineComposer } from "@/components/LineComposer"
import { ListView } from "@/components/ListView"
import { PeopleBar } from "@/components/PeopleBar"
import { ShareButton } from "@/components/ShareButton"
import { StepList, type GuideStep } from "@/components/StepList"
import { TaxTipBar } from "@/components/TaxTipBar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { site } from "@/config"
import { formatMoney } from "@/lib/money"
import type { ViewMode } from "@/types"

const VIEWS: { id: ViewMode; label: string; icon: typeof List }[] = [
  { id: "board", label: "Board", icon: Columns3 },
  { id: "list", label: "List", icon: List },
]

function SplitReceiptApp() {
  const state = useBillState()
  const [resetOpen, setResetOpen] = useState(false)
  const saved = state.bill.items.length > 0
  const [active, setActive] = useState(saved ? 3 : 1)
  const [reached, setReached] = useState(saved ? 5 : 1)

  const goNext = (step: number) => {
    const next = Math.min(step + 1, 5)
    setActive(next)
    setReached((current) => Math.max(current, next))
  }

  const names = state.bill.people.map((person) => person.name || "Unnamed").join(", ")
  const unassigned = state.bill.items.filter((item) => item.assignees.length === 0).length
  const steps: GuideStep[] = [
    {
      title: "Who is splitting",
      detail: "Start with the people at the table. You can rename them or add more.",
      summary: names || "No one yet",
      body: <PeopleBar />,
      action: {
        label: "Next: add the lines",
        disabled: state.bill.people.length === 0,
        onClick: () => goNext(1),
      },
    },
    {
      title: "Add the lines",
      detail: "Type a name and a price. Take or upload a photo only if you already have the receipt.",
      summary: state.bill.items.length === 1 ? "1 line" : `${state.bill.items.length} lines`,
      body: (
        <div className="flex flex-col gap-4">
          <div className="hidden sm:block">
            <LineComposer />
          </div>
          <CaptureBar />
        </div>
      ),
      action: {
        label: "Next: assign each line",
        disabled: state.bill.items.length === 0,
        onClick: () => goNext(2),
      },
    },
    {
      title: "Assign each line",
      detail: "Drag a card onto a person, or tap the names on the card. Hold a card on a phone.",
      summary: unassigned === 0 ? "Every line has a person" : `${unassigned} still unassigned`,
      body: (
        <div className="flex flex-col gap-4">
          <div className="flex w-full max-w-xs rounded-full bg-white/80 p-1 ring-1 ring-black/5" role="tablist" aria-label="Receipt views">
            {VIEWS.map((entry) => {
              const Icon = entry.icon
              const selected = state.view === entry.id
              return (
                <Button
                  key={entry.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  size="sm"
                  variant={selected ? "default" : "ghost"}
                  className="flex-1"
                  onClick={() => state.setView(entry.id)}
                >
                  <Icon />
                  {entry.label}
                </Button>
              )
            })}
          </div>
          {state.view === "board" && <BoardView />}
          {state.view === "list" && <ListView />}
        </div>
      ),
      action: { label: "Next: tax and tip", onClick: () => goNext(3) },
    },
    {
      title: "Tax and tip",
      detail: "These fill in from a receipt when it lists them. Otherwise they stay at zero until you type them.",
      summary: `Tax ${formatMoney(state.settlement.taxCents)} · Tip ${formatMoney(state.settlement.tipCents)}`,
      body: <TaxTipBar />,
      action: { label: "Next: finish", onClick: () => goNext(4) },
    },
    {
      title: "This tool is free",
      detail: "If the split saved you the math, a donation keeps the page online.",
      summary: "Donate any time",
      body: <DonateButton className="bg-[#241c18] text-white hover:bg-[#241c18]/90" />,
    },
  ]

  return (
    <div className="min-h-svh bg-[radial-gradient(900px_420px_at_0%_-10%,oklch(0.93_0.03_70),transparent_55%),radial-gradient(700px_380px_at_100%_0%,oklch(0.94_0.025_40),transparent_50%),oklch(0.965_0.01_85)] text-foreground">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#241c18]/95 text-[#f6f1ea] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-3 sm:px-4">
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-heading text-xl leading-none tracking-tight sm:text-3xl">Split Receipt</h1>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 text-[#f6f1ea] hover:bg-white/10 hover:text-white"
            aria-label="Start over"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw />
          </Button>
          <ShareButton className="bg-white text-[#241c18] hover:bg-white/90" />
          <DonateButton compact className="border border-white/30 bg-transparent text-[#f6f1ea] hover:bg-white/10" />
        </div>
      </header>

      <main className={`mx-auto flex max-w-6xl flex-col gap-4 px-3 py-4 sm:px-4 ${active === 2 || active === 3 ? "pb-28 sm:pb-10" : "pb-10"}`}>
        <p className="max-w-xl text-sm text-muted-foreground">
          Five short steps. Finished ones stay collapsed, and Edit opens one again.
          {state.message ? ` ${state.message}` : ""}
        </p>
        <InstallHint />
        <StepList steps={steps} active={active} reached={reached} onEdit={setActive} />
        <footer className="pt-2 text-xs text-muted-foreground">
          Share this tool:{" "}
          <a className="underline underline-offset-2" href={site.shareUrl}>
            {site.shareUrl}
          </a>
        </footer>
      </main>
      {(active === 2 || active === 3) && (
        <div className="sm:hidden">
          <LineComposer />
        </div>
      )}

      <Dialog open={state.pasteOpen} onOpenChange={state.setPasteOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Paste the receipt</DialogTitle>
            <DialogDescription>
              One item per line, with the price at the end. Tax, tip, subtotal, and total lines are kept out of the items.
            </DialogDescription>
          </DialogHeader>
          <textarea
            aria-label="Receipt text"
            className="min-h-48 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            value={state.pasteText}
            onChange={(event) => state.setPasteText(event.target.value)}
            placeholder={"Burger 14.00\nFries 4.50\nTax 1.48\nTip 3.00"}
          />
          <DialogFooter>
            <Button type="button" onClick={() => state.applyPastedText()}>
              Use these lines
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={state.replaceOpen} onOpenChange={(open) => !open && state.cancelReplace()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replace the current items?</DialogTitle>
            <DialogDescription>
              The new receipt will clear assignments. Tax and tip update when the text includes them.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={state.cancelReplace}>
              Keep current
            </Button>
            <Button type="button" onClick={state.confirmReplace}>
              Replace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear this check?</DialogTitle>
            <DialogDescription>People go back to Person 1 and Person 2, and every line is removed from this browser.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                state.reset()
                setActive(1)
                setReached(1)
                setResetOpen(false)
              }}
            >
              Clear
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function App() {
  return (
    <BillProvider>
      <SplitReceiptApp />
    </BillProvider>
  )
}

export default App
