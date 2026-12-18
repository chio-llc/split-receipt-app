import type { CapacitorConfig } from "@capacitor/cli"

const config: CapacitorConfig = {
  appId: "llc.chio.splitreceipt",
  appName: "Split Receipt",
  webDir: "dist",
  android: {
    backgroundColor: "#121212",
  },
  ios: {
    backgroundColor: "#121212",
  },
  plugins: {
    StatusBar: {
      style: "DARK",
      backgroundColor: "#121212",
    },
    Keyboard: {
      resize: "body",
    },
  },
}

export default config
