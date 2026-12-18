import emojiKeywords from "emojilib"

type Owner = { emoji: string; primary: string }

const exact = new Map<string, string>()
const prefixBuckets = new Map<string, string[]>()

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

  for (const phrase of exact.keys()) {
    const bucketKey = phrase.slice(0, 3)
    const bucket = prefixBuckets.get(bucketKey) ?? []
    bucket.push(phrase)
    prefixBuckets.set(bucketKey, bucket)
  }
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

export function emojiForKeyword(normalized: string): string | null {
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
