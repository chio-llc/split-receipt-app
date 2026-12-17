import { useState, type PointerEvent } from "react"

import { Input } from "@/components/ui/input"
import { parseMoneyInput } from "@/lib/money"
import { cn } from "@/lib/utils"

export function MoneyField({
  cents,
  onChange,
  label,
  className,
  onPointerDown,
}: {
  cents: number
  onChange: (cents: number) => void
  label: string
  className?: string
  onPointerDown?: (event: PointerEvent<HTMLInputElement>) => void
}) {
  const [text, setText] = useState(() => (cents / 100).toFixed(2))
  const [focused, setFocused] = useState(false)

  return (
    <Input
      aria-label={label}
      inputMode="decimal"
      className={cn("w-28 shrink-0 tabular-nums", className)}
      onPointerDown={onPointerDown}
      value={focused ? text : (cents / 100).toFixed(2)}
      onFocus={() => {
        setFocused(true)
        setText((cents / 100).toFixed(2))
      }}
      onBlur={() => setFocused(false)}
      onChange={(event) => {
        setText(event.target.value)
        const parsed = parseMoneyInput(event.target.value)
        if (parsed != null) onChange(parsed)
      }}
    />
  )
}
