import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    // Run only this project's tests; the AIOX vendor runtime in .aiox-core
    // ships Jest-style tests and must not be picked up by vitest.
    include: ["tests/**/*.{test,spec}.{js,ts,jsx,tsx}"],
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": "http://127.0.0.1:3001"
    }
  }
});
