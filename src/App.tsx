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
    <div className="min-h-svh bg-[radial-gradient(900px_420px_at_0%_-10%,oklch(0.93_0.03_70),transparent_55%),radial-gradient(700px_380px_at_100%_0%,oklch(0.94_0.025_40),transparent_50%),oklch(0.965_0.01_85)] text-foreground">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#241c18]/95 text-[#f6f1ea] backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#e4cbb8] uppercase">Split the check</p>
            <h1 className="font-heading text-3xl leading-none tracking-tight">Split Receipt</h1>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-[#f6f1ea] hover:bg-white/10 hover:text-white"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw />
            Start over
          </Button>
          <DonateButton className="bg-white text-[#241c18] hover:bg-white/90" />
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 pb-32">
        <CaptureBar />
        <PeopleBar />
        <TaxTipBar />

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex rounded-full bg-white/80 p-1 shadow-[0_10px_30px_-18px_rgba(40,24,12,0.8)] ring-1 ring-black/5" role="tablist" aria-label="Receipt views">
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
        <div className="fixed inset-x-0 bottom-4 z-20 px-4">
          <div className="mx-auto flex max-w-6xl gap-5 overflow-x-auto rounded-3xl border border-white/70 bg-white/90 px-5 py-3 shadow-[0_18px_50px_-24px_rgba(40,24,12,0.65)] backdrop-blur">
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
