import { billFromHash } from "@/lib/shareBill"
import type { Bill, Person } from "@/types"

export const PERSON_COLORS = [
  "#b42318",
  "#1d6a8a",
  "#3f6b4e",
  "#b26a1a",
  "#6941a5",
  "#9a3d62",
  "#3d5c4a",
  "#8a4b2f",
]

const STORAGE_KEY = "split-receipt-bill-v1"

export function createId(): string {
  return crypto.randomUUID()
}

export function createBill(): Bill {
  return {
    people: [
      { id: createId(), name: "Person 1", color: PERSON_COLORS[0] },
      { id: createId(), name: "Person 2", color: PERSON_COLORS[1] },
    ],
    items: [],
    taxMode: "percent",
    taxAmountCents: 0,
    taxPercent: 0,
    tipMode: "percent",
    tipAmountCents: 0,
    tipPercent: 0,
    tipBase: "subtotal",
  }
}

function isPerson(value: unknown): value is Person {
  if (!value || typeof value !== "object") return false
  const person = value as Person
  return typeof person.id === "string" && typeof person.name === "string" && typeof person.color === "string"
}

export function loadInitialBill(): Bill {
  if (typeof window !== "undefined") {
    const shared = billFromHash(window.location.hash)
    if (shared) return shared
  }
  return loadBill()
}

export function loadBill(): Bill {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createBill()
    const parsed = JSON.parse(raw) as Partial<Bill>
    if (!Array.isArray(parsed.people) || !parsed.people.every(isPerson) || !Array.isArray(parsed.items)) {
      return createBill()
    }
    const fresh = createBill()
    const people = parsed.people.length > 0 ? parsed.people : fresh.people
    const oldDefaults =
      people.length === 2 &&
      ((people[0].name === "Alex" && people[1].name === "Jordan") ||
        (people[0].name === "Jane" && people[1].name === "John"))
    const renamed = oldDefaults
      ? [
          { ...people[0], name: "Person 1" },
          { ...people[1], name: "Person 2" },
        ]
      : people
    return {
      ...fresh,
      ...parsed,
      people: renamed,
      items: parsed.items
        .filter(
          (item) =>
            item &&
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.priceCents === "number" &&
            Array.isArray(item.assignees),
        )
        .map((item) => ({
          ...item,
          emoji: typeof item.emoji === "string" ? item.emoji : null,
          marker: typeof item.marker === "string" ? item.marker : null,
        })),
    }
  } catch {
    return createBill()
  }
}

export function saveBill(bill: Bill) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bill))
  } catch {
    // Private mode and full storage can reject writes. The bill still works for this visit.
  }
}

export function nextPersonColor(people: Person[]): string {
  const used = new Set(people.map((person) => person.color))
  return PERSON_COLORS.find((color) => !used.has(color)) ?? PERSON_COLORS[people.length % PERSON_COLORS.length]
}
