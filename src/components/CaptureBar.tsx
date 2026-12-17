import { ImagePlus, LoaderCircle, Plus, TextCursorInput } from "lucide-react"

import { useBillState } from "@/bill-context"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function CaptureBar() {
  const { status, message, previewUrl, readFile, setPasteOpen, addItem, loadSample, bill } = useBillState()
  const empty = bill.items.length === 0

  return (
    <section
      className={cn(
        "panel p-5",
        empty && "bg-[radial-gradient(circle_at_12px_0,transparent_10px,var(--card)_11px)] bg-size-[24px_12px] bg-position-[0_0] pt-6",
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-xl">
          <h2 className="font-heading text-2xl tracking-tight">{empty ? "Start from the receipt" : "Receipt"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {empty
              ? "Add a photo of an itemized check, paste the text, or open the diner example. Prices stay in this browser."
              : "Scan replaces the current lines after you confirm. Tax and tip from the receipt are filled in when they can be read."}
          </p>
        </div>
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Uploaded receipt"
            className="h-20 w-16 rounded-md border object-cover"
          />
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <label className={cn(buttonVariants({ size: "sm" }), status === "reading" && "pointer-events-none opacity-60")}>
          {status === "reading" ? <LoaderCircle className="animate-spin" /> : <ImagePlus />}
          {status === "reading" ? "Reading receipt…" : "Add a photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            disabled={status === "reading"}
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ""
              if (file) void readFile(file)
            }}
          />
        </label>
        <Button type="button" size="sm" variant="outline" onClick={() => setPasteOpen(true)}>
          <TextCursorInput />
          Paste text
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={addItem}>
          <Plus />
          Add a line
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={loadSample}>
          Try the diner check
        </Button>
      </div>
      {message && <p className="mt-3 text-sm text-muted-foreground">{message}</p>}
    </section>
  )
}
