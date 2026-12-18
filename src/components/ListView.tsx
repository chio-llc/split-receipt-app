import { ChevronDown, ChevronUp, CopyPlus, Trash2 } from "lucide-react"

import { useBillState } from "@/bill-context"
import { ItemMark } from "@/components/ItemMark"
import { MoneyField } from "@/components/MoneyField"
import { PersonChips } from "@/components/PeopleBar"
import { TotalsPanel } from "@/components/TotalsPanel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatMoney } from "@/lib/money"

export function ListView() {
  const { bill, updateItem, removeItem, toggleAssignee, splitEvenly, duplicateItem, moveItem } = useBillState()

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
      {bill.items.map((item, index) => {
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
