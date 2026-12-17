export function formatMoney(cents: number): string {
  const sign = cents < 0 ? "-" : ""
  const absolute = Math.abs(Math.round(cents))
  return `${sign}$${(absolute / 100).toFixed(2)}`
}

export function parseMoneyInput(value: string): number | null {
  const cleaned = value.replace(/[$,\s]/g, "")
  if (!cleaned || cleaned === "-" || cleaned === ".") return null
  const amount = Number(cleaned)
  if (!Number.isFinite(amount)) return null
  return Math.round(amount * 100)
}
