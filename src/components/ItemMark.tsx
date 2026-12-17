import { emojiForName, itemMarks } from "@/lib/itemIcon"
import type { ReceiptItem } from "@/types"

const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'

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
      <span
        className={
          size === "sm"
            ? "flex size-11 items-center justify-center rounded-xl bg-[#fff7ed] text-[1.7rem] ring-1 ring-black/10"
            : "flex size-12 items-center justify-center rounded-2xl bg-[#fff7ed] text-[1.9rem] ring-1 ring-black/10"
        }
        style={{ fontFamily: EMOJI_FONT }}
        aria-hidden="true"
      >
        {emoji}
      </span>
      {mark?.color && (
        <span
          className={size === "sm" ? "size-3.5 rounded-full ring-2 ring-white" : "size-4 rounded-full ring-2 ring-white"}
          style={{ background: mark.color }}
          aria-hidden="true"
        />
      )}
    </span>
  )
}
