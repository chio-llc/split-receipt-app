import type { ReceiptItem } from "@/types"

const MARKER_COLORS = [
  { name: "blue", hex: "#2563eb" },
  { name: "red", hex: "#dc2626" },
  { name: "green", hex: "#16a34a" },
  { name: "orange", hex: "#ea580c" },
  { name: "purple", hex: "#7c3aed" },
  { name: "teal", hex: "#0f766e" },
]

const RULES: { key: string; emoji: string; test: RegExp }[] = [
  { key: "fries", emoji: "🍟", test: /\b(fries|french fries|chips)\b/ },
  { key: "burger", emoji: "🍔", test: /\b(burger|hamburger|cheeseburger)\b/ },
  { key: "pizza", emoji: "🍕", test: /\bpizza\b/ },
  { key: "taco", emoji: "🌮", test: /\b(taco|burrito|quesadilla)\b/ },
  { key: "sushi", emoji: "🍣", test: /\b(sushi|sashimi|maki)\b/ },
  { key: "salad", emoji: "🥗", test: /\bsalad\b/ },
  { key: "sandwich", emoji: "🥪", test: /\b(sandwich|sub|wrap|panini)\b/ },
  { key: "steak", emoji: "🥩", test: /\b(steak|beef|brisket)\b/ },
  { key: "chicken", emoji: "🍗", test: /\b(chicken|wing|wings|tender)\b/ },
  { key: "fish", emoji: "🐟", test: /\b(fish|shrimp|salmon|seafood|tuna)\b/ },
  { key: "pasta", emoji: "🍝", test: /\b(pasta|noodle|noodles|ramen|spaghetti|pho)\b/ },
  { key: "soup", emoji: "🍲", test: /\bsoup\b/ },
  { key: "coffee", emoji: "☕", test: /\b(coffee|latte|espresso|cappuccino|mocha)\b/ },
  { key: "tea", emoji: "🍵", test: /\b(tea|boba|matcha)\b/ },
  { key: "beer", emoji: "🍺", test: /\bbeer\b/ },
  { key: "wine", emoji: "🍷", test: /\bwine\b/ },
  { key: "drink", emoji: "🥤", test: /\b(soda|coke|cola|juice|lemonade|water|cocktail|drink)\b/ },
  { key: "dessert", emoji: "🍰", test: /\b(ice cream|sundae|cake|pie|cookie|brownie|dessert|donut|doughnut)\b/ },
  { key: "breakfast", emoji: "🍳", test: /\b(egg|omelette|omelet|pancake|waffle|bacon|croissant)\b/ },
  { key: "popcorn", emoji: "🍿", test: /\bpopcorn\b/ },
]

export type ItemIconKey = (typeof RULES)[number]["key"] | "meal"

export function iconKeyForName(name: string): ItemIconKey {
  const normalized = name.toLowerCase()
  return RULES.find((rule) => rule.test.test(normalized))?.key ?? "meal"
}

export function emojiForName(name: string): string {
  const normalized = name.toLowerCase()
  return RULES.find((rule) => rule.test.test(normalized))?.emoji ?? "🍽️"
}

export function itemMarks(items: ReceiptItem[]) {
  const counts = new Map<string, number>()
  for (const item of items) {
    const key = iconKeyForName(item.name)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const seen = new Map<string, number>()
  return items.map((item) => {
    const key = iconKeyForName(item.name)
    const index = seen.get(key) ?? 0
    seen.set(key, index + 1)
    const twins = (counts.get(key) ?? 0) > 1
    const marker = twins ? MARKER_COLORS[index % MARKER_COLORS.length] : null
    return {
      id: item.id,
      key,
      emoji: emojiForName(item.name),
      color: marker?.hex ?? null,
      colorName: marker?.name ?? null,
      twinIndex: twins ? index + 1 : null,
      twinCount: twins ? (counts.get(key) ?? 1) : 1,
    }
  })
}
