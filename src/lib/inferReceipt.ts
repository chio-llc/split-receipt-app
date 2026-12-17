export type Venue = "coffee" | "pizza" | "sushi" | "bar" | "hotel" | "grocery" | "diner" | "general"

const COMMON_NAMES: [RegExp, string][] = [
  [/\blg\b/gi, "large"],
  [/\bsm\b/gi, "small"],
  [/\bmed\b/gi, "medium"],
  [/\bmd\b/gi, "medium"],
  [/\bchk\b/gi, "chicken"],
  [/\bchz\b/gi, "cheese"],
  [/\bbrg\b/gi, "burger"],
  [/\bsdw\b/gi, "sandwich"],
  [/\bsand\b/gi, "sandwich"],
  [/\bfry\b/gi, "fries"],
  [/\bfrs\b/gi, "fries"],
  [/\bwngs\b/gi, "wings"],
]

const VENUE_NAMES: Record<Venue, [RegExp, string][]> = {
  coffee: [
    [/\blat\b/gi, "latte"],
    [/\bcap\b/gi, "cappuccino"],
    [/\besp\b/gi, "espresso"],
    [/\bdrip\b/gi, "coffee"],
    [/\breg\b/gi, "coffee"],
  ],
  pizza: [],
  sushi: [],
  bar: [],
  hotel: [
    [/\brm\b/gi, "room"],
    [/\bnt\b/gi, "night"],
  ],
  grocery: [],
  diner: [[/\bcbo\b/gi, "combo"]],
  general: [],
}

export function venueFor(place: string | null, names: string[]): Venue {
  const blob = `${place ?? ""} ${names.join(" ")}`.toLowerCase()
  if (/\b(coffee|cafe|café|espresso|latte|roaster)\b/.test(blob)) return "coffee"
  if (/\b(sushi|ramen|poke|izakaya)\b/.test(blob)) return "sushi"
  if (/\b(pizza|pizzeria)\b/.test(blob)) return "pizza"
  if (/\b(hotel|motel|inn|lodging)\b/.test(blob)) return "hotel"
  if (/\b(grocery|grocer|supermarket)\b/.test(blob)) return "grocery"
  if (/\b(bar|tavern|pub|brewery)\b/.test(blob)) return "bar"
  if (/\b(burger|diner|grill)\b/.test(blob)) return "diner"
  return "general"
}

export function expandItemName(name: string, venue: Venue): string {
  let next = name
  for (const [pattern, replacement] of [...COMMON_NAMES, ...VENUE_NAMES[venue]]) {
    next = next.replace(pattern, replacement)
  }
  if (venue === "pizza" && /^(?:large |small |medium )?slice$/i.test(next)) next = "Pizza"
  if (next === name) return name
  return next.replace(/\S+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
}

export function contextEmoji(name: string, venue: Venue): { key: string; emoji: string } | null {
  const normalized = name.toLowerCase()
  if (/\b(combo|meal|platter|basket)\b/.test(normalized)) {
    if (venue === "pizza") return { key: "pizza", emoji: "🍕" }
    if (venue === "sushi") return { key: "sushi", emoji: "🍣" }
    if (venue === "coffee") return { key: "coffee", emoji: "☕" }
    if (venue === "bar") return { key: "beer", emoji: "🍺" }
    return { key: "burger", emoji: "🍔" }
  }
  if (venue === "hotel" && /\b(room|night|stay|suite|rate)\b/.test(normalized)) {
    return { key: "hotel", emoji: "🛏️" }
  }
  if (venue === "coffee" && /\b(drink|beverage|regular)\b/.test(normalized)) {
    return { key: "coffee", emoji: "☕" }
  }
  if (venue === "pizza" && normalized === "pizza") return { key: "pizza", emoji: "🍕" }
  if (/\b(ticket|tickets|admission|day pass)\b/.test(normalized)) {
    return { key: "ticket", emoji: "🎟️" }
  }
  return null
}
