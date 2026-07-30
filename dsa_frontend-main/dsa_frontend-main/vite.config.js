import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/

import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: {
    host: true,
    allowedHosts: ["dsa-production.up.railway.app"],
  },
  server: {
    port: 5174,
    host: true,
  },
});
