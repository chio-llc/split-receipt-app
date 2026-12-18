import emojiKeywords from "emojilib"

type Owner = { emoji: string; primary: string }

const exact = new Map<string, string>()
const prefixBuckets = new Map<string, string[]>()
const byLength = new Map<number, { phrase: string; preferred: boolean }[]>()

function keywordPhrase(keyword: string): string {
  return keyword.replaceAll("_", " ").trim()
}

function buildCatalog() {
  const groups = new Map<string, Owner[]>()
  for (const [emoji, keywords] of Object.entries(emojiKeywords)) {
    if (!keywords?.length) continue
    const primary = keywordPhrase(keywords[0])
    const seen = new Set<string>()
    for (const keyword of keywords) {
      const phrase = keywordPhrase(keyword)
      if (phrase.length < 3 || seen.has(phrase)) continue
      seen.add(phrase)
      const owners = groups.get(phrase) ?? []
      owners.push({ emoji, primary })
      groups.set(phrase, owners)
    }
  }

  for (const [phrase, owners] of groups) {
    const named = owners.find((owner) => owner.primary === phrase)
    if (named) {
      exact.set(phrase, named.emoji)
      continue
    }
    const containing = owners.filter((owner) => owner.primary.includes(phrase))
    if (containing.length === 1) {
      exact.set(phrase, containing[0].emoji)
      continue
    }
    if (owners.length === 1) exact.set(phrase, owners[0].emoji)
  }

  for (const phrase of exact.keys()) rememberPhrase(phrase, false)
}

function rememberPhrase(phrase: string, preferred: boolean) {
  const bucketKey = phrase.slice(0, 3)
  const bucket = prefixBuckets.get(bucketKey) ?? []
  if (!bucket.includes(phrase)) bucket.push(phrase)
  prefixBuckets.set(bucketKey, bucket)
  if (phrase.includes(" ")) return
  const list = byLength.get(phrase.length) ?? []
  const existing = list.find((entry) => entry.phrase === phrase)
  if (existing) {
    if (preferred) existing.preferred = true
    return
  }
  list.push({ phrase, preferred })
  byLength.set(phrase.length, list)
}

export function registerPreferred(phrases: { phrase: string; emoji: string }[]) {
  for (const entry of phrases) {
    exact.set(entry.phrase, entry.emoji)
    rememberPhrase(entry.phrase, true)
  }
}

function editDistance(left: string, right: string): number {
  const width = right.length + 1
  let previous = Array.from({ length: width }, (_, index) => index)
  let beforePrevious = previous
  for (let row = 1; row <= left.length; row += 1) {
    const current = [row]
    for (let column = 1; column <= right.length; column += 1) {
      const cost = left[row - 1] === right[column - 1] ? 0 : 1
      let dist = Math.min(current[column - 1] + 1, previous[column] + 1, previous[column - 1] + cost)
      if (row > 1 && column > 1 && left[row - 1] === right[column - 2] && left[row - 2] === right[column - 1]) {
        dist = Math.min(dist, beforePrevious[column - 2] + 1)
      }
      current[column] = dist
    }
    beforePrevious = previous
    previous = current
  }
  return previous[right.length]
}

function correctWord(word: string): string | null {
  if (word.length < 4 || exact.has(word)) return null
  const maxDist = word.length >= 6 ? 2 : 1
  let best: { phrase: string; dist: number; preferred: boolean } | null = null
  for (let length = word.length - maxDist; length <= word.length + maxDist; length += 1) {
    for (const entry of byLength.get(length) ?? []) {
      if (entry.phrase[0] !== word[0]) continue
      const dist = editDistance(word, entry.phrase)
      if (dist === 0 || dist > maxDist) continue
      const closer = !best || dist < best.dist
      const preferredTie = !!best && dist === best.dist && entry.preferred && !best.preferred
      const shorterTie =
        !!best && dist === best.dist && entry.preferred === best.preferred && entry.phrase.length < best.phrase.length
      if (closer || preferredTie || shorterTie) best = { phrase: entry.phrase, dist, preferred: entry.preferred }
    }
  }
  return best?.phrase ?? null
}

buildCatalog()

function shortestPrefix(token: string): string | null {
  const bucket = prefixBuckets.get(token.slice(0, 3))
  if (!bucket) return null
  let best: string | null = null
  for (const phrase of bucket) {
    if (!phrase.startsWith(token)) continue
    if (!best || phrase.length < best.length) best = phrase
  }
  return best ? (exact.get(best) ?? null) : null
}

function lookup(normalized: string): string | null {
  const words = normalized.split(" ").filter(Boolean)
  if (words.length === 0) return null
  const last = words[words.length - 1]
  if (last.length >= 4 && !exact.has(last)) {
    const prefixed = shortestPrefix(last)
    if (prefixed) return prefixed
  }
  for (let size = words.length; size >= 1; size -= 1) {
    for (let start = words.length - size; start >= 0; start -= 1) {
      const phrase = words.slice(start, start + size).join(" ")
      const emoji = exact.get(phrase)
      if (emoji) return emoji
    }
  }
  return null
}

export function emojiForKeyword(normalized: string): string | null {
  const direct = lookup(normalized)
  if (direct) return direct
  const words = normalized.split(" ").filter(Boolean)
  const fixed = correctWord(words[words.length - 1] ?? "")
  if (!fixed) return null
  words[words.length - 1] = fixed
  return lookup(words.join(" "))
}
