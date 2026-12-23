import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const apiEntry = fileURLToPath(new URL('../api/src/server.js', import.meta.url));
const apiDirectory = fileURLToPath(new URL('../api/', import.meta.url));

function localApi() {
  let apiProcess;

  return {
    name: 'examportal-local-api',
    configureServer: async (server) => {
      try {
        const response = await fetch('http://127.0.0.1:3001/api/health', {
          signal: AbortSignal.timeout(800),
        });
        if (response.ok) return;
      } catch {
        // Start the API below when no healthy local instance is available.
      }

      apiProcess = spawn(process.execPath, [apiEntry], {
        cwd: apiDirectory,
        stdio: 'inherit',
        windowsHide: true,
      });
      apiProcess.on('error', (error) => {
        server.config.logger.error(`Could not start the local API: ${error.message}`);
      });

      for (let attempt = 0; attempt < 20; attempt += 1) {
        try {
          const response = await fetch('http://127.0.0.1:3001/api/health', {
            signal: AbortSignal.timeout(500),
          });
          if (response.ok) break;
        } catch {
          // The API may need a moment to bind its port.
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
      }

      server.httpServer?.once('close', () => {
        if (apiProcess && !apiProcess.killed) apiProcess.kill();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApi()],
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
