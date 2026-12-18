import { Capacitor } from "@capacitor/core"
import { StatusBar, Style } from "@capacitor/status-bar"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"

const native = Capacitor.isNativePlatform()

if (!native && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
  })
}

if (native) {
  void StatusBar.setBackgroundColor({ color: "#121212" }).catch(() => undefined)
  void StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined)
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="light" storageKey="split-receipt-theme">
      <App />
    </ThemeProvider>
  </StrictMode>
)
