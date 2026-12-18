import { emojiForKeyword, registerPreferred } from "@/lib/emojiCatalog"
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

const PHRASES: { phrase: string; key: string; emoji: string }[] = [
  ["cheeseburger", "burger", "🍔"],
  ["hamburger", "burger", "🍔"],
  ["cheese fries", "fries", "🍟"],
  ["french fries", "fries", "🍟"],
  ["fish and chips", "fish", "🐟"],
  ["potato chips", "chips", "🥔"],
  ["mac and cheese", "pasta", "🍝"],
  ["chicken sandwich", "sandwich", "🥪"],
  ["grilled cheese", "sandwich", "🥪"],
  ["hot chocolate", "cocoa", "🍫"],
  ["bubble tea", "iced-tea", "🧋"],
  ["milk tea", "iced-tea", "🧋"],
  ["iced tea", "iced-tea", "🧋"],
  ["ice tea", "iced-tea", "🧋"],
  ["sweet tea", "iced-tea", "🧋"],
  ["unsweet tea", "iced-tea", "🧋"],
  ["iced coffee", "iced-coffee", "🧊"],
  ["ice coffee", "iced-coffee", "🧊"],
  ["cold brew", "iced-coffee", "🧊"],
  ["iced latte", "iced-coffee", "🧊"],
  ["iced mocha", "iced-coffee", "🧊"],
  ["hot tea", "tea", "🍵"],
  ["sparkling water", "water", "💧"],
  ["sparkling wine", "wine", "🍷"],
  ["root beer", "soda", "🥤"],
  ["ginger ale", "soda", "🥤"],
  ["soft drink", "soda", "🥤"],
  ["energy drink", "soda", "🥤"],
  ["dr pepper", "soda", "🥤"],
  ["ice cream", "ice-cream", "🍨"],
  ["onion rings", "rings", "🧅"],
  ["fried rice", "rice", "🍚"],
  ["day pass", "ticket", "🎟️"],
  ["hotel room", "hotel", "🛏️"],
  ["fries", "fries", "🍟"],
  ["fry", "fries", "🍟"],
  ["chips", "fries", "🍟"],
  ["burger", "burger", "🍔"],
  ["pizza", "pizza", "🍕"],
  ["pizzas", "pizza", "🍕"],
  ["burrito", "burrito", "🌯"],
  ["quesadilla", "burrito", "🌯"],
  ["taco", "taco", "🌮"],
  ["tacos", "taco", "🌮"],
  ["sushi", "sushi", "🍣"],
  ["sashimi", "sushi", "🍣"],
  ["maki", "sushi", "🍣"],
  ["poke", "sushi", "🍣"],
  ["salad", "salad", "🥗"],
  ["salads", "salad", "🥗"],
  ["slaw", "salad", "🥗"],
  ["guacamole", "avocado", "🥑"],
  ["nachos", "nachos", "🧀"],
  ["hot dog", "hotdog", "🌭"],
  ["hotdog", "hotdog", "🌭"],
  ["sandwich", "sandwich", "🥪"],
  ["panini", "sandwich", "🥪"],
  ["wrap", "sandwich", "🥪"],
  ["sub", "sandwich", "🥪"],
  ["blt", "sandwich", "🥪"],
  ["steak", "steak", "🥩"],
  ["brisket", "steak", "🥩"],
  ["ribeye", "steak", "🥩"],
  ["bacon", "bacon", "🥓"],
  ["nuggets", "chicken", "🍗"],
  ["nugget", "chicken", "🍗"],
  ["tenders", "chicken", "🍗"],
  ["tender", "chicken", "🍗"],
  ["wings", "chicken", "🍗"],
  ["wing", "chicken", "🍗"],
  ["chicken", "chicken", "🍗"],
  ["shrimp", "shrimp", "🦐"],
  ["prawns", "shrimp", "🦐"],
  ["prawn", "shrimp", "🦐"],
  ["salmon", "fish", "🐟"],
  ["tuna", "fish", "🐟"],
  ["seafood", "fish", "🐟"],
  ["fish", "fish", "🐟"],
  ["cod", "fish", "🐟"],
  ["ramen", "ramen", "🍜"],
  ["pho", "ramen", "🍜"],
  ["noodles", "ramen", "🍜"],
  ["noodle", "ramen", "🍜"],
  ["spaghetti", "pasta", "🍝"],
  ["lasagna", "pasta", "🍝"],
  ["macaroni", "pasta", "🍝"],
  ["pasta", "pasta", "🍝"],
  ["risotto", "rice", "🍚"],
  ["rice", "rice", "🍚"],
  ["curry", "curry", "🍛"],
  ["chili", "soup", "🍲"],
  ["stew", "soup", "🍲"],
  ["soup", "soup", "🍲"],
  ["bagel", "bread", "🥖"],
  ["biscuit", "bread", "🥖"],
  ["toast", "bread", "🥖"],
  ["bread", "bread", "🥖"],
  ["milkshake", "smoothie", "🍹"],
  ["smoothie", "smoothie", "🍹"],
  ["frappuccino", "smoothie", "🍹"],
  ["frappe", "smoothie", "🍹"],
  ["shake", "smoothie", "🍹"],
  ["lemonade", "lemonade", "🍋"],
  ["kombucha", "juice", "🧃"],
  ["juice", "juice", "🧃"],
  ["boba", "iced-tea", "🧋"],
  ["chai", "tea", "🍵"],
  ["matcha", "tea", "🍵"],
  ["herbal", "tea", "🍵"],
  ["tea", "tea", "🍵"],
  ["cocoa", "cocoa", "🍫"],
  ["cappuccino", "coffee", "☕"],
  ["americano", "coffee", "☕"],
  ["macchiato", "coffee", "☕"],
  ["espresso", "coffee", "☕"],
  ["latte", "coffee", "☕"],
  ["mocha", "coffee", "☕"],
  ["coffee", "coffee", "☕"],
  ["lager", "beer", "🍺"],
  ["beer", "beer", "🍺"],
  ["ale", "beer", "🍺"],
  ["ipa", "beer", "🍺"],
  ["prosecco", "wine", "🍷"],
  ["champagne", "wine", "🍷"],
  ["wine", "wine", "🍷"],
  ["water", "water", "💧"],
  ["margarita", "cocktail", "🍸"],
  ["mojito", "cocktail", "🍸"],
  ["martini", "cocktail", "🍸"],
  ["cocktail", "cocktail", "🍸"],
  ["milk", "milk", "🥛"],
  ["gelato", "ice-cream", "🍨"],
  ["sundae", "ice-cream", "🍨"],
  ["brownie", "cookie", "🍪"],
  ["cookie", "cookie", "🍪"],
  ["doughnut", "donut", "🍩"],
  ["donut", "donut", "🍩"],
  ["cheesecake", "dessert", "🍰"],
  ["pastry", "dessert", "🍰"],
  ["dessert", "dessert", "🍰"],
  ["cake", "dessert", "🍰"],
  ["pie", "dessert", "🍰"],
  ["omelette", "breakfast", "🍳"],
  ["omelet", "breakfast", "🍳"],
  ["pancakes", "breakfast", "🍳"],
  ["pancake", "breakfast", "🍳"],
  ["waffles", "breakfast", "🍳"],
  ["waffle", "breakfast", "🍳"],
  ["croissant", "breakfast", "🥐"],
  ["eggs", "breakfast", "🍳"],
  ["egg", "breakfast", "🍳"],
  ["popcorn", "popcorn", "🍿"],
  ["dumplings", "dumpling", "🥟"],
  ["dumpling", "dumpling", "🥟"],
  ["gyoza", "dumpling", "🥟"],
  ["potstickers", "dumpling", "🥟"],
  ["potsticker", "dumpling", "🥟"],
  ["falafel", "falafel", "🧆"],
  ["gyro", "pita", "🥙"],
  ["pita", "pita", "🥙"],
  ["bento", "bento", "🍱"],
  ["takeout", "takeout", "🥡"],
  ["sweet potato", "sweet-potato", "🍠"],
  ["garlic", "garlic", "🧄"],
  ["mushroom", "mushroom", "🍄"],
  ["mushrooms", "mushroom", "🍄"],
  ["corn", "corn", "🌽"],
  ["tomato", "tomato", "🍅"],
  ["cucumber", "cucumber", "🥒"],
  ["pickle", "cucumber", "🥒"],
  ["carrot", "carrot", "🥕"],
  ["carrots", "carrot", "🥕"],
  ["blueberry", "blueberry", "🫐"],
  ["blueberries", "blueberry", "🫐"],
  ["strawberry", "strawberry", "🍓"],
  ["strawberries", "strawberry", "🍓"],
  ["peach", "peach", "🍑"],
  ["honey", "honey", "🍯"],
  ["pretzel", "pretzel", "🥨"],
  ["apple", "apple", "🍎"],
  ["banana", "banana", "🍌"],
  ["orange", "orange", "🍊"],
  ["avocado", "avocado", "🥑"],
  ["cheese", "cheese", "🧀"],
  ["lodging", "hotel", "🛏️"],
  ["motel", "hotel", "🛏️"],
  ["hotel", "hotel", "🛏️"],
  ["suite", "hotel", "🛏️"],
  ["room", "hotel", "🛏️"],
  ["tickets", "ticket", "🎟️"],
  ["ticket", "ticket", "🎟️"],
  ["admission", "ticket", "🎟️"],
  ["parking", "parking", "🅿️"],
  ["gasoline", "gas", "⛽"],
  ["gas", "gas", "⛽"],
  ["taxi", "taxi", "🚕"],
  ["uber", "ride", "🚗"],
  ["lyft", "ride", "🚗"],
  ["flight", "flight", "✈️"],
  ["airfare", "flight", "✈️"],
  ["train", "train", "🚆"],
  ["grocery", "grocery", "🛒"],
  ["groceries", "grocery", "🛒"],
  ["cola", "soda", "🥤"],
  ["coke", "soda", "🥤"],
  ["sprite", "soda", "🥤"],
  ["pepsi", "soda", "🥤"],
  ["fanta", "soda", "🥤"],
  ["soda", "soda", "🥤"],
  ["pop", "soda", "🥤"],
].map(([phrase, key, emoji]) => ({ phrase, key, emoji }))

const PHRASE_MATCHES = [...PHRASES].sort((a, b) => b.phrase.length - a.phrase.length || a.phrase.localeCompare(b.phrase))

registerPreferred(PHRASES)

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
  ...new Set([
    ...ICON_GROUPS.flatMap((group) => group.emojis),
    ...PHRASES.map((entry) => entry.emoji),
    ...FALLBACK_EMOJIS,
  ]),
]

export function iconForItem(item: Pick<ReceiptItem, "name" | "emoji">): { key: string; emoji: string } {
  if (item.emoji) return { key: `pick:${item.emoji}`, emoji: item.emoji }
  return iconForName(item.name)
}

export function iconForName(name: string): { key: string; emoji: string } {
  const normalized = normalize(name)
  const match = PHRASE_MATCHES.find((entry) => new RegExp(`\\b${entry.phrase}\\b`).test(normalized))
  if (match) return { key: match.key, emoji: match.emoji }
  const fromCatalog = emojiForKeyword(normalized)
  if (fromCatalog) return { key: `emoji:${fromCatalog}`, emoji: fromCatalog }
  const emoji = ICON_CHOICES[hashName(normalized || "item") % ICON_CHOICES.length]
  return { key: `other:${emoji}`, emoji }
}

export function iconKeyForName(name: string): ItemIconKey {
  return iconForName(name).key
}

export function emojiForName(name: string): string {
  return iconForName(name).emoji
}

export function itemMarks(items: ReceiptItem[]) {
  const counts = new Map<string, number>()
  for (const item of items) {
    const key = iconForItem(item).key
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const seen = new Map<string, number>()
  return items.map((item) => {
    const icon = iconForItem(item)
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
