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
    await navigator.clipboard.writeText(lines.join("\n"))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  if (bill.items.length === 0) return null

  return (
    <section className="flex flex-col gap-3" aria-label="What each person owes">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium">Totals</h3>
        <Button type="button" size="sm" variant="outline" onClick={() => void copySummary()}>
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy totals"}
        </Button>
      </div>
      {unassigned !== 0 && (
        <p className="rounded-2xl border border-amber-700/30 bg-amber-500/10 px-3 py-2 text-sm">
          {formatMoney(unassigned)} is not on a person yet, including that share of tax and tip.
        </p>
      )}
      <ul className="grid gap-2 sm:grid-cols-2">
        {settlement.people.map((row) => {
          const person = bill.people.find((candidate) => candidate.id === row.id)
          return (
            <li
              key={row.id}
              className="rounded-2xl border bg-card px-4 py-3"
              style={{ borderTopColor: person?.color, borderTopWidth: 4 }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-sm text-muted-foreground">{person?.name || "Unnamed"}</p>
                <p className="font-heading text-2xl tabular-nums tracking-tight">{formatMoney(row.totalCents)}</p>
              </div>
              <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                Items {formatMoney(row.itemCents)} · Tax {formatMoney(row.taxCents)} · Tip {formatMoney(row.tipCents)}
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
