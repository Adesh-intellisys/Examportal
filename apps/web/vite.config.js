import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

<<<<<<< Updated upstream
export default defineConfig({ plugins: [react()] });
=======
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
>>>>>>> Stashed changes
