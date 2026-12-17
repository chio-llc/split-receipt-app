import { CopyPlus, Trash2, Users } from "lucide-react"
import { useState } from "react"

import { useBillState } from "@/bill-context"
import { ItemMark } from "@/components/ItemMark"
import { PersonChips } from "@/components/PeopleBar"
import { TotalsPanel } from "@/components/TotalsPanel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatMoney, parseMoneyInput } from "@/lib/money"

function PriceField({ cents, onChange, label }: { cents: number; onChange: (cents: number) => void; label: string }) {
  const [text, setText] = useState(() => (cents / 100).toFixed(2))
  const [focused, setFocused] = useState(false)

  return (
    <Input
      aria-label={label}
      inputMode="decimal"
      className="w-28 shrink-0 tabular-nums"
      value={focused ? text : (cents / 100).toFixed(2)}
      onFocus={() => {
        setFocused(true)
        setText((cents / 100).toFixed(2))
      }}
      onBlur={() => setFocused(false)}
      onChange={(event) => {
        setText(event.target.value)
        const parsed = parseMoneyInput(event.target.value)
        if (parsed != null) onChange(parsed)
      }}
    />
  )
}

export function ListView() {
  const { bill, updateItem, removeItem, toggleAssignee, splitEvenly, duplicateItem } = useBillState()

  if (bill.items.length === 0) {
    return (
      <p className="panel border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
        No lines yet. Add a photo, paste the check, or add a line.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
    <TotalsPanel />
    <ul className="flex flex-col gap-2">
      {bill.items.map((item) => {
        const unassigned = item.assignees.length === 0
        return (
          <li
            key={item.id}
            className="panel flex flex-col gap-3 p-4"
            style={unassigned ? { boxShadow: "inset 3px 0 0 #b45309" } : undefined}
          >
            <div className="flex flex-wrap items-center gap-2">
              <ItemMark item={item} items={bill.items} />
              <Input
                aria-label={`Item name, currently ${item.name}`}
                className="min-w-0 flex-1 basis-40"
                value={item.name}
                onChange={(event) => updateItem(item.id, { name: event.target.value })}
              />
              <PriceField
                cents={item.priceCents}
                label={`Price for ${item.name}`}
                onChange={(priceCents) => updateItem(item.id, { priceCents })}
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={`Remove ${item.name}`}
                onClick={() => removeItem(item.id)}
              >
                <Trash2 />
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PersonChips assignees={item.assignees} onToggle={(personId) => toggleAssignee(item.id, personId)} />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={bill.people.length < 2}
                onClick={() => splitEvenly(item.id)}
              >
                <Users />
                Everyone
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => duplicateItem(item.id)}>
                <CopyPlus />
                Copy line
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {unassigned
                ? "Tap the people who share this line. They split the price evenly."
                : item.assignees.length > 1
                  ? `Split ${item.assignees.length} ways · ${formatMoney(Math.round(item.priceCents / item.assignees.length))} each`
                  : `All of ${formatMoney(item.priceCents)} is on one person.`}
            </p>
          </li>
        )
      })}
    </ul>
    </div>
  )
}
