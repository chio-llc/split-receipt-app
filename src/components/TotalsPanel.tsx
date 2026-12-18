import { Check, Copy } from "lucide-react"
import { useState, type KeyboardEvent } from "react"

import { useBillState } from "@/bill-context"
import { Button } from "@/components/ui/button"
import { formatMoney } from "@/lib/money"
import { lineShareCents, splitBetweenLabel } from "@/lib/settle"
import type { ReceiptItem } from "@/types"

export function TotalsPanel() {
  const { bill, settlement } = useBillState()
  const [copied, setCopied] = useState(false)
  const [itemized, setItemized] = useState(false)
  const unassigned =
    settlement.unassignedItemCents + settlement.unassignedTaxCents + settlement.unassignedTipCents
  const checkTotal = settlement.people.reduce((sum, row) => sum + row.totalCents, 0) + unassigned
  const unassignedItems = bill.items.filter((item) => item.assignees.length === 0)

  const peopleOn = (item: ReceiptItem) => {
    const ids = new Set(item.assignees)
    return bill.people.filter((person) => ids.has(person.id)).map((person) => person.name || "Unnamed")
  }

  const copySummary = async () => {
    const lines = ["Split Receipt", ""]
    for (const row of settlement.people) {
      const person = bill.people.find((candidate) => candidate.id === row.id)
      lines.push(`${person?.name || "Unnamed"}: ${formatMoney(row.totalCents)}`)
      for (const item of bill.items) {
        const share = lineShareCents(item, row.id)
        if (share == null) continue
        const split = splitBetweenLabel(peopleOn(item))
        if (!itemized && !split) continue
        lines.push(`  ${item.name || "Untitled"}${split ? ` · ${split}` : ""} ${formatMoney(share)}`)
      }
      if (itemized) {
        lines.push(
          `  tax ${formatMoney(row.taxCents)} · tip ${formatMoney(row.tipCents)}`,
        )
      }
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

  const toggleItemized = () => setItemized((current) => !current)
  const onRowKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return
    event.preventDefault()
    toggleItemized()
  }

  if (bill.items.length === 0) return null

  return (
    <section className="panel overflow-hidden" aria-label="What each person owes">
      <div className="flex flex-col gap-3 border-b px-4 py-3">
        <h3 className="text-sm font-medium">Who owes what</h3>
        <div className="flex items-center justify-between gap-3">
          <Button type="button" size="sm" variant="outline" onClick={toggleItemized}>
            {itemized ? "Hide itemized" : "Show itemized"}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => void copySummary()}>
            {copied ? <Check /> : <Copy />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>
      <ul>
        {settlement.people.map((row) => {
          const person = bill.people.find((candidate) => candidate.id === row.id)
          const lines = bill.items.flatMap((item) => {
            const share = lineShareCents(item, row.id)
            if (share == null) return []
            return [{ id: item.id, name: item.name, share, split: splitBetweenLabel(peopleOn(item)) }]
          })
          const sharedLines = lines.filter((line) => line.split)
          return (
            <li
              key={row.id}
              className="cursor-pointer border-b px-4 py-3"
              role="button"
              tabIndex={0}
              aria-expanded={itemized}
              onClick={toggleItemized}
              onKeyDown={onRowKeyDown}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: person?.color }}
                    aria-hidden
                  />
                  <p className="truncate text-sm font-medium">{person?.name || "Unnamed"}</p>
                </div>
                <p className="font-heading text-xl tabular-nums tracking-tight">{formatMoney(row.totalCents)}</p>
              </div>
              {!itemized && sharedLines.length > 0 && (
                <ul className="mt-2 ml-4 flex flex-col gap-1 text-xs text-muted-foreground">
                  {sharedLines.map((line) => (
                    <li key={line.id}>
                      {line.name || "Untitled"} · {line.split}
                    </li>
                  ))}
                </ul>
              )}
              {itemized && (
                <ul className="mt-2 ml-4 flex flex-col gap-1 text-xs text-muted-foreground tabular-nums">
                  {lines.map((line) => (
                    <li key={line.id} className="flex justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block truncate">{line.name || "Untitled"}</span>
                        {line.split && <span className="block">{line.split}</span>}
                      </span>
                      <span>{formatMoney(line.share)}</span>
                    </li>
                  ))}
                  <li className="flex justify-between gap-3">
                    <span>Tax</span>
                    <span>{formatMoney(row.taxCents)}</span>
                  </li>
                  <li className="flex justify-between gap-3">
                    <span>Tip</span>
                    <span>{formatMoney(row.tipCents)}</span>
                  </li>
                </ul>
              )}
            </li>
          )
        })}
        {unassigned !== 0 && (
          <li
            className="cursor-pointer border-b bg-amber-50 px-4 py-3 text-sm"
            role="button"
            tabIndex={0}
            aria-expanded={itemized}
            onClick={toggleItemized}
            onKeyDown={onRowKeyDown}
          >
            <div className="flex items-baseline justify-between gap-4">
              <p>Not on a person yet</p>
              <p className="tabular-nums">{formatMoney(unassigned)}</p>
            </div>
            {itemized && unassignedItems.length > 0 && (
              <ul className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground tabular-nums">
                {unassignedItems.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span className="truncate">{item.name || "Untitled"}</span>
                    <span>{formatMoney(item.priceCents)}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        )}
        <li
          className="flex cursor-pointer items-baseline justify-between gap-4 px-4 py-3"
          role="button"
          tabIndex={0}
          aria-expanded={itemized}
          onClick={toggleItemized}
          onKeyDown={onRowKeyDown}
        >
          <p className="text-sm text-muted-foreground">Check total</p>
          <p className="font-heading text-lg tabular-nums">{formatMoney(checkTotal)}</p>
        </li>
      </ul>
    </section>
  )
}
