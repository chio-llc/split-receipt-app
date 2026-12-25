import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"

import { formatMoney } from "@/lib/money"
import { parseReceipt, receiptCharges } from "@/lib/parseReceipt"
import { readReceiptImage } from "@/lib/ocr"
import { settleBill, type Settlement } from "@/lib/settle"
import { writeBillHash } from "@/lib/shareBill"
import { createBill, createId, loadInitialBill, nextPersonColor, saveBill } from "@/lib/storage"
import type { Bill, ParsedReceipt, ViewMode } from "@/types"

type BillContextValue = {
  bill: Bill
  view: ViewMode
  setView: (view: ViewMode) => void
  settlement: Settlement
  status: "idle" | "reading"
  message: string | null
  previewUrl: string | null
  pasteOpen: boolean
  setPasteOpen: (open: boolean) => void
  pasteText: string
  setPasteText: (text: string) => void
  replaceOpen: boolean
  updateItem: (
    itemId: string,
    patch: { name?: string; priceCents?: number; emoji?: string | null; marker?: string | null },
  ) => void
  removeItem: (itemId: string) => void
  addItem: (draft?: { name?: string; priceCents?: number }) => void
  duplicateItem: (itemId: string) => void
  moveItem: (itemId: string, direction: -1 | 1, amongIds: string[]) => void
  toggleAssignee: (itemId: string, personId: string) => void
  assignExclusive: (itemId: string, personId: string | null) => void
  splitEvenly: (itemId: string) => void
  renamePerson: (personId: string, name: string) => void
  addPerson: () => void
  removePerson: (personId: string) => void
  setTaxMode: (mode: Bill["taxMode"]) => void
  setTaxAmountCents: (cents: number) => void
  setTaxPercent: (percent: number) => void
  setTipMode: (mode: Bill["tipMode"]) => void
  setTipAmountCents: (cents: number) => void
  setTipPercent: (percent: number) => void
  setTipBase: (base: Bill["tipBase"]) => void
  readFile: (file: File) => Promise<void>
  applyPastedText: (force?: boolean) => void
  confirmReplace: () => void
  cancelReplace: () => void
  reset: () => void
}

const BillContext = createContext<BillContextValue | null>(null)

function commitParsed(parsed: ParsedReceipt, current: Bill): Bill {
  return {
    ...current,
    items: parsed.items.map((item) => ({
      id: createId(),
      name: item.name,
      priceCents: item.priceCents,
      assignees: [],
    })),
    ...receiptCharges(parsed),
    place: parsed.place,
  }
}

export function BillProvider({ children }: { children: ReactNode }) {
  const [bill, setBill] = useState<Bill>(() => loadInitialBill())
  const [view, setView] = useState<ViewMode>("board")
  const [status, setStatus] = useState<"idle" | "reading">("idle")
  const [message, setMessage] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState("")
  const [pendingText, setPendingText] = useState<string | null>(null)
  const billRef = useRef(bill)

  useEffect(() => {
    billRef.current = bill
    saveBill(bill)
    writeBillHash(bill)
  }, [bill])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const settlement = useMemo(() => settleBill(bill), [bill])

  const applyText = (text: string, force = false) => {
    const parsed = parseReceipt(text)
    if (parsed.items.length === 0) {
      setPasteText(text)
      setPasteOpen(true)
      setMessage("No item prices found. Edit the text and try again, or add lines yourself.")
      return
    }
    if (!force && billRef.current.items.length > 0) {
      setPendingText(text)
      return
    }
    setBill((current) => commitParsed(parsed, current))
    setView("board")
    const taxNote =
      parsed.taxCents != null ? `Tax ${formatMoney(parsed.taxCents)}.` : "Tax left at $0.00."
    const tipNote =
      parsed.tipCents != null ? `Tip ${formatMoney(parsed.tipCents)}.` : "Tip left at $0.00."
    const placeNote = parsed.place ? `${parsed.place}. ` : ""
    setMessage(`${placeNote}Found ${parsed.items.length} items. ${taxNote} ${tipNote}`)
  }

  const value = useMemo<BillContextValue>(
    () => ({
      bill,
      view,
      setView,
      settlement,
      status,
      message,
      previewUrl,
      pasteOpen,
      setPasteOpen,
      pasteText,
      setPasteText,
      replaceOpen: pendingText != null,
      updateItem: (itemId, patch) => {
        setBill((current) => ({
          ...current,
          items: current.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
        }))
      },
      removeItem: (itemId) => {
        setBill((current) => ({
          ...current,
          items: current.items.filter((item) => item.id !== itemId),
        }))
      },
      addItem: (draft) => {
        const name = draft?.name?.trim() || "New item"
        setBill((current) => ({
          ...current,
          items: [
            ...current.items,
            { id: createId(), name, priceCents: draft?.priceCents ?? 0, assignees: [], emoji: null },
          ],
        }))
      },
      duplicateItem: (itemId) => {
        setBill((current) => {
          const index = current.items.findIndex((item) => item.id === itemId)
          if (index < 0) return current
          const source = current.items[index]
          const copy = {
            id: createId(),
            name: source.name,
            priceCents: source.priceCents,
            assignees: [],
            emoji: source.emoji ?? null,
          }
          const items = [...current.items]
          items.splice(index + 1, 0, copy)
          return { ...current, items }
        })
      },
      moveItem: (itemId, direction, amongIds) => {
        setBill((current) => {
          const visible = amongIds.filter((id) => current.items.some((item) => item.id === id))
          const position = visible.indexOf(itemId)
          const target = position + direction
          if (position < 0 || target < 0 || target >= visible.length) return current
          const items = [...current.items]
          const from = items.findIndex((item) => item.id === itemId)
          const to = items.findIndex((item) => item.id === visible[target])
          if (from < 0 || to < 0) return current
          const [moved] = items.splice(from, 1)
          items.splice(to, 0, moved)
          return { ...current, items }
        })
      },
      toggleAssignee: (itemId, personId) => {
        setBill((current) => ({
          ...current,
          items: current.items.map((item) => {
            if (item.id !== itemId) return item
            const hasPerson = item.assignees.includes(personId)
            return {
              ...item,
              assignees: hasPerson
                ? item.assignees.filter((id) => id !== personId)
                : [...item.assignees, personId],
            }
          }),
        }))
      },
      assignExclusive: (itemId, personId) => {
        setBill((current) => ({
          ...current,
          items: current.items.map((item) =>
            item.id === itemId ? { ...item, assignees: personId ? [personId] : [] } : item,
          ),
        }))
      },
      splitEvenly: (itemId) => {
        setBill((current) => ({
          ...current,
          items: current.items.map((item) =>
            item.id === itemId ? { ...item, assignees: current.people.map((person) => person.id) } : item,
          ),
        }))
      },
      renamePerson: (personId, name) => {
        setBill((current) => ({
          ...current,
          people: current.people.map((person) => (person.id === personId ? { ...person, name } : person)),
        }))
      },
      addPerson: () => {
        setBill((current) => ({
          ...current,
          people: [
            ...current.people,
            {
              id: createId(),
              name: `Person ${current.people.length + 1}`,
              color: nextPersonColor(current.people),
            },
          ],
        }))
      },
      removePerson: (personId) => {
        setBill((current) => ({
          ...current,
          people: current.people.filter((person) => person.id !== personId),
          items: current.items.map((item) => ({
            ...item,
            assignees: item.assignees.filter((id) => id !== personId),
          })),
        }))
      },
      setTaxMode: (mode) => setBill((current) => ({ ...current, taxMode: mode })),
      setTaxAmountCents: (cents) => setBill((current) => ({ ...current, taxAmountCents: Math.max(0, cents) })),
      setTaxPercent: (percent) => setBill((current) => ({ ...current, taxPercent: Math.max(0, percent) })),
      setTipMode: (mode) => setBill((current) => ({ ...current, tipMode: mode })),
      setTipAmountCents: (cents) => setBill((current) => ({ ...current, tipAmountCents: Math.max(0, cents) })),
      setTipPercent: (percent) => setBill((current) => ({ ...current, tipPercent: Math.max(0, percent) })),
      setTipBase: (base) => setBill((current) => ({ ...current, tipBase: base })),
      readFile: async (file) => {
        if (file.type === "image/heic" || /\.heic$/i.test(file.name)) {
          setMessage("This browser can't read HEIC photos. Save a JPG or PNG and try again.")
          return
        }
        if (file.type && !file.type.startsWith("image/")) {
          setMessage("Choose a photo of the receipt.")
          return
        }
        setStatus("reading")
        setMessage(null)
        try {
          const read = await readReceiptImage(file)
          setPreviewUrl(URL.createObjectURL(read.preview))
          setPasteText(read.text)
          applyText(read.text)
        } catch {
          setPasteOpen(true)
          setMessage("Couldn't read that photo. Paste the receipt text instead.")
        } finally {
          setStatus("idle")
        }
      },
      applyPastedText: (force = false) => {
        applyText(pasteText, force)
        if (parseReceipt(pasteText).items.length > 0) setPasteOpen(false)
      },
      confirmReplace: () => {
        if (pendingText) applyText(pendingText, true)
        setPendingText(null)
        setPasteOpen(false)
      },
      cancelReplace: () => setPendingText(null),
      reset: () => {
        setBill(createBill())
        setView("board")
        setMessage(null)
        setPasteText("")
        setPendingText(null)
        setPreviewUrl((current) => {
          if (current) URL.revokeObjectURL(current)
          return null
        })
      },
    }),
    [bill, message, pasteOpen, pasteText, pendingText, previewUrl, settlement, status, view],
  )

  return <BillContext.Provider value={value}>{children}</BillContext.Provider>
}

export function useBillState() {
  const context = useContext(BillContext)
  if (!context) throw new Error("useBillState must be used within BillProvider")
  return context
}
