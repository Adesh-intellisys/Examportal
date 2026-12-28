import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom"],
  },

  server: {
    host: "0.0.0.0",
    port: 8082,
    strictPort: true,
    proxy: {
      "/api": "http://127.0.0.1:3001",
    },
  },

  build: {
    rollupOptions: {
      input: [
        "index.html",
        "my-schedule.html",
        "schedule-exam.html",
      ],
    },
  },
});
