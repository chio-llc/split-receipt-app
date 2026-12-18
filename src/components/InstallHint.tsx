import { Capacitor } from "@capacitor/core"
import { useState } from "react"

const DISMISS_KEY = "split-receipt-install-dismissed"

function alreadyInstalled() {
  const nav = navigator as Navigator & { standalone?: boolean }
  return nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches
}

export function InstallHint() {
  const [hidden, setHidden] = useState(() => {
    try {
      return Capacitor.isNativePlatform() || alreadyInstalled() || localStorage.getItem(DISMISS_KEY) === "1"
    } catch {
      return true
    }
  })

  if (hidden) return null

  return (
    <p className="flex flex-wrap items-start justify-between gap-2 rounded-2xl border bg-card px-3 py-2 text-xs text-muted-foreground">
      <span>
        Save it on your phone: in Safari tap Share, then Add to Home Screen. In Chrome, open the menu and choose Install app or Add to Home screen. The icon is labeled Split Bill.
      </span>
      <button
        type="button"
        className="shrink-0 font-medium text-foreground underline underline-offset-2"
        onClick={() => {
          try {
            localStorage.setItem(DISMISS_KEY, "1")
          } catch {
            // The hint can stay for this visit if storage is blocked.
          }
          setHidden(true)
        }}
      >
        Hide
      </button>
    </p>
  )
}
