import { Plus } from "lucide-react"
import { useRef, useState } from "react"

import { useBillState } from "@/bill-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { emojiForName } from "@/lib/itemIcon"
import { parseMoneyInput } from "@/lib/money"

export function LineComposer() {
  const { addItem } = useBillState()
  const nameRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")

  const submit = () => {
    const trimmed = name.trim()
    if (!trimmed && !price.trim()) {
      nameRef.current?.focus()
      return
    }
    addItem({ name: trimmed || "New item", priceCents: parseMoneyInput(price) ?? 0 })
    setName("")
    setPrice("")
    nameRef.current?.focus()
  }

  return (
    <form
      className="fixed inset-x-0 bottom-0 z-20 border-t border-black/10 bg-[#fffdf8]/95 px-3 py-3 backdrop-blur sm:static sm:z-auto sm:rounded-3xl sm:border sm:bg-card sm:px-4"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-2">
        <span
          className="flex size-11 shrink-0 items-center justify-center text-2xl"
          style={{ fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif' }}
          aria-hidden="true"
        >
          {name.trim() ? emojiForName(name) : ""}
        </span>
        <Input
          ref={nameRef}
          aria-label="Line name"
          placeholder="Fries, hotel, ticket…"
          value={name}
          className="min-w-0 flex-1"
          onChange={(event) => setName(event.target.value)}
        />
        <Input
          aria-label="Line price"
          inputMode="decimal"
          placeholder="0.00"
          value={price}
          className="w-24 shrink-0 tabular-nums"
          onChange={(event) => setPrice(event.target.value)}
        />
        <Button type="submit" className="shrink-0" aria-label="Add line">
          <Plus />
          <span className="sr-only sm:not-sr-only">Add</span>
        </Button>
      </div>
    </form>
  )
}
