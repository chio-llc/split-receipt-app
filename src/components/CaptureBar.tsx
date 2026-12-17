import { ImagePlus, LoaderCircle, Plus, TextCursorInput } from "lucide-react"

import { useBillState } from "@/bill-context"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function CaptureBar() {
  const { status, message, previewUrl, readFile, setPasteOpen, addItem, loadSample, bill } = useBillState()
  const empty = bill.items.length === 0

  return (
    <section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Uploaded receipt"
            className="h-20 w-16 rounded-md border object-cover"
          />
        )}
        {!empty && (
          <p className="max-w-xl text-sm text-muted-foreground">
            A new photo or paste replaces these lines after you confirm. Tax and tip fill in when the receipt includes them.
          </p>
        )}
      </div>
      <div className={cn("flex flex-wrap gap-2", !empty && "mt-4")}>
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
