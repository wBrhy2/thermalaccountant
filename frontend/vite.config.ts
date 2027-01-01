import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, "src/main.ts"),
      name: "ThermalAccountantPanel",
      formats: ["iife"],
      fileName: () => "thermalaccountant-panel.js",
    },
    outDir: "../custom_components/thermalaccountant/frontend",
    emptyOutDir: false,
    rollupOptions: {
      // No external dependencies – everything is bundled
    },
  },
});
