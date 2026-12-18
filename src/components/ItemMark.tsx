import { useState } from "react"

import { useBillState } from "@/bill-context"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ICON_GROUPS, SHAPE_CHOICES, emojiForName, itemMarks } from "@/lib/itemIcon"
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
  const { updateItem } = useBillState()
  const [open, setOpen] = useState(false)
  const [shapeOpen, setShapeOpen] = useState(false)
  const mark = itemMarks(items).find((entry) => entry.id === item.id)
  const suggestion = emojiForName(item.name)
  const emoji = mark?.emoji ?? suggestion
  const label = mark?.colorName
    ? `Change icon for ${item.name || "item"}, ${mark.colorName} dot`
    : `Change icon for ${item.name || "item"}`

  return (
    <>
      <span className="inline-flex shrink-0 items-center gap-1">
        <button
          type="button"
          className={
            size === "sm"
              ? "flex size-11 items-center justify-center rounded-xl bg-[#fff7ed] text-[1.7rem] ring-1 ring-black/10"
              : "flex size-12 items-center justify-center rounded-2xl bg-[#fff7ed] text-[1.9rem] ring-1 ring-black/10"
          }
          style={{ fontFamily: EMOJI_FONT }}
          aria-label={label}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => setOpen(true)}
        >
          {emoji}
        </button>
        {mark?.shape && (
          <button
            type="button"
            className="flex size-8 items-center justify-center text-lg"
            style={{ fontFamily: EMOJI_FONT }}
            aria-label={`Change the shape next to ${item.name || "this line"}`}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => setShapeOpen(true)}
          >
            {mark.shape}
          </button>
        )}
      </span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Icon for {item.name || "this line"}</DialogTitle>
            <DialogDescription>The suggestion comes from this line’s title. Meals, sides, sweets, and drinks are below it.</DialogDescription>
          </DialogHeader>
          <div className="flex max-h-[50vh] flex-col gap-3 overflow-y-auto" style={{ fontFamily: EMOJI_FONT }}>
            <section>
              <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Suggested</h3>
              <button
                type="button"
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff7ed] text-2xl ring-2 ring-[#121212]"
                aria-label={`Use suggested ${suggestion}`}
                onClick={() => {
                  updateItem(item.id, { emoji: null })
                  setOpen(false)
                }}
              >
                {suggestion}
              </button>
            </section>
            {ICON_GROUPS.map((group) => (
              <section key={group.label}>
                <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">{group.label}</h3>
                <div className="grid grid-cols-6 gap-2">
                  {group.emojis.map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      className="flex h-12 items-center justify-center rounded-xl bg-[#fff7ed] text-2xl ring-1 ring-black/10"
                      aria-label={`Use ${choice}`}
                      onClick={() => {
                        updateItem(item.id, { emoji: choice })
                        setOpen(false)
                      }}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
          <button
            type="button"
            className="text-sm text-muted-foreground underline underline-offset-2"
            onClick={() => {
              updateItem(item.id, { emoji: null })
              setOpen(false)
            }}
          >
            Use the suggestion
          </button>
        </DialogContent>
      </Dialog>
      <Dialog open={shapeOpen} onOpenChange={setShapeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Shape next to {item.name || "this line"}</DialogTitle>
            <DialogDescription>Circles are first. Squares and diamonds follow.</DialogDescription>
          </DialogHeader>
          <div className="grid max-h-[50vh] grid-cols-6 gap-2 overflow-y-auto" style={{ fontFamily: EMOJI_FONT }}>
            {SHAPE_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                className="flex h-12 items-center justify-center rounded-xl bg-[#fff7ed] text-2xl ring-1 ring-black/10"
                aria-label={`Use ${choice}`}
                onClick={() => {
                  updateItem(item.id, { marker: choice })
                  setShapeOpen(false)
                }}
              >
                {choice}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="text-sm text-muted-foreground underline underline-offset-2"
            onClick={() => {
              updateItem(item.id, { marker: null })
              setShapeOpen(false)
            }}
          >
            Use the automatic color
          </button>
        </DialogContent>
      </Dialog>
    </>
  )
}
