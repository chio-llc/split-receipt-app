import { Camera, ImagePlus, LoaderCircle, Plus, TextCursorInput } from "lucide-react"

import { useBillState } from "@/bill-context"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function PhotoInput({
  label,
  capture,
  icon,
  busy,
  onFile,
}: {
  label: string
  capture?: boolean
  icon: "camera" | "upload"
  busy: boolean
  onFile: (file: File) => void
}) {
  const Icon = icon === "camera" ? Camera : ImagePlus
  return (
    <label className={cn(buttonVariants({ size: "default" }), busy && "pointer-events-none opacity-60")}>
      {busy ? <LoaderCircle className="animate-spin" /> : <Icon />}
      {busy ? "Reading receipt…" : label}
      <input
        type="file"
        accept="image/*"
        capture={capture ? "environment" : undefined}
        className="sr-only"
        disabled={busy}
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (file) onFile(file)
        }}
      />
    </label>
  )
}

export function CaptureBar() {
  const { status, message, previewUrl, readFile, setPasteOpen, addItem, bill } = useBillState()
  const empty = bill.items.length === 0
  const busy = status === "reading"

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
            A new photo replaces these lines after you confirm. Tax and tip fill in when the receipt includes them.
          </p>
        )}
      </div>
      <div className={cn("flex flex-wrap items-center gap-2", !empty && "mt-4")}>
        <PhotoInput label="Take photo" capture icon="camera" busy={busy} onFile={(file) => void readFile(file)} />
        <PhotoInput label="Upload photo" icon="upload" busy={busy} onFile={(file) => void readFile(file)} />
        <Button type="button" size="sm" variant="outline" onClick={addItem}>
          <Plus />
          Add a line
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setPasteOpen(true)}>
          <TextCursorInput />
          Paste text
        </Button>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Take photo asks for the camera. Upload photo uses a picture you already have. Paste text is there when a photo cannot be read.
      </p>
      {message && <p className="mt-2 text-sm text-muted-foreground">{message}</p>}
    </section>
  )
}
