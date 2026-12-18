import { Check, Copy } from "lucide-react"
import { useState } from "react"

import { useBillState } from "@/bill-context"
import { Button } from "@/components/ui/button"
import { formatMoney } from "@/lib/money"

export function TotalsPanel() {
  const { bill, settlement } = useBillState()
  const [copied, setCopied] = useState(false)
  const unassigned =
    settlement.unassignedItemCents + settlement.unassignedTaxCents + settlement.unassignedTipCents
  const checkTotal = settlement.people.reduce((sum, row) => sum + row.totalCents, 0) + unassigned

  const copySummary = async () => {
    const lines = ["Split Receipt", ""]
    for (const row of settlement.people) {
      const person = bill.people.find((candidate) => candidate.id === row.id)
      lines.push(`${person?.name || "Unnamed"}: ${formatMoney(row.totalCents)}`)
      lines.push(
        `  items ${formatMoney(row.itemCents)} · tax ${formatMoney(row.taxCents)} · tip ${formatMoney(row.tipCents)}`,
      )
    }
    if (unassigned !== 0) {
      lines.push("")
      lines.push(`Not assigned yet: ${formatMoney(unassigned)}`)
    }
    lines.push(`Check: ${formatMoney(checkTotal)}`)
    await navigator.clipboard.writeText(lines.join("\n"))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  if (bill.items.length === 0) return null

  return (
    <section className="panel overflow-hidden" aria-label="What each person owes">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <h3 className="text-sm font-medium">Who owes what</h3>
        <Button type="button" size="sm" variant="ghost" onClick={() => void copySummary()}>
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <ul>
        {settlement.people.map((row) => {
          const person = bill.people.find((candidate) => candidate.id === row.id)
          const breakdown =
            row.taxCents === 0 && row.tipCents === 0
              ? null
              : `Items ${formatMoney(row.itemCents)} · tax ${formatMoney(row.taxCents)} · tip ${formatMoney(row.tipCents)}`
          return (
            <li key={row.id} className="flex items-start justify-between gap-4 border-b px-4 py-3 last:border-b-0">
              <div className="flex min-w-0 items-start gap-2">
                <span
                  className="mt-1.5 size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: person?.color }}
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{person?.name || "Unnamed"}</p>
                  {breakdown && <p className="text-xs text-muted-foreground tabular-nums">{breakdown}</p>}
                </div>
              </div>
              <p className="font-heading text-xl tabular-nums tracking-tight">{formatMoney(row.totalCents)}</p>
            </li>
          )
        })}
        {unassigned !== 0 && (
          <li className="flex items-baseline justify-between gap-4 border-b bg-amber-50 px-4 py-3 text-sm">
            <p>Not on a person yet</p>
            <p className="tabular-nums">{formatMoney(unassigned)}</p>
          </li>
        )}
        <li className="flex items-baseline justify-between gap-4 px-4 py-3">
          <p className="text-sm text-muted-foreground">Check total</p>
          <p className="font-heading text-lg tabular-nums">{formatMoney(checkTotal)}</p>
        </li>
      </ul>
    </section>
  )
}
