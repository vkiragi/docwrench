import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.docwrench.app",
  appName: "DocWrench",
  // Capacitor requires a webDir even when wrapping a hosted Next.js app.
  // For native build, point `server.url` at your deployed Next.js URL.
  webDir: "out",
  server: {
    // url: "https://your-deployed-docwrench.vercel.app",
    androidScheme: "https",
    iosScheme: "https",
    cleartext: false,
  },
  ios: {
    contentInset: "always",
    backgroundColor: "#0a0a0a",
  },
};

export default config;
