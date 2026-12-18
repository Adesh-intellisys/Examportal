import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // The npm workspace can hoist lucide-react next to the mobile workspace's
    // React version. Keep the dashboard and every React library on one runtime.
    dedupe: ['react', 'react-dom'],
  },

  server: {
    port: 5173,
    host: true,
    proxy: {
      "/api": "http://127.0.0.1:3001",
    },
  },
});
