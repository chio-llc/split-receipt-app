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
  if (isSubtotalName(normalized) || /\bsubtotal\b/.test(normalized)) return "subtotal"
  if (/\btax\b/.test(normalized) || ["vat", "gst", "hst"].includes(normalized)) return "tax"
  if (/\btip\b/.test(normalized) || normalized === "gratuity" || normalized === "service charge") {
    return "tip"
  }
  if (/\btotal\b/.test(normalized) || /^(?:amount|balance)(?: due)?$/.test(normalized) || /\bamount\b/.test(normalized)) {
    return "total"
  }
  if (/\b(mastercard|visa|amex|authorization|approval|transaction|application|merchant|reader|payment)\b/.test(normalized)) {
    return "ignore"
  }
  if (
    /^(?:cash|change|payment|visa|mastercard|amex|american express|discover|debit|credit|card|tender|approval|auth|balance|thank you|server|cashier|table|guest|check|order|phone|tel|date|time|qty|item|description|price)$/.test(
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
  const name = cleanName(line.slice(0, hits[hits.length - 1].index))
  return name === "" || name.length <= 2 || /^[^A-Za-z0-9]+$/.test(name)
}

function tidyModifier(name: string): string {
  const first = name.split(" ")[0] ?? ""
  if (/^(rice|deboned|together)$/i.test(first)) return first[0].toUpperCase() + first.slice(1).toLowerCase()
  return name
}

function tidyItemName(name: string): string {
  const parts = name.split(" ").filter(Boolean)
  while (parts.length > 1) {
    const head = parts[0]
    if (/^\d{1,2}$/.test(head) || /^[A-Za-z][A-Za-z'-]+$/.test(head)) break
    parts.shift()
  }
  return parts
    .join(" ")
    .replace(/^[^A-Za-z0-9]+/, "")
    .replace(/[^A-Za-z0-9)'.,-]+$/g, "")
    .trim()
}

function repairBrokenLines(lines: string[]): string[] {
  const repaired: string[] = []
  for (const line of lines) {
    const hits = moneyHits(line)
    const previous = repaired[repaired.length - 1]
    if (hits.length > 0 && previous && moneyHits(previous).length === 0 && leadingQuantity(previous) && !priceOnly(line)) {
      const hit = hits[hits.length - 1]
      const name = cleanName(line.slice(0, hit.index))
      repaired[repaired.length - 1] = `${previous} ${line.slice(hit.index)}`
      if (name) repaired.push(name)
      continue
    }
    if (hits.length > 0 && previous && moneyHits(previous).length === 0 && previous.length > 12) {
      const name = cleanName(line.slice(0, hits[hits.length - 1].index))
      if (name.length > 0 && name.length <= 2) {
        repaired[repaired.length - 1] = `${previous} ${line}`
        continue
      }
    }
    repaired.push(line)
  }
  return repaired
}

function normalizeMoneyText(text: string): string {
  return text.replace(/(?<![\d.])(\d+),(\d{2})(?!\d)/g, "$1.$2")
}

function noisyLine(line: string): boolean {
  if (moneyHits(line).length > 0) return false
  const compact = line.replace(/\s/g, "")
  if (!compact) return true
  const useful = compact.replace(/[^A-Za-z0-9$]/g, "").length
  if (!/[A-Za-z]/.test(compact)) return true
  return useful / compact.length < 0.45
}

function leadingQuantity(line: string): boolean {
  return /^\d{1,2}(?:\s*[x×])?\s+\S/i.test(line.trim())
}

function shortModifier(line: string): boolean {
  const name = cleanName(line)
  return !leadingQuantity(line) && name.length > 0 && name.length <= 16 && name.split(" ").length <= 2
}

function zipBlock(textLines: string[], prices: string[]): string[] {
  const labelsOnly = textLines.every((line) => classify(cleanName(line)) !== "item")
  if (labelsOnly && textLines.length === prices.length) {
    return textLines.map((line, index) => `${line} ${prices[index]}`)
  }

  const quantityIndexes = textLines.flatMap((line, index) => (leadingQuantity(line) ? [index] : []))
  const itemIndexes = textLines.flatMap((line, index) =>
    classify(cleanName(line)) === "item" ? [index] : [],
  )
  const dishIndexes = itemIndexes.filter((index) => !shortModifier(textLines[index]))

  const chosen =
    quantityIndexes.length === prices.length && quantityIndexes.length > 0
      ? quantityIndexes
      : itemIndexes.length === prices.length
        ? itemIndexes
        : dishIndexes.length === prices.length
          ? dishIndexes
          : null

  if (chosen) {
    return textLines.map((line, index) => {
      const priceIndex = chosen.indexOf(index)
      return priceIndex >= 0 ? `${line} ${prices[priceIndex]}` : line
    })
  }

  if (prices.length === 1) {
    const lastItem = [...itemIndexes].reverse().find((index) => !shortModifier(textLines[index])) ?? itemIndexes.at(-1)
    if (lastItem != null) {
      return textLines.map((line, index) => (index === lastItem ? `${line} ${prices[0]}` : line))
    }
  }

  return [...textLines, ...prices]
}

function pairColumns(lines: string[]): string[] {
  const paired: string[] = []
  let index = 0
  while (index < lines.length) {
    if (moneyHits(lines[index]).length > 0) {
      paired.push(lines[index])
      index += 1
      continue
    }

    const textLines: string[] = []
    while (index < lines.length && moneyHits(lines[index]).length === 0) {
      textLines.push(lines[index])
      index += 1
    }
    const prices: string[] = []
    while (index < lines.length && priceOnly(lines[index])) {
      prices.push(lines[index])
      index += 1
    }
    paired.push(...(prices.length > 0 ? zipBlock(textLines, prices) : textLines))
  }
  return paired
}

function attachModifiers(lines: string[]): string[] {
  const attached: string[] = []
  for (const line of lines) {
    const previous = attached[attached.length - 1]
    const previousHit = previous ? moneyHits(previous).at(-1) : undefined
    const previousName = previous && previousHit ? cleanName(previous.slice(0, previousHit.index)) : ""
    if (
      previous &&
      previousHit &&
      moneyHits(line).length === 0 &&
      classify(previousName) === "item" &&
      classify(tidyItemName(cleanName(line))) === "item" &&
      !/\b(input type|mastercard|authorization|approval|transaction|application|payment|device|reader|amount)\b/i.test(line) &&
      !/\d{1,2}[./-]\d{1,2}[./-]\d{2,4}/.test(line) &&
      !/^\d{1,2}:\d{2}/.test(line)
    ) {
      const priceText = previous.slice(previousHit.index)
      attached[attached.length - 1] = `${previousName} · ${tidyModifier(cleanName(line))} ${priceText}`
      continue
    }
    attached.push(line)
  }
  return attached
}

function headerPlace(lines: string[]): string | null {
  for (const line of lines) {
    if (moneyHits(line).length > 0) break
    const name = cleanName(line)
    if (!name || name.length > 48 || /^\d+$/.test(name) || !/[A-Za-z]{4,}/.test(name)) continue
    if (classify(name) !== "item") continue
    return name
  }
  return null
}

export function parseReceipt(text: string): ParsedReceipt {
  const lines = attachModifiers(
    pairColumns(
      repairBrokenLines(
        normalizeMoneyText(text)
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line && !noisyLine(line)),
      ),
    ),
  )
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
    const name = tidyItemName(cleanName(line.slice(0, hit.index)))
    const kind = classify(name)

    if (kind === "ignore") continue
    if (kind === "tax" && hit.cents > 0) {
      taxCents = (taxCents ?? 0) + hit.cents
      continue
    }
    if (kind === "tip" && hit.cents > 0) {
      const tipWords = name.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim()
      if (tipWords === "tip" || tipWords === "gratuity" || tipWords === "service charge") {
        tipCents = (tipCents ?? 0) + hit.cents
      }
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
