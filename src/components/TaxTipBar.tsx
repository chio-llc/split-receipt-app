import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatMoney, parseMoneyInput } from "@/lib/money"
import { useBillState } from "@/bill-context"

const TIP_PRESETS = [15, 18, 20, 25]

function MoneyField({
  cents,
  label,
  onChange,
}: {
  cents: number
  label: string
  onChange: (cents: number) => void
}) {
  const [text, setText] = useState(() => (cents / 100).toFixed(2))
  const [focused, setFocused] = useState(false)

  return (
    <Input
      aria-label={label}
      inputMode="decimal"
      className="w-24 tabular-nums"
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

export function TaxTipBar() {
  const billState = useBillState()
  const { bill, settlement } = billState

  return (
    <section className="grid gap-3 rounded-2xl border bg-card p-3 sm:grid-cols-2">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-medium">Tax</h2>
          <div className="flex rounded-lg bg-muted p-0.5">
            <Button
              type="button"
              size="xs"
              variant={bill.taxMode === "amount" ? "default" : "ghost"}
              onClick={() => billState.setTaxMode("amount")}
            >
              $
            </Button>
            <Button
              type="button"
              size="xs"
              variant={bill.taxMode === "percent" ? "default" : "ghost"}
              onClick={() => billState.setTaxMode("percent")}
            >
              %
            </Button>
          </div>
          {bill.taxMode === "amount" ? (
            <MoneyField cents={bill.taxAmountCents} label="Tax amount" onChange={billState.setTaxAmountCents} />
          ) : (
            <Input
              aria-label="Tax percent"
              inputMode="decimal"
              className="w-24 tabular-nums"
              value={String(bill.taxPercent)}
              onChange={(event) => billState.setTaxPercent(Number(event.target.value) || 0)}
            />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Receipt tax {formatMoney(settlement.taxCents)} split by each person's items.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-medium">Tip</h2>
          <div className="flex rounded-lg bg-muted p-0.5">
            {TIP_PRESETS.map((preset) => (
              <Button
                key={preset}
                type="button"
                size="xs"
                variant={bill.tipMode === "percent" && bill.tipPercent === preset ? "default" : "ghost"}
                onClick={() => {
                  billState.setTipMode("percent")
                  billState.setTipPercent(preset)
                }}
              >
                {preset}%
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-muted p-0.5">
            <Button
              type="button"
              size="xs"
              variant={bill.tipMode === "amount" ? "default" : "ghost"}
              onClick={() => billState.setTipMode("amount")}
            >
              $
            </Button>
            <Button
              type="button"
              size="xs"
              variant={bill.tipMode === "percent" ? "default" : "ghost"}
              onClick={() => billState.setTipMode("percent")}
            >
              %
            </Button>
          </div>
          {bill.tipMode === "amount" ? (
            <MoneyField cents={bill.tipAmountCents} label="Tip amount" onChange={billState.setTipAmountCents} />
          ) : (
            <Input
              aria-label="Tip percent"
              inputMode="decimal"
              className="w-24 tabular-nums"
              value={String(bill.tipPercent)}
              onChange={(event) => billState.setTipPercent(Number(event.target.value) || 0)}
            />
          )}
          <div className="flex rounded-lg bg-muted p-0.5">
            <Button
              type="button"
              size="xs"
              variant={bill.tipBase === "subtotal" ? "default" : "ghost"}
              onClick={() => billState.setTipBase("subtotal")}
            >
              Before tax
            </Button>
            <Button
              type="button"
              size="xs"
              variant={bill.tipBase === "withTax" ? "default" : "ghost"}
              onClick={() => billState.setTipBase("withTax")}
            >
              After tax
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Tip on this check: {formatMoney(settlement.tipCents)}.</p>
      </div>
    </section>
  )
}
