import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Served from GitHub Pages at /cellar-ctf/.
export default defineConfig({
  base: process.env.CELLAR_BASE ?? "/cellar-ctf/",
  plugins: [react()],
  build: { target: "es2022", chunkSizeWarningLimit: 7000 },
});
