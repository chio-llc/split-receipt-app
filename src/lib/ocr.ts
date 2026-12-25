import { parseReceipt } from "@/lib/parseReceipt"
import { isolateReceipt } from "@/lib/receiptCrop"

export type ReceiptRead = {
  text: string
  preview: Blob
}

async function recognize(image: Blob): Promise<string> {
  const { createWorker } = await import("tesseract.js")
  const worker = await createWorker("eng")
  try {
    const result = await worker.recognize(image)
    return result.data.text
  } finally {
    await worker.terminate()
  }
}

export async function readReceiptImage(file: File): Promise<ReceiptRead> {
  let prepared: { image: Blob; cropped: boolean }
  try {
    prepared = await isolateReceipt(file)
  } catch {
    prepared = { image: file, cropped: false }
  }

  const text = await recognize(prepared.image)
  if (prepared.cropped && parseReceipt(text).items.length === 0) {
    const fullText = await recognize(file)
    if (parseReceipt(fullText).items.length > 0) return { text: fullText, preview: file }
  }

  return { text, preview: prepared.image }
}
