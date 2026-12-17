import { contextEmoji, venueFor } from "@/lib/inferReceipt"
import type { ReceiptItem } from "@/types"

const MARKER_COLORS = [
  { name: "blue", hex: "#2563eb", emoji: "🔵" },
  { name: "red", hex: "#dc2626", emoji: "🔴" },
  { name: "green", hex: "#16a34a", emoji: "🟢" },
  { name: "orange", hex: "#ea580c", emoji: "🟠" },
  { name: "purple", hex: "#7c3aed", emoji: "🟣" },
  { name: "yellow", hex: "#ca8a04", emoji: "🟡" },
]

export const SHAPE_CHOICES = [
  "🔵",
  "🔴",
  "🟢",
  "🟡",
  "🟠",
  "🟣",
  "⚫",
  "⚪",
  "🟤",
  "🟥",
  "🟧",
  "🟨",
  "🟩",
  "🟦",
  "🟪",
  "⬛",
  "⬜",
  "🟫",
  "🔶",
  "🔷",
  "🔸",
  "🔹",
  "🔺",
  "🔻",
]

const RULES: { key: string; emoji: string; test: RegExp }[] = [
  { key: "fries", emoji: "🍟", test: /\b(fries|french fries|fry|chips)\b/ },
  { key: "burger", emoji: "🍔", test: /\b(burger|hamburger|cheeseburger)\b/ },
  { key: "pizza", emoji: "🍕", test: /\bpizzas?\b/ },
  { key: "burrito", emoji: "🌯", test: /\b(burrito|quesadilla)\b/ },
  { key: "taco", emoji: "🌮", test: /\btacos?\b/ },
  { key: "sushi", emoji: "🍣", test: /\b(sushi|sashimi|maki|poke)\b/ },
  { key: "salad", emoji: "🥗", test: /\bsalads?\b/ },
  { key: "hotdog", emoji: "🌭", test: /\b(hot dog|hotdog)\b/ },
  { key: "sandwich", emoji: "🥪", test: /\b(sandwich|sub|wrap|panini|blt)\b/ },
  { key: "steak", emoji: "🥩", test: /\b(steak|brisket|ribeye)\b/ },
  { key: "bacon", emoji: "🥓", test: /\bbacon\b/ },
  { key: "chicken", emoji: "🍗", test: /\b(chicken|wing|wings|tender|tenders|nugget|nuggets)\b/ },
  { key: "shrimp", emoji: "🦐", test: /\b(shrimp|prawn|prawns)\b/ },
  { key: "fish", emoji: "🐟", test: /\b(fish|salmon|seafood|tuna|cod)\b/ },
  { key: "ramen", emoji: "🍜", test: /\b(ramen|pho|noodle|noodles)\b/ },
  { key: "pasta", emoji: "🍝", test: /\b(pasta|spaghetti|lasagna|macaroni|mac and cheese)\b/ },
  { key: "rice", emoji: "🍚", test: /\b(rice|risotto)\b/ },
  { key: "curry", emoji: "🍛", test: /\bcurry\b/ },
  { key: "soup", emoji: "🍲", test: /\b(soup|chili|stew)\b/ },
  { key: "bread", emoji: "🥖", test: /\b(bread|toast|bagel|biscuit)\b/ },
  { key: "smoothie", emoji: "🍹", test: /\b(smoothie|milkshake|shake|frappe|frappuccino|blended)\b/ },
  { key: "soda", emoji: "🥤", test: /\b(soda|coke|cola|sprite|pepsi|fanta|pop|soft drink|energy drink|ginger ale|root beer|dr pepper)\b/ },
  { key: "lemonade", emoji: "🍋", test: /\blemonade\b/ },
  { key: "juice", emoji: "🧃", test: /\b(juice|kombucha)\b/ },
  { key: "iced-tea", emoji: "🧋", test: /\b(iced tea|ice tea|sweet tea|unsweet tea|boba|bubble tea|milk tea)\b/ },
  { key: "iced-coffee", emoji: "🧊", test: /\b(iced coffee|ice coffee|cold brew|iced latte|iced mocha)\b/ },
  { key: "tea", emoji: "🍵", test: /\b(hot tea|tea|chai|matcha|herbal)\b/ },
  { key: "cocoa", emoji: "🍫", test: /\b(hot chocolate|cocoa)\b/ },
  { key: "coffee", emoji: "☕", test: /\b(coffee|latte|espresso|cappuccino|mocha|americano|macchiato)\b/ },
  { key: "beer", emoji: "🍺", test: /\b(beer|ale|lager|ipa)\b/ },
  { key: "wine", emoji: "🍷", test: /\b(wine|prosecco|champagne|sparkling wine)\b/ },
  { key: "water", emoji: "💧", test: /\b(water|sparkling water)\b/ },
  { key: "cocktail", emoji: "🍸", test: /\b(cocktail|margarita|mojito|martini|drink)\b/ },
  { key: "milk", emoji: "🥛", test: /\bmilk\b/ },
  { key: "ice-cream", emoji: "🍨", test: /\b(ice cream|sundae|gelato)\b/ },
  { key: "cookie", emoji: "🍪", test: /\b(cookie|brownie)\b/ },
  { key: "donut", emoji: "🍩", test: /\b(donut|doughnut)\b/ },
  { key: "dessert", emoji: "🍰", test: /\b(cake|pie|dessert|cheesecake|pastry)\b/ },
  { key: "breakfast", emoji: "🍳", test: /\b(egg|eggs|omelette|omelet|pancake|pancakes|waffle|waffles|croissant)\b/ },
  { key: "popcorn", emoji: "🍿", test: /\bpopcorn\b/ },
  { key: "hotel", emoji: "🛏️", test: /\b(hotel|motel|suite|lodging|hotel room)\b/ },
  { key: "ticket", emoji: "🎟️", test: /\b(ticket|tickets|admission|day pass)\b/ },
]

const FALLBACK_EMOJIS = ["🍽️", "🥡", "🧂", "🧀", "🥟", "🍱", "🧆", "🥙", "🍠", "🧄", "🌶️", "🥑", "🍄", "🌽", "🍅", "🥒", "🥕", "🫐", "🍓", "🍑", "🥐", "🥨", "🧇", "🍯", "🥚"]

export type ItemIconKey = string

function normalize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

function hashName(name: string): number {
  let hash = 2166136261
  for (let index = 0; index < name.length; index += 1) {
    hash ^= name.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export const ICON_GROUPS: { label: string; emojis: string[] }[] = [
  {
    label: "Meals",
    emojis: ["🍔", "🍟", "🌭", "🍕", "🌮", "🌯", "🥪", "🍗", "🥩", "🥓", "🐟", "🦐", "🍣", "🍜", "🍝", "🍚", "🍛", "🍲", "🥗", "🍳", "🍿"],
  },
  {
    label: "Sides",
    emojis: ["🥖", "🧀", "🥨", "🥟", "🍱", "🧆", "🥙", "🥡", "🍽️", "🧂", "🥚", "🍠", "🧄", "🌶️", "🥑", "🍄", "🌽", "🍅", "🥒", "🥕", "🫐", "🍓", "🍑"],
  },
  {
    label: "Sweets",
    emojis: ["🍰", "🍨", "🍪", "🍩", "🥐", "🧇", "🍯"],
  },
  {
    label: "Drinks",
    emojis: ["☕", "🧊", "🍵", "🧋", "🥤", "🍹", "🧃", "🍋", "💧", "🥛", "🍺", "🍷", "🍸", "🍫"],
  },
]

export const ICON_CHOICES = [
  ...new Set([...ICON_GROUPS.flatMap((group) => group.emojis), ...RULES.map((rule) => rule.emoji), ...FALLBACK_EMOJIS]),
]

export function iconForItem(
  item: Pick<ReceiptItem, "name" | "emoji">,
  context?: { names: string[]; place?: string | null },
): { key: string; emoji: string } {
  if (item.emoji) return { key: `pick:${item.emoji}`, emoji: item.emoji }
  const named = iconForName(item.name)
  if (!named.key.startsWith("other:") || !context) return named
  const venue = venueFor(context.place ?? null, context.names)
  return contextEmoji(item.name, venue) ?? named
}

export function emojiForContext(name: string, place: string | null, names: string[]): string {
  return iconForItem({ name, emoji: null }, { names, place }).emoji
}

export function iconForName(name: string): { key: string; emoji: string } {
  const normalized = normalize(name)
  const rule = RULES.find((entry) => entry.test.test(normalized))
  if (rule) return { key: rule.key, emoji: rule.emoji }
  const emoji = FALLBACK_EMOJIS[hashName(normalized || "item") % FALLBACK_EMOJIS.length]
  return { key: `other:${emoji}`, emoji }
}

export function iconKeyForName(name: string): ItemIconKey {
  return iconForName(name).key
}

export function emojiForName(name: string): string {
  return iconForName(name).emoji
}

export function itemMarks(items: ReceiptItem[], place?: string | null) {
  const context = { names: items.map((item) => item.name), place }
  const counts = new Map<string, number>()
  for (const item of items) {
    const key = iconForItem(item, context).key
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const seen = new Map<string, number>()
  return items.map((item) => {
    const icon = iconForItem(item, context)
    const index = seen.get(icon.key) ?? 0
    seen.set(icon.key, index + 1)
    const twins = (counts.get(icon.key) ?? 0) > 1
    const marker = twins ? MARKER_COLORS[index % MARKER_COLORS.length] : null
    const shape = item.marker || marker?.emoji || null
    return {
      id: item.id,
      key: icon.key,
      emoji: icon.emoji,
      shape,
      color: marker?.hex ?? null,
      colorName: marker?.name ?? null,
      twinIndex: twins ? index + 1 : null,
      twinCount: twins ? (counts.get(icon.key) ?? 1) : 1,
    }
  })
}
