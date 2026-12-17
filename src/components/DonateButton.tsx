import { Heart } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { site } from "@/config"
import { cn } from "@/lib/utils"

export function DonateButton({ className }: { className?: string }) {
  return (
    <a
      href={site.donateUrl}
      target="_blank"
      rel="noreferrer"
      className={cn(buttonVariants({ size: "sm" }), "shrink-0", className)}
    >
      <Heart />
      Donate
    </a>
  )
}
