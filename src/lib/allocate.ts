export function allocateCents(totalCents: number, weights: number[]): number[] {
  const count = weights.length
  if (count === 0) return []

  const total = Math.round(totalCents)
  if (total < 0) {
    return allocateCents(-total, weights).map((share) => -share)
  }
  if (total === 0) return weights.map(() => 0)

  const sum = weights.reduce((totalWeight, weight) => totalWeight + weight, 0)
  if (sum <= 0) return weights.map(() => 0)

  const exact = weights.map((weight) => (total * weight) / sum)
  const shares = exact.map((value) => Math.floor(value))
  let leftover = total - shares.reduce((sumShares, share) => sumShares + share, 0)
  const order = exact
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index)

  for (const row of order) {
    if (leftover <= 0) break
    shares[row.index] += 1
    leftover -= 1
  }

  return shares
}
