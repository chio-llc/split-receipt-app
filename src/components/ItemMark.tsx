import {
  Beef,
  CakeSlice,
  Coffee,
  CupSoda,
  EggFried,
  Fish,
  Hamburger,
  Pizza,
  Popcorn,
  Salad,
  Sandwich,
  Soup,
  Utensils,
  type LucideIcon,
} from "lucide-react"

import { iconKeyForName, itemMarks, type ItemIconKey } from "@/lib/itemIcon"
import type { ReceiptItem } from "@/types"

const ICONS: Record<ItemIconKey, LucideIcon | "fries"> = {
  fries: "fries",
  burger: Hamburger,
  pizza: Pizza,
  taco: Sandwich,
  sushi: Fish,
  salad: Salad,
  sandwich: Sandwich,
  steak: Beef,
  chicken: Utensils,
  fish: Fish,
  pasta: Soup,
  soup: Soup,
  coffee: Coffee,
  tea: Coffee,
  drink: CupSoda,
  dessert: CakeSlice,
  breakfast: EggFried,
  popcorn: Popcorn,
  meal: Utensils,
}

function FriesIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M9 9.5c.2-2.2.8-4.2 1.4-5.2.3.9.5 2.2.4 3.6M12 9.2c0-2.6.4-5 1-6.2.4 1.2.5 3 .4 4.6M14.8 9.4c.1-1.8.6-3.4 1.1-4.4-.2 1.4-.2 2.8-.1 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M7.2 10.2h9.6l-.9 9.3a1 1 0 0 1-1 .9H9.1a1 1 0 0 1-1-.9l-.9-9.3z" fill="currentColor" opacity="0.25" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

export function ItemMark({
  item,
  items,
  size = "md",
}: {
  item: ReceiptItem
  items: ReceiptItem[]
  size?: "sm" | "md"
}) {
  const mark = itemMarks(items).find((entry) => entry.id === item.id)
  const key = mark?.key ?? iconKeyForName(item.name)
  const color = mark?.color ?? "#6b4f3a"
  const Icon = ICONS[key]
  const label =
    mark?.twinIndex != null
      ? `${item.name || "Item"}, color ${mark.twinIndex} of ${mark.twinCount}`
      : item.name || "Item"

  return (
    <span
      className={size === "sm" ? "flex size-9 shrink-0 items-center justify-center rounded-xl" : "flex size-11 shrink-0 items-center justify-center rounded-2xl"}
      style={{ background: color, color: "#fff" }}
      role="img"
      aria-label={label}
    >
      {Icon === "fries" ? <FriesIcon className={size === "sm" ? "size-5" : "size-6"} /> : <Icon className={size === "sm" ? "size-4" : "size-5"} />}
    </span>
  )
}
