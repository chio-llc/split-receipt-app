import { allocateCents } from "@/lib/allocate"
import type { Bill, ReceiptItem } from "@/types"

export type PersonSettlement = {
  id: string
  itemCents: number
  taxCents: number
  tipCents: number
  totalCents: number
}

export type Settlement = {
  people: PersonSettlement[]
  unassignedItemCents: number
  unassignedTaxCents: number
  unassignedTipCents: number
  taxCents: number
  tipCents: number
  itemSubtotalCents: number
}

function allocateByWeights(totalCents: number, weights: number[]): number[] {
  if (weights.length === 0) return []
  const usable = weights.some((weight) => weight > 0) ? weights.map((weight) => Math.max(0, weight)) : null
  if (!usable || usable.every((weight) => weight === 0)) {
    const shares = weights.map(() => 0)
    shares[shares.length - 1] = Math.round(totalCents)
    return shares
  }
  return allocateCents(totalCents, usable)
}

export function settleBill(bill: Pick<Bill, "people" | "items" | "taxMode" | "taxAmountCents" | "taxPercent" | "tipMode" | "tipAmountCents" | "tipPercent" | "tipBase">): Settlement {
  const itemCentsByPerson = new Map(bill.people.map((person) => [person.id, 0]))
  let unassignedItemCents = 0

  for (const item of bill.items) {
    const assigneeIds = [...new Set(item.assignees)].filter((id) => itemCentsByPerson.has(id))
    if (assigneeIds.length === 0) {
      unassignedItemCents += item.priceCents
      continue
    }
    const shares = allocateCents(
      item.priceCents,
      assigneeIds.map(() => 1),
    )
    assigneeIds.forEach((id, index) => {
      itemCentsByPerson.set(id, (itemCentsByPerson.get(id) ?? 0) + shares[index])
    })
  }

  const assignedItemCents = [...itemCentsByPerson.values()].reduce((sum, cents) => sum + cents, 0)
  const itemSubtotalCents = assignedItemCents + unassignedItemCents
  const taxCents =
    bill.taxMode === "amount"
      ? Math.round(bill.taxAmountCents)
      : Math.round((itemSubtotalCents * bill.taxPercent) / 100)
  const tipBaseCents = bill.tipBase === "withTax" ? itemSubtotalCents + taxCents : itemSubtotalCents
  const tipCents =
    bill.tipMode === "amount"
      ? Math.round(bill.tipAmountCents)
      : Math.round((tipBaseCents * bill.tipPercent) / 100)

  const weights = [...bill.people.map((person) => itemCentsByPerson.get(person.id) ?? 0), unassignedItemCents]
  const taxShares = allocateByWeights(taxCents, weights)
  const tipShares = allocateByWeights(tipCents, weights)

  const people: PersonSettlement[] = bill.people.map((person, index) => {
    const itemCents = itemCentsByPerson.get(person.id) ?? 0
    const personTax = taxShares[index] ?? 0
    const personTip = tipShares[index] ?? 0
    return {
      id: person.id,
      itemCents,
      taxCents: personTax,
      tipCents: personTip,
      totalCents: itemCents + personTax + personTip,
    }
  })

  return {
    people,
    unassignedItemCents,
    unassignedTaxCents: taxShares[taxShares.length - 1] ?? 0,
    unassignedTipCents: tipShares[tipShares.length - 1] ?? 0,
    taxCents,
    tipCents,
    itemSubtotalCents,
  }
}

export function splitBetweenLabel(names: string[]): string | null {
  const people = names.map((name) => name.trim() || "Unnamed")
  if (people.length < 2) return null
  if (people.length === 2) return `Split between ${people[0]} and ${people[1]}`
  return `Split between ${people.slice(0, -1).join(", ")}, and ${people[people.length - 1]}`
}

export function lineShareCents(item: ReceiptItem, personId: string): number | null {
  const assigneeIds = [...new Set(item.assignees)]
  if (!assigneeIds.includes(personId)) return null
  const shares = allocateCents(
    item.priceCents,
    assigneeIds.map(() => 1),
  )
  return shares[assigneeIds.indexOf(personId)] ?? 0
}
