import type { CapacitorConfig } from "@capacitor/cli"

const config: CapacitorConfig = {
  appId: "llc.chio.splitreceipt",
  appName: "Split Receipt",
  webDir: "dist",
  android: {
    backgroundColor: "#241c18",
  },
  ios: {
    backgroundColor: "#241c18",
  },
  plugins: {
    StatusBar: {
      style: "DARK",
      backgroundColor: "#241c18",
    },
    Keyboard: {
      resize: "body",
    },
  },
}

export default config
