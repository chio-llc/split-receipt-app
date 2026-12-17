import { Plus, X } from "lucide-react"

import { useBillState } from "@/bill-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function PeopleBar() {
  const { bill, renamePerson, addPerson, removePerson } = useBillState()

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">People</h2>
        <Button type="button" size="sm" variant="outline" onClick={addPerson}>
          <Plus />
          Add person
        </Button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {bill.people.map((person) => (
          <div
            key={person.id}
            className="flex min-w-40 items-center gap-1 rounded-xl border bg-card p-1.5"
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
}: {
  assignees: string[]
  onToggle: (personId: string) => void
}) {
  const { bill } = useBillState()

  if (bill.people.length === 0) return null

  return (
    <div className="flex flex-wrap gap-1">
      {bill.people.map((person) => {
        const selected = assignees.includes(person.id)
        return (
          <button
            key={person.id}
            type="button"
            aria-pressed={selected}
            className="rounded-full border px-2 py-0.5 text-xs font-medium"
            style={
              selected
                ? { background: person.color, borderColor: person.color, color: "#fff" }
                : { borderColor: person.color, color: person.color, background: "transparent" }
            }
            onClick={() => onToggle(person.id)}
          >
            {person.name || "Unnamed"}
          </button>
        )
      })}
    </div>
  )
}
