
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
<<<<<<< HEAD
    host: "0.0.0.0",
    port: 5173,
  },
  build: {
    rollupOptions: {
      input: [
        "index.html",
        "my-schedule.html",
        "schedule-exam.html"
      ],
    },
  },
});
=======
    port: 8082,
    strictPort: true,
    host: true,
  },
});
>>>>>>> origin/shraddha
