import { Columns3, List, ReceiptText, RotateCcw } from "lucide-react"
import { useState } from "react"

import { BillProvider, useBillState } from "@/bill-context"
import { BoardView } from "@/components/BoardView"
import { CaptureBar } from "@/components/CaptureBar"
import { DonateButton } from "@/components/DonateButton"
import { ListView } from "@/components/ListView"
import { PeopleBar } from "@/components/PeopleBar"
import { SettleView } from "@/components/SettleView"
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
  { id: "list", label: "List", icon: List },
  { id: "board", label: "Board", icon: Columns3 },
  { id: "settle", label: "Settle", icon: ReceiptText },
]

function SplitReceiptApp() {
  const state = useBillState()
  const [resetOpen, setResetOpen] = useState(false)
  const unassigned =
    state.settlement.unassignedItemCents +
    state.settlement.unassignedTaxCents +
    state.settlement.unassignedTipCents

  return (
    <div className="min-h-svh bg-[linear-gradient(180deg,oklch(0.97_0.018_90),oklch(0.93_0.03_80))] text-foreground">
      <header className="border-b bg-card/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4">
          <div className="min-w-0 flex-1">
            <p className="font-serif text-2xl tracking-tight" style={{ fontFamily: "Palatino, Georgia, serif" }}>
              Split Receipt
            </p>
            <p className="text-sm text-muted-foreground">Assign the lines. Tax and tip follow the food.</p>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={() => setResetOpen(true)}>
            <RotateCcw />
            Start over
          </Button>
          <DonateButton />
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 pb-28">
        <CaptureBar />
        <PeopleBar />
        <TaxTipBar />

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex rounded-xl bg-card p-1 ring-1 ring-foreground/10" role="tablist" aria-label="Receipt views">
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
                  onClick={() => state.setView(entry.id)}
                >
                  <Icon />
                  {entry.label}
                </Button>
              )
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            {state.view === "list" && "Tap a name on a line. Tap again to share it."}
            {state.view === "board" && "Drag a line onto a person, or split it evenly."}
            {state.view === "settle" && "What each person pays, ready to copy."}
          </p>
        </div>

        {state.view === "list" && <ListView />}
        {state.view === "board" && <BoardView />}
        {state.view === "settle" && <SettleView />}

        <footer className="pt-4 text-xs text-muted-foreground">
          Share this tool:{" "}
          <a className="underline underline-offset-2" href={site.shareUrl}>
            {site.shareUrl}
          </a>
        </footer>
      </main>

      {state.bill.items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-card/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-4 py-3">
            {state.settlement.people.map((row) => {
              const person = state.bill.people.find((candidate) => candidate.id === row.id)
              return (
                <div key={row.id} className="min-w-24">
                  <p className="truncate text-xs" style={{ color: person?.color }}>
                    {person?.name || "Unnamed"}
                  </p>
                  <p className="text-lg font-semibold tabular-nums">{formatMoney(row.totalCents)}</p>
                </div>
              )
            })}
            {unassigned !== 0 && (
              <div className="min-w-28">
                <p className="text-xs text-amber-800">Unassigned</p>
                <p className="text-lg font-semibold tabular-nums">{formatMoney(unassigned)}</p>
              </div>
            )}
          </div>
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
            <DialogDescription>People go back to Alex and Jordan, and every line is removed from this browser.</DialogDescription>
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
