
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico"],
      manifest: {
        name: "Handball Goalkeeper Scouting",
        short_name: "Handball Scout",
        description: "Handball goalkeeper match scouting application.",
        theme_color: "#0f172a",
        background_color: "#ffffff",
        display: "standalone",
        orientation: "landscape",
        start_url: "/",
        scope: "/",
id: "/",
icons: [
  {
    src: "/logo-192.png",
    sizes: "192x192",
    type: "image/png",
  },
  {
    src: "/logo-512.png",
    sizes: "512x512",
    type: "image/png",
  },
],      },
    }),
  ],
});
