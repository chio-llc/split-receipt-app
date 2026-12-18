import { Check, Share } from "lucide-react"
import { useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import { site } from "@/config"
import { currentShareUrl } from "@/lib/shareBill"
import { cn } from "@/lib/utils"

export function ShareButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false)

  const onShare = async () => {
    const url = currentShareUrl()
    const payload = { title: site.name, text: "Continue this split.", url }
    if (typeof navigator.share === "function") {
      try {
        const allowed = typeof navigator.canShare !== "function" || navigator.canShare(payload)
        await navigator.share(allowed ? payload : { url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this link", url)
    }
  }

  return (
    <button
      type="button"
      data-slot="button"
      aria-label={copied ? "Link copied" : "Share"}
      className={cn(buttonVariants({ size: compact ? "icon" : "sm" }), "size-11 shrink-0 sm:w-auto sm:px-3", className)}
      onClick={() => void onShare()}
    >
      {copied ? <Check /> : <Share />}
      <span className="sr-only sm:not-sr-only">{copied ? "Copied" : "Share"}</span>
    </button>
  )
}
