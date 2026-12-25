import { Trash2 } from "lucide-react"
import { useState, type PointerEvent } from "react"

import { useBillState } from "@/bill-context"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatMoney } from "@/lib/money"
import type { ReceiptItem } from "@/types"

function keepControl(event: PointerEvent) {
  event.stopPropagation()
}

export function DeleteItemButton({ item }: { item: ReceiptItem }) {
  const { removeItem } = useBillState()
  const [open, setOpen] = useState(false)
  const label = item.name.trim() || "this line"
  const shared = item.assignees.length > 1

  return (
    <>
      <Button
        type="button"
        size="icon"
        variant="destructive"
        className="ml-1 text-red-700"
        aria-label={`Delete ${label}`}
        onPointerDown={keepControl}
        onClick={() => setOpen(true)}
      >
        <Trash2 />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {label}?</DialogTitle>
            <DialogDescription>
              {shared
                ? `This removes ${label} (${formatMoney(item.priceCents)}) from everyone sharing it. It stays gone unless you add the line again.`
                : `This removes ${label} (${formatMoney(item.priceCents)}) from the check. It stays gone unless you add the line again.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Keep
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                removeItem(item.id)
                setOpen(false)
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
