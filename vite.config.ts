import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// A relative base can be hosted easily on GitHub Pages later.
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    port: 3000,
    open: true,
  },
});
