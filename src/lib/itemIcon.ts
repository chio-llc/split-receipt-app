import type { ReceiptItem } from "@/types"

const TWIN_COLORS = ["#db2777", "#15803d", "#2563eb", "#ea580c", "#7c3aed", "#0f766e"]
const SINGLE_COLOR = "#6b4f3a"

const RULES: { key: string; test: RegExp }[] = [
  { key: "fries", test: /\b(fries|french fries|chips)\b/ },
  { key: "burger", test: /\b(burger|hamburger|cheeseburger)\b/ },
  { key: "pizza", test: /\bpizza\b/ },
  { key: "taco", test: /\b(taco|burrito|quesadilla)\b/ },
  { key: "sushi", test: /\b(sushi|sashimi|maki)\b/ },
  { key: "salad", test: /\bsalad\b/ },
  { key: "sandwich", test: /\b(sandwich|sub|wrap|panini)\b/ },
  { key: "steak", test: /\b(steak|beef|brisket)\b/ },
  { key: "chicken", test: /\b(chicken|wing|wings|tender)\b/ },
  { key: "fish", test: /\b(fish|shrimp|salmon|seafood|tuna)\b/ },
  { key: "pasta", test: /\b(pasta|noodle|noodles|ramen|spaghetti|pho)\b/ },
  { key: "soup", test: /\bsoup\b/ },
  { key: "coffee", test: /\b(coffee|latte|espresso|cappuccino|mocha)\b/ },
  { key: "tea", test: /\b(tea|boba|matcha)\b/ },
  { key: "drink", test: /\b(soda|coke|cola|juice|lemonade|water|beer|wine|cocktail|drink)\b/ },
  { key: "dessert", test: /\b(ice cream|sundae|cake|pie|cookie|brownie|dessert|donut|doughnut)\b/ },
  { key: "breakfast", test: /\b(egg|omelette|omelet|pancake|waffle|bacon|croissant)\b/ },
  { key: "popcorn", test: /\bpopcorn\b/ },
]

export type ItemIconKey = (typeof RULES)[number]["key"] | "meal"

export function iconKeyForName(name: string): ItemIconKey {
  const normalized = name.toLowerCase()
  return RULES.find((rule) => rule.test.test(normalized))?.key ?? "meal"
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
    return {
      id: item.id,
      key,
      color: twins ? TWIN_COLORS[index % TWIN_COLORS.length] : SINGLE_COLOR,
      twinIndex: twins ? index + 1 : null,
      twinCount: twins ? (counts.get(key) ?? 1) : 1,
    }
  })
}
