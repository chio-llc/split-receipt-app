export type Person = {
  id: string
  name: string
  color: string
}

export type ReceiptItem = {
  id: string
  name: string
  priceCents: number
  assignees: string[]
  emoji?: string | null
  marker?: string | null
}

export type RateMode = "amount" | "percent"

export type TipBase = "subtotal" | "withTax"

export type Bill = {
  people: Person[]
  items: ReceiptItem[]
  taxMode: RateMode
  taxAmountCents: number
  taxPercent: number
  tipMode: RateMode
  tipAmountCents: number
  tipPercent: number
  tipBase: TipBase
  place?: string | null
}

export type ViewMode = "list" | "board"

export type ParsedReceipt = {
  items: { name: string; priceCents: number }[]
  taxCents: number | null
  tipCents: number | null
  subtotalCents: number | null
  totalCents: number | null
  place: string | null
}
