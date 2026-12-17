export async function readReceiptImage(file: File): Promise<string> {
  const { createWorker } = await import("tesseract.js")
  const worker = await createWorker("eng")
  try {
    const result = await worker.recognize(file)
    return result.data.text
  } finally {
    await worker.terminate()
  }
}
