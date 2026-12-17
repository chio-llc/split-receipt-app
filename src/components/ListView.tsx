import { Trash2 } from "lucide-react"
import { useState } from "react"

import { useBillState } from "@/bill-context"
import { PersonChips } from "@/components/PeopleBar"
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
  const { bill, updateItem, removeItem, toggleAssignee } = useBillState()

  if (bill.items.length === 0) {
    return (
      <p className="panel border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
        No lines yet. Add a photo, paste the check, or try the diner example.
      </p>
    )
  }

  return (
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PersonChips assignees={item.assignees} onToggle={(personId) => toggleAssignee(item.id, personId)} />
              <span className="text-xs text-muted-foreground">
                {unassigned
                  ? "Not assigned"
                  : item.assignees.length > 1
                    ? `Split ${item.assignees.length} ways · ${formatMoney(item.priceCents)}`
                    : formatMoney(item.priceCents)}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
