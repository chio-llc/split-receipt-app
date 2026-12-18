import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { ChevronDown, ChevronUp, CopyPlus, GripVertical, Plus } from "lucide-react"
import { useState, type PointerEvent, type ReactNode } from "react"

import { useBillState } from "@/bill-context"
import { ItemMark } from "@/components/ItemMark"
import { MoneyField } from "@/components/MoneyField"
import { PersonChips } from "@/components/PeopleBar"
import { TotalsPanel } from "@/components/TotalsPanel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatMoney } from "@/lib/money"
import { lineShareCents } from "@/lib/settle"
import { cn } from "@/lib/utils"
import type { ReceiptItem } from "@/types"

function columnFromDrop(id: string): string {
  return id.includes("::") ? id.split("::")[1] : id
}

function keepControl(event: PointerEvent) {
  event.stopPropagation()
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
  const { splitEvenly, toggleAssignee, duplicateItem, moveItem, updateItem, bill } = useBillState()
  const dragId = `${item.id}::${columnId}`
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: dragId })
  const shared = item.assignees.length > 1
  const needsPerson = columnId === "pool"
  const columnItems =
    columnId === "pool"
      ? bill.items.filter((entry) => entry.assignees.length === 0)
      : bill.items.filter((entry) => entry.assignees.includes(columnId))
  const columnIndex = columnItems.findIndex((entry) => entry.id === item.id)
  const columnIds = columnItems.map((entry) => entry.id)

  return (
    <article
      ref={setNodeRef}
      className={cn(
        "flex cursor-grab overflow-hidden rounded-xl border bg-background active:cursor-grabbing",
        needsPerson && "border-amber-700 bg-amber-50",
        isDragging && "opacity-40",
      )}
      aria-label={`Drag ${item.name} from anywhere on the card`}
      {...listeners}
    >
      <div
        className={cn(
          "flex w-9 shrink-0 flex-col items-center justify-center gap-1 border-r text-muted-foreground",
          needsPerson ? "border-amber-700 bg-amber-100 text-amber-900" : "border-black/5 bg-muted/40",
        )}
        aria-hidden="true"
      >
        <GripVertical className="size-5" />
      </div>
      <div className="min-w-0 flex-1 p-2">
      <div className="flex items-start gap-2">
        <ItemMark item={item} items={bill.items} size="sm" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Input
            aria-label={`Item name, currently ${item.name}`}
            value={item.name}
            onPointerDown={keepControl}
            onChange={(event) => updateItem(item.id, { name: event.target.value, emoji: null })}
          />
          <div className="flex items-center justify-between gap-2">
            <MoneyField
              cents={item.priceCents}
              label={`Price for ${item.name}`}
              className="w-24"
              onPointerDown={keepControl}
              onChange={(priceCents) => updateItem(item.id, { priceCents })}
            />
            <p className="min-w-0 flex-1 text-right text-xs text-muted-foreground tabular-nums">
              {shared ? `${formatMoney(portionCents ?? 0)} each` : formatMoney(item.priceCents)}
            </p>
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label={`Move ${item.name} up`}
              disabled={columnIndex <= 0}
              onPointerDown={keepControl}
              onClick={() => moveItem(item.id, -1, columnIds)}
            >
              <ChevronUp />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label={`Move ${item.name} down`}
              disabled={columnIndex < 0 || columnIndex >= columnItems.length - 1}
              onPointerDown={keepControl}
              onClick={() => moveItem(item.id, 1, columnIds)}
            >
              <ChevronDown />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label={`Copy ${item.name}`}
              onPointerDown={keepControl}
              onClick={() => duplicateItem(item.id)}
            >
              <CopyPlus />
            </Button>
          </div>
        </div>
      </div>
      <div className="mt-2" onPointerDown={keepControl}>
        <PersonChips
          assignees={item.assignees}
          onToggle={(personId) => toggleAssignee(item.id, personId)}
          onSplitEvenly={() => splitEvenly(item.id)}
        />
      </div>
      {needsPerson && <p className="mt-2 text-xs font-medium text-amber-900">Drag onto a person.</p>}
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
  alert,
  empty,
  children,
}: {
  id: string
  title: string
  total: string
  detail: string
  accent?: string
  alert?: boolean
  empty?: string
  children: ReactNode
}) {
  const { isOver, setNodeRef } = useDroppable({ id })

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "panel flex min-h-40 w-full min-w-0 flex-col",
        alert && "border-amber-700 bg-amber-50/70",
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
      <div className="flex min-h-24 flex-1 flex-col gap-2 p-2">
        {children}
        {empty && (
          <p className="flex flex-1 items-center justify-center rounded-xl border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
            {empty}
          </p>
        )}
      </div>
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
  const { bill, settlement, assignExclusive, addItem } = useBillState()
  const [activeDragId, setActiveDragId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  )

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
      <p className="text-xs text-muted-foreground">
        Drag a card from anywhere, or from the grip on its left. Lines in amber still need a person.
      </p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Column
          id="pool"
          title={unassigned.length === 0 ? "Not assigned" : `Assign ${unassigned.length}`}
          alert={unassigned.length > 0}
          empty={unassigned.length === 0 ? "New lines land here" : undefined}
          total={formatMoney(
            settlement.unassignedItemCents + settlement.unassignedTaxCents + settlement.unassignedTipCents,
          )}
          detail={
            unassigned.length === 0
              ? "Everything has a person"
              : `These lines still need a person · ${formatMoney(settlement.unassignedItemCents)} plus tax and tip`
          }
        >
          {unassigned.map((item) => (
            <DragCard key={`${item.id}::pool`} item={item} columnId="pool" portionCents={item.priceCents} />
          ))}
          <Button type="button" variant="outline" className="w-full" onClick={() => addItem()}>
            <Plus />
            Add line
          </Button>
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
              empty={items.length === 0 ? "Drop a line here" : undefined}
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
