import { Heart } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import { donateMethods, site } from "@/config"
import { cn } from "@/lib/utils"

export function DonateButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  const methods = donateMethods()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  if (methods.length === 0) return null

  if (methods.length === 1) {
    const method = methods[0]
    return (
      <a
        href={method.href}
        target="_blank"
        rel="noreferrer"
        data-slot="button"
        aria-label="Donate"
        className={cn(
          buttonVariants({ size: compact ? "icon" : "default" }),
          compact ? "size-11 shrink-0 sm:w-auto sm:px-3" : "min-h-11 px-4",
          className,
        )}
      >
        <Heart />
        <span className={compact ? "sr-only sm:not-sr-only" : undefined}>Donate</span>
      </a>
    )
  }

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        data-slot="button"
        aria-label="Donate"
        className={cn(
          buttonVariants({ size: compact ? "icon" : "default" }),
          compact ? "size-11 sm:w-auto sm:px-3" : "min-h-11 px-4",
          className,
        )}
        onClick={() => setOpen((current) => !current)}
      >
        <Heart />
        <span className={compact ? "sr-only sm:not-sr-only" : undefined}>Donate</span>
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          className={cn(
            "absolute right-0 z-50 w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border bg-white p-1 text-left text-[#121212] shadow-xl",
            compact ? "mt-2" : "bottom-full mb-2",
          )}
        >
          <p className="px-3 py-2 text-xs text-neutral-600">
            {site.name} does not store a card or a PayPal login. Each choice opens the payment site.
          </p>
          {methods.map((method) => (
            <a
              key={method.id}
              role="menuitem"
              href={method.href}
              target="_blank"
              rel="noreferrer"
              className="block rounded-xl px-3 py-3 hover:bg-neutral-100"
              onClick={() => setOpen(false)}
            >
              <span className="block text-sm font-medium">{method.label}</span>
              <span className="block text-xs text-neutral-600">{method.detail}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
