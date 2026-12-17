import { emojiForName, itemMarks } from "@/lib/itemIcon"
import type { ReceiptItem } from "@/types"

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
  const emoji = mark?.emoji ?? emojiForName(item.name)
  const label = mark?.colorName
    ? `${item.name || "Item"}, ${mark.colorName} dot`
    : item.name || "Item"

  return (
    <span className="inline-flex shrink-0 items-center gap-1" role="img" aria-label={label}>
      <span className={size === "sm" ? "text-2xl leading-none" : "text-3xl leading-none"} aria-hidden="true">
        {emoji}
      </span>
      {mark?.color && (
        <span
          className={size === "sm" ? "size-3 rounded-full" : "size-3.5 rounded-full"}
          style={{ background: mark.color }}
          aria-hidden="true"
        />
      )}
    </span>
  )
}
