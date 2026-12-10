import { createServer } from './app.js';
import { env, isGeminiConfigured } from './config/env.js';

const server = createServer();

server.listen(env.port, () => {
  const status = isGeminiConfigured()
    ? 'GEMINI_API_KEY detected'
    : 'GEMINI_API_KEY not set (set it in apps/api/.env)';
  console.log(
    `[examportal-api] Listening on http://localhost:${env.port} | model=${env.geminiModel} | ${status}`,
  );
});
