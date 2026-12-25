import { expandItemName, venueFor } from "@/lib/inferReceipt"
import type { ParsedReceipt } from "@/types"

const MONEY =
  /(?<![\d.])(-?)\$?\s*(-?)(\d{1,5}(?:,\d{3})*\.\d{2})(?![\d.])/g

type MoneyHit = {
  cents: number
  index: number
  end: number
}

function moneyHits(line: string): MoneyHit[] {
  const found: MoneyHit[] = []
  for (const match of line.matchAll(MONEY)) {
    const negative = match[1] === "-" || match[2] === "-"
    const raw = match[3].replace(/,/g, "")
    let cents = Math.round(Number(raw) * 100)
    if (negative) cents = -cents
    const index = match.index ?? 0
    const end = index + match[0].length
    if (line[index - 1] === "(" && line[end] === ")") cents = -Math.abs(cents)
    found.push({ cents, index, end })
  }
  return found
}

function cleanName(raw: string): string {
  const withoutPrices = raw.replace(new RegExp(MONEY.source, "g"), " ")
  return withoutPrices
    .replace(/\s+/g, " ")
    .replace(/[.\s·•\-–—_:]+$/g, "")
    .replace(/^\d+\s*[x×]\s+/i, "")
    .replace(/^[-*•·]+\s*/, "")
    .replace(/^\d{1,2}\s+(?!(?:oz|lb|lbs|ct|pk|pack|pc|pcs)\b)/i, "")
    .trim()
}

type LineKind = "item" | "tax" | "tip" | "subtotal" | "total" | "ignore"

function classify(name: string): LineKind {
  const normalized = name
    .toLowerCase()
    .replace(/\d+(?:\.\d+)?\s*%/g, " ")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  if (!normalized) return "item"
  if (/^(?:grand\s+)?total$/.test(normalized) || /^(?:amount|balance|total) due$/.test(normalized)) {
    return "total"
  }
  if (isSubtotalName(normalized)) return "subtotal"
  if (/\btax\b/.test(normalized) || ["vat", "gst", "hst"].includes(normalized)) return "tax"
  if (/\btip\b/.test(normalized) || normalized === "gratuity" || normalized === "service charge") {
    return "tip"
  }
  if (
    /^(?:cash|change|payment|visa|mastercard|amex|american express|discover|debit|credit|card|tender|approval|auth|balance|thank you|server|cashier|table|guest|check|order|phone|tel|date|time|qty|item|description|price|amount)$/.test(
      normalized,
    )
  ) {
    return "ignore"
  }
  return "item"
}

function editDistance(left: string, right: string): number {
  const rows = left.length + 1
  const cols = right.length + 1
  const grid = Array.from({ length: rows }, () => Array<number>(cols).fill(0))
  for (let row = 0; row < rows; row += 1) grid[row][0] = row
  for (let col = 0; col < cols; col += 1) grid[0][col] = col
  for (let row = 1; row < rows; row += 1) {
    for (let col = 1; col < cols; col += 1) {
      const cost = left[row - 1] === right[col - 1] ? 0 : 1
      grid[row][col] = Math.min(grid[row - 1][col] + 1, grid[row][col - 1] + 1, grid[row - 1][col - 1] + cost)
    }
  }
  return grid[left.length][right.length]
}

function isSubtotalName(normalized: string): boolean {
  if (/\bsub\s*total\b/.test(normalized) || /\bsub\s*ttl\b/.test(normalized)) return true
  return normalized.split(" ").some((word) => word.length >= 6 && editDistance(word, "subtotal") <= 2)
}

function priceOnly(line: string): boolean {
  const hits = moneyHits(line)
  if (hits.length === 0) return false
  return cleanName(line.slice(0, hits[hits.length - 1].index)) === ""
}

function joinSplitLines(lines: string[]): string[] {
  const joined: string[] = []
  for (const line of lines) {
    const previous = joined[joined.length - 1]
    if (priceOnly(line) && previous && moneyHits(previous).length === 0) {
      joined[joined.length - 1] = `${previous} ${line}`
      continue
    }
    joined.push(line)
  }
  return joined
}

function headerPlace(lines: string[]): string | null {
  for (const line of lines) {
    if (moneyHits(line).length > 0) break
    const name = cleanName(line)
    if (!name || name.length > 48 || /^\d+$/.test(name)) continue
    if (classify(name) !== "item") continue
    return name
  }
  return null
}

export function parseReceipt(text: string): ParsedReceipt {
  const lines = joinSplitLines(text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean))
  const place = headerPlace(lines)
  const items: ParsedReceipt["items"] = []
  let taxCents: number | null = null
  let tipCents: number | null = null
  let subtotalCents: number | null = null
  let totalCents: number | null = null

  for (const line of lines) {
    const hits = moneyHits(line)
    if (hits.length === 0) continue
    const hit = hits[hits.length - 1]
    const name = cleanName(line.slice(0, hit.index))
    const kind = classify(name)

    if (kind === "ignore") continue
    if (kind === "tax" && hit.cents > 0) {
      taxCents = (taxCents ?? 0) + hit.cents
      continue
    }
    if (kind === "tip" && hit.cents > 0) {
      tipCents = (tipCents ?? 0) + hit.cents
      continue
    }
    if (kind === "subtotal" && hit.cents > 0) {
      subtotalCents = hit.cents
      continue
    }
    if (kind === "total" && hit.cents > 0) {
      totalCents = hit.cents
      continue
    }
    if (kind === "item" && hit.cents !== 0 && name) {
      items.push({ name, priceCents: hit.cents })
    }
  }

  const venue = venueFor(place, items.map((item) => item.name))
  for (const item of items) item.name = expandItemName(item.name, venue)

  if (taxCents == null && subtotalCents != null && totalCents != null) {
    const implied = totalCents - subtotalCents - (tipCents ?? 0)
    if (implied > 0 && implied <= Math.round(subtotalCents * 0.3)) {
      taxCents = implied
    }
  }

  return { items, taxCents, tipCents, subtotalCents, totalCents, place }
}

export function receiptCharges(parsed: ParsedReceipt) {
  return {
    taxMode: parsed.taxCents != null ? ("amount" as const) : ("percent" as const),
    taxAmountCents: parsed.taxCents ?? 0,
    taxPercent: 0,
    tipMode: parsed.tipCents != null ? ("amount" as const) : ("percent" as const),
    tipAmountCents: parsed.tipCents ?? 0,
    tipPercent: 0,
  }
}
