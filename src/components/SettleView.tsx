import { Check, Copy } from "lucide-react"
import { useState } from "react"

import { useBillState } from "@/bill-context"
import { ItemMark } from "@/components/ItemMark"
import { Button } from "@/components/ui/button"
import { formatMoney } from "@/lib/money"

export function SettleView() {
  const { bill, settlement, setView } = useBillState()
  const [copied, setCopied] = useState(false)
  const unassignedTotal =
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
    if (unassignedTotal !== 0) {
      lines.push("")
      lines.push(`Not assigned yet: ${formatMoney(unassignedTotal)}`)
    }
    await navigator.clipboard.writeText(lines.join("\n"))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  if (bill.items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed bg-card px-4 py-8 text-center text-sm text-muted-foreground">
        Add receipt lines first. This view shows what each person owes, including their share of tax and tip.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {unassignedTotal !== 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-700/30 bg-amber-500/10 px-3 py-2 text-sm">
          <p>{formatMoney(unassignedTotal)} is not on a person yet, including that share of tax and tip.</p>
          <Button type="button" size="sm" variant="outline" onClick={() => setView("list")}>
            Assign items
          </Button>
        </div>
      )}
      <div className="flex justify-end">
        <Button type="button" size="sm" variant="outline" onClick={() => void copySummary()}>
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy summary"}
        </Button>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {settlement.people.map((row) => {
          const person = bill.people.find((candidate) => candidate.id === row.id)
          return (
            <li key={row.id} className="panel p-5" style={{ borderTopColor: person?.color, borderTopWidth: 4 }}>
              <p className="text-sm text-muted-foreground">{person?.name || "Unnamed"}</p>
              <p className="mt-1 font-heading text-4xl tabular-nums tracking-tight">{formatMoney(row.totalCents)}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {bill.items
                  .filter((item) => item.assignees.includes(row.id))
                  .map((item) => (
                    <ItemMark key={item.id} item={item} items={bill.items} size="sm" />
                  ))}
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Items</dt>
                  <dd className="tabular-nums">{formatMoney(row.itemCents)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd className="tabular-nums">{formatMoney(row.taxCents)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Tip</dt>
                  <dd className="tabular-nums">{formatMoney(row.tipCents)}</dd>
                </div>
              </dl>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
