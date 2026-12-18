import { ChevronDown, ChevronUp, CopyPlus, Plus, Trash2 } from "lucide-react"
import { useState } from "react"

import { useBillState } from "@/bill-context"
import { ItemMark } from "@/components/ItemMark"
import { MoneyField } from "@/components/MoneyField"
import { PersonChips } from "@/components/PeopleBar"
import { TotalsPanel } from "@/components/TotalsPanel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatMoney } from "@/lib/money"

export function ListView() {
  const { bill, updateItem, removeItem, toggleAssignee, splitEvenly, duplicateItem, moveItem, addItem } = useBillState()
  const [itemized, setItemized] = useState(true)

  return (
    <div className="flex flex-col gap-4">
    <div className="flex justify-end">
      <Button type="button" size="sm" variant="outline" onClick={() => setItemized((current) => !current)}>
        {itemized ? "Hide itemized" : "Show itemized"}
      </Button>
    </div>
    {itemized && (
    <ul className="flex flex-col gap-2">
      {bill.items.length === 0 && (
        <li className="panel border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          No lines yet. Add one here.
        </li>
      )}
      {bill.items.map((item, index) => {
        const unassigned = item.assignees.length === 0
        return (
          <li
            key={item.id}
            className={unassigned ? "panel flex flex-col gap-3 border-amber-700 bg-amber-50 p-4" : "panel flex flex-col gap-3 p-4"}
          >
            <div className="flex flex-wrap items-center gap-2">
              <ItemMark item={item} items={bill.items} />
              <Input
                aria-label={`Item name, currently ${item.name}`}
                className="min-w-0 flex-1 basis-40"
                value={item.name}
                onChange={(event) => updateItem(item.id, { name: event.target.value, emoji: null })}
              />
              <MoneyField
                cents={item.priceCents}
                label={`Price for ${item.name}`}
                onChange={(priceCents) => updateItem(item.id, { priceCents })}
              />
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Move ${item.name} up`}
                disabled={index === 0}
                onClick={() => moveItem(item.id, -1, bill.items.map((entry) => entry.id))}
              >
                <ChevronUp />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Move ${item.name} down`}
                disabled={index === bill.items.length - 1}
                onClick={() => moveItem(item.id, 1, bill.items.map((entry) => entry.id))}
              >
                <ChevronDown />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Copy ${item.name}`}
                onClick={() => duplicateItem(item.id)}
              >
                <CopyPlus />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Remove ${item.name}`}
                onClick={() => removeItem(item.id)}
              >
                <Trash2 />
              </Button>
            </div>
            <PersonChips
              assignees={item.assignees}
              onToggle={(personId) => toggleAssignee(item.id, personId)}
              onSplitEvenly={() => splitEvenly(item.id)}
            />
            <p className="text-xs text-muted-foreground">
              {unassigned
                ? "Needs a person. Tap who shares this line."
                : item.assignees.length > 1
                  ? `Split ${item.assignees.length} ways · ${formatMoney(Math.round(item.priceCents / item.assignees.length))} each`
                  : `All of ${formatMoney(item.priceCents)} is on one person.`}
            </p>
          </li>
        )
      })}
      <li>
        <Button type="button" variant="outline" className="w-full" onClick={() => addItem()}>
          <Plus />
          Add line
        </Button>
      </li>
    </ul>
    )}
    <TotalsPanel />
    </div>
  )
}
