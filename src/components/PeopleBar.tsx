import { Check, Plus, X } from "lucide-react"

import { useBillState } from "@/bill-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export function PeopleBar() {
  const { bill, renamePerson, addPerson, removePerson } = useBillState()

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-end gap-2">
        <Button type="button" size="sm" variant="outline" onClick={addPerson}>
          <Plus />
          Add person
        </Button>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {bill.people.map((person) => (
          <div
            key={person.id}
            className="panel flex w-full items-center gap-1 px-2 py-1.5 sm:w-auto sm:min-w-44"
            style={{ borderTopColor: person.color, borderTopWidth: 3 }}
          >
            <Input
              aria-label={`Name for ${person.name}`}
              value={person.name}
              maxLength={24}
              className="border-0 bg-transparent shadow-none focus-visible:ring-0"
              onChange={(event) => renamePerson(person.id, event.target.value)}
            />
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label={`Remove ${person.name || "person"}`}
              onClick={() => removePerson(person.id)}
            >
              <X />
            </Button>
          </div>
        ))}
        {bill.people.length === 0 && (
          <p className="text-sm text-muted-foreground">Add at least one person to give items a home.</p>
        )}
      </div>
    </section>
  )
}

export function PersonChips({
  assignees,
  onToggle,
  onSplitEvenly,
}: {
  assignees: string[]
  onToggle: (personId: string) => void
  onSplitEvenly?: () => void
}) {
  const { bill } = useBillState()

  if (bill.people.length === 0) return null

  const everyone =
    bill.people.length > 1 && bill.people.every((person) => assignees.includes(person.id))

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {bill.people.map((person) => {
        const selected = assignees.includes(person.id)
        return (
          <button
            key={person.id}
            type="button"
            aria-pressed={selected}
            className={cn(
              "inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-medium",
              selected
                ? "text-white shadow-sm"
                : "border-border bg-background text-muted-foreground",
            )}
            style={selected ? { background: person.color, borderColor: person.color } : undefined}
            onClick={() => onToggle(person.id)}
          >
            {selected && <Check className="size-3.5" />}
            {person.name || "Unnamed"}
          </button>
        )
      })}
      {onSplitEvenly && bill.people.length > 1 && !everyone && (
        <button
          type="button"
          className="h-8 px-1 text-xs text-muted-foreground underline decoration-dotted underline-offset-4"
          onClick={onSplitEvenly}
        >
          Split evenly
        </button>
      )}
    </div>
  )
}
