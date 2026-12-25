import { parseReceipt } from "@/lib/parseReceipt"
import { isolateReceipt } from "@/lib/receiptCrop"

export type ReceiptRead = {
  text: string
  preview: Blob
}

function readScore(text: string): number {
  const parsed = parseReceipt(text)
  const itemSum = parsed.items.reduce((sum, item) => sum + item.priceCents, 0)
  let score = parsed.items.length * 10
  if (parsed.subtotalCents != null && itemSum === parsed.subtotalCents) score += 80
  if (parsed.taxCents != null) score += 8
  if (parsed.totalCents != null) score += 8
  if (parsed.tipCents != null) score += 4
  return score
}

async function recognize(image: Blob): Promise<string> {
  const { createWorker, PSM } = await import("tesseract.js")
  const worker = await createWorker("eng")
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK })
    const block = await worker.recognize(image)
    const parsed = parseReceipt(block.data.text)
    const itemSum = parsed.items.reduce((sum, item) => sum + item.priceCents, 0)
    if (parsed.items.length > 0 && (parsed.subtotalCents == null || itemSum === parsed.subtotalCents)) {
      return block.data.text
    }
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_COLUMN })
    const column = await worker.recognize(image)
    return readScore(column.data.text) > readScore(block.data.text) ? column.data.text : block.data.text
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
  if (prepared.cropped && readScore(text) < 40) {
    const fullText = await recognize(file)
    if (readScore(fullText) > readScore(text)) return { text: fullText, preview: file }
  }

  return { text, preview: prepared.image }
}
