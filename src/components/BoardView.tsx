import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { CopyPlus, GripVertical, Users } from "lucide-react"
import { useState, type ReactNode } from "react"

import { useBillState } from "@/bill-context"
import { ItemMark } from "@/components/ItemMark"
import { PersonChips } from "@/components/PeopleBar"
import { TotalsPanel } from "@/components/TotalsPanel"
import { Button } from "@/components/ui/button"
import { formatMoney } from "@/lib/money"
import { lineShareCents } from "@/lib/settle"
import { cn } from "@/lib/utils"
import type { ReceiptItem } from "@/types"

function columnFromDrop(id: string): string {
  return id.includes("::") ? id.split("::")[1] : id
}

function DragCard({
  item,
  columnId,
  portionCents,
}: {
  item: ReceiptItem
  columnId: string
  portionCents: number | null
}) {
  const { assignExclusive, splitEvenly, toggleAssignee, duplicateItem, bill } = useBillState()
  const dragId = `${item.id}::${columnId}`
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: dragId })
  const shared = item.assignees.length > 1

  return (
    <article
      ref={setNodeRef}
      className={cn("rounded-xl border bg-background p-2", isDragging && "opacity-40")}
    >
      <div className="flex items-start gap-1">
        <button
          type="button"
          className="mt-0.5 flex size-11 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground active:cursor-grabbing"
          aria-label={`Drag ${item.name}`}
          {...listeners}
          {...attributes}
        >
          <GripVertical />
        </button>
        <ItemMark item={item} items={bill.items} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-sm font-medium">{item.name}</p>
            <p className="shrink-0 text-sm tabular-nums">{formatMoney(portionCents ?? item.priceCents)}</p>
          </div>
          {shared && (
            <p className="text-xs text-muted-foreground">Split {item.assignees.length} ways</p>
          )}
        </div>
      </div>
      <div className="mt-2 flex flex-col gap-2">
        <PersonChips assignees={item.assignees} onToggle={(personId) => toggleAssignee(item.id, personId)} />
        <div className="flex flex-wrap gap-1">
          <Button type="button" size="sm" variant="outline" onClick={() => splitEvenly(item.id)} disabled={bill.people.length < 2}>
            <Users />
            Everyone
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => duplicateItem(item.id)}>
            <CopyPlus />
            Copy
          </Button>
          {columnId !== "pool" && (
            <Button type="button" size="xs" variant="ghost" onClick={() => assignExclusive(item.id, null)}>
              Unassign
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

function Column({
  id,
  title,
  total,
  detail,
  accent,
  children,
}: {
  id: string
  title: string
  total: string
  detail: string
  accent?: string
  children: ReactNode
}) {
  const { isOver, setNodeRef } = useDroppable({ id })

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "panel flex w-[min(18rem,82vw)] shrink-0 snap-start flex-col",
        isOver && "ring-2 ring-primary",
      )}
      style={accent ? { borderTopColor: accent, borderTopWidth: 4 } : undefined}
    >
      <header className="px-3 py-3">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate text-sm font-medium">{title}</h3>
          <p className="font-heading text-2xl tabular-nums tracking-tight">{total}</p>
        </div>
        <p className="mt-1 text-xs text-muted-foreground tabular-nums">{detail}</p>
      </header>
      <div className="flex min-h-48 flex-1 flex-col gap-2 p-2">{children}</div>
    </section>
  )
}

function CardPreview({ item }: { item: ReceiptItem }) {
  return (
    <div className="w-64 rounded-xl border bg-card px-3 py-2 shadow-lg">
      <p className="text-sm font-medium">{item.name}</p>
      <p className="text-sm tabular-nums">{formatMoney(item.priceCents)}</p>
    </div>
  )
}

export function BoardView() {
  const { bill, settlement, assignExclusive } = useBillState()
  const [activeDragId, setActiveDragId] = useState<string | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  if (bill.items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed bg-card px-4 py-8 text-center text-sm text-muted-foreground">
        No lines yet. Add a receipt, then drag each item onto a person.
      </p>
    )
  }

  const activeItem = bill.items.find((item) => item.id === activeDragId?.split("::")[0])

  const onDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null)
    if (!event.over) return
    const itemId = String(event.active.id).split("::")[0]
    const column = columnFromDrop(String(event.over.id))
    assignExclusive(itemId, column === "pool" ? null : column)
  }

  const unassigned = bill.items.filter((item) => item.assignees.length === 0)

  return (
    <div className="flex flex-col gap-4">
    <TotalsPanel />
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={(event) => setActiveDragId(String(event.active.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveDragId(null)}
    >
      <p className="text-xs text-muted-foreground sm:hidden">Swipe sideways. Each person has a column.</p>
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
        <Column
          id="pool"
          title="Not assigned"
          total={formatMoney(
            settlement.unassignedItemCents + settlement.unassignedTaxCents + settlement.unassignedTipCents,
          )}
          detail={
            unassigned.length === 0
              ? "Everything has a person"
              : `Items ${formatMoney(settlement.unassignedItemCents)} · tax ${formatMoney(settlement.unassignedTaxCents)} · tip ${formatMoney(settlement.unassignedTipCents)}`
          }
        >
          {unassigned.map((item) => (
            <DragCard key={`${item.id}::pool`} item={item} columnId="pool" portionCents={item.priceCents} />
          ))}
        </Column>
        {bill.people.map((person) => {
          const personSettlement = settlement.people.find((row) => row.id === person.id)
          const items = bill.items.filter((item) => item.assignees.includes(person.id))
          return (
            <Column
              key={person.id}
              id={person.id}
              title={person.name || "Unnamed"}
              accent={person.color}
              total={formatMoney(personSettlement?.totalCents ?? 0)}
              detail={`Items ${formatMoney(personSettlement?.itemCents ?? 0)} · tax ${formatMoney(personSettlement?.taxCents ?? 0)} · tip ${formatMoney(personSettlement?.tipCents ?? 0)}`}
            >
              {items.map((item) => (
                <DragCard
                  key={`${item.id}::${person.id}`}
                  item={item}
                  columnId={person.id}
                  portionCents={lineShareCents(item, person.id)}
                />
              ))}
            </Column>
          )
        })}
      </div>
      <DragOverlay>{activeItem ? <CardPreview item={activeItem} /> : null}</DragOverlay>
    </DndContext>
    </div>
  )
}
