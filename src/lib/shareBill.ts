import type { Bill, Person, RateMode, ReceiptItem, TipBase } from "@/types"

const HASH_PREFIX = "#s="

function isPerson(value: unknown): value is Person {
  if (!value || typeof value !== "object") return false
  const person = value as Person
  return typeof person.id === "string" && typeof person.name === "string" && typeof person.color === "string"
}

function isItem(value: unknown): value is ReceiptItem {
  if (!value || typeof value !== "object") return false
  const item = value as ReceiptItem
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.priceCents === "number" &&
    Array.isArray(item.assignees) &&
    item.assignees.every((id) => typeof id === "string")
  )
}

function isMode(value: unknown): value is RateMode {
  return value === "amount" || value === "percent"
}

function isTipBase(value: unknown): value is TipBase {
  return value === "subtotal" || value === "withTax"
}

export function billFromUnknown(value: unknown): Bill | null {
  if (!value || typeof value !== "object") return null
  const bill = value as Partial<Bill>
  if (!Array.isArray(bill.people) || !bill.people.every(isPerson)) return null
  if (!Array.isArray(bill.items) || !bill.items.every(isItem)) return null
  if (!isMode(bill.taxMode) || !isMode(bill.tipMode) || !isTipBase(bill.tipBase)) return null
  if (typeof bill.taxAmountCents !== "number" || typeof bill.taxPercent !== "number") return null
  if (typeof bill.tipAmountCents !== "number" || typeof bill.tipPercent !== "number") return null
  return {
    people: bill.people,
    items: bill.items.map((item) => ({
      ...item,
      emoji: typeof item.emoji === "string" ? item.emoji : null,
      marker: typeof item.marker === "string" ? item.marker : null,
    })),
    taxMode: bill.taxMode,
    taxAmountCents: bill.taxAmountCents,
    taxPercent: bill.taxPercent,
    tipMode: bill.tipMode,
    tipAmountCents: bill.tipAmountCents,
    tipPercent: bill.tipPercent,
    tipBase: bill.tipBase,
    place: typeof bill.place === "string" ? bill.place : null,
  }
}

export function encodeBill(bill: Bill): string {
  const json = JSON.stringify(bill)
  const bytes = new TextEncoder().encode(json)
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "")
}

export function decodeBill(payload: string): Bill | null {
  try {
    const padded = payload.replaceAll("-", "+").replaceAll("_", "/")
    const binary = atob(padded.padEnd(padded.length + ((4 - (padded.length % 4)) % 4), "="))
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    return billFromUnknown(JSON.parse(new TextDecoder().decode(bytes)))
  } catch {
    return null
  }
}

export function billFromHash(hash: string): Bill | null {
  if (!hash.startsWith(HASH_PREFIX)) return null
  return decodeBill(hash.slice(HASH_PREFIX.length))
}

export function writeBillHash(bill: Bill) {
  const hash = `${HASH_PREFIX}${encodeBill(bill)}`
  if (window.location.hash === hash) return
  const next = `${window.location.pathname}${window.location.search}${hash}`
  window.history.replaceState(null, "", next)
}

export function currentShareUrl(): string {
  return window.location.href
}
