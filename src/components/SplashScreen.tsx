import { useEffect, useState } from "react"

const HOLD_MS = 2300
const REDUCED_MS = 1100

export function SplashScreen() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timer = window.setTimeout(() => setVisible(false), reduced ? REDUCED_MS : HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div className="splash" role="status" aria-live="polite">
      <div className="splash-receipt" aria-hidden="true">
        <div className="splash-half splash-half-left" />
        <div className="splash-half splash-half-right" />
      </div>
      <p className="splash-name">Split Receipt</p>
      <p className="splash-line">Splitting bills, made easy.</p>
    </div>
  )
}
