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

  const steps: GuideStep[] = [
    {
      title: "Who is splitting",
      detail: "Rename the people at the table. Add someone if there are more than two. Each person keeps their own color.",
      body: <PeopleBar />,
    },
    {
      title: "Add the lines",
      detail: "Type an item and its price, or take a photo of the receipt. The emoji is guessed from the name. You can also add lines in the next step.",
      body: (
        <div className="flex flex-col gap-4">
          <div className="hidden sm:block">
            <LineComposer />
          </div>
          <CaptureBar />
        </div>
      ),
    },
    {
      title: "Assign each line",
      detail: "Tap a name on a card to share that line. A check means they are on it, and gray means they are not. Drag a card onto a person if that is easier. Amber cards still need someone. Who owes what is the list under the cards, and Show itemized opens the lines behind each total.",
      body: (
        <div className="flex flex-col gap-4">
          <div className="hidden sm:block">
            <LineComposer />
          </div>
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
    },
    {
      title: "Tax and tip",
      detail: `A photo fills these in when the receipt lists them. Otherwise leave them at zero or type the amounts. They split by what each person ordered. Tax is ${formatMoney(state.settlement.taxCents)} and tip is ${formatMoney(state.settlement.tipCents)}.`,
      body: <TaxTipBar />,
    },
    {
      title: "This tool is free",
      detail: "The split is free to use. A donation helps keep this page online.",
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

      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-3 py-4 pb-28 sm:px-4 sm:pb-10">
        <p className="max-w-xl text-sm text-muted-foreground">
          Work down the page. Every step stays open, so you can fix a name or add a line without going back.
          {state.message ? ` ${state.message}` : ""}
        </p>
        <InstallHint />
        <StepList steps={steps} />
        <footer className="pt-2 text-xs text-muted-foreground">
          Share sends this split. The other person opens the link and continues where you left off. This browser keeps a copy too.{" "}
          <a className="underline underline-offset-2" href={site.shareUrl}>
            Blank page
          </a>
        </footer>
      </main>
      <div className="sm:hidden">
        <LineComposer />
      </div>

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
