import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://moppling.akrawin.com",
  devToolbar: { enabled: false },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Hanken Grotesk",
      cssVariable: "--font-hanken",
      fallbacks: ["system-ui", "sans-serif"],
      options: { variants: [{ src: ["./src/assets/hanken-grotesk.woff2"], weight: "400 700", style: "normal" }] },
    },
  ],
});
