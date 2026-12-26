/// <reference types="vitest" />
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('/data/') || id.includes('\\data\\')) return 'anatomy-data';
        },
      },
    },
  },
  server: {
    host: true,
    watch: {
      usePolling: true,
      interval: 1000,
      ignored: ["**/public/models/**"],
    },
  },
  test: {
    environment: "happy-dom",
  },
});
