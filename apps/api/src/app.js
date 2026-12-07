import http from 'node:http';
import { env, isGeminiConfigured } from './config/env.js';
import {
  MissingApiKeyError,
  createTutorStream,
  generatePracticeQuestions,
} from './services/geminiService.js';

const MAX_BODY_BYTES = 1024 * 256;

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', env.allowedOrigin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function sendJson(res, statusCode, payload) {
  setCorsHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function sendSseEvent(res, event, data) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 }));
      }
    });

    req.on('error', reject);
  });
}

function formatError(error) {
  if (error instanceof MissingApiKeyError) {
    return {
      statusCode: 503,
      payload: {
        error: error.message,
        code: error.code,
      },
    };
  }

  const statusCode = Number(error?.statusCode || error?.status) || 500;
  return {
    statusCode: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    payload: {
      error: error?.message || 'Unexpected Gemini API error',
      code: error?.code || 'GEMINI_REQUEST_FAILED',
    },
  };
}

export function createRequestHandler() {
  return async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'OPTIONS') {
      setCorsHeaders(res);
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/health') {
      sendJson(res, 200, {
        ok: true,
        service: 'examportal-api',
        model: env.geminiModel,
        geminiConfigured: isGeminiConfigured(),
      });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/gemini/practice') {
      try {
        const body = await readJsonBody(req);
        const topic = String(body.topic || '').trim();
        const exam = String(body.exam || 'JEE Main & Advanced').trim();
        const difficulty = String(body.difficulty || 'Exam Level').trim();
        const count = Number(body.count || 3);

        if (!topic) {
          sendJson(res, 400, {
            error: 'Please provide a topic to generate practice questions.',
            code: 'INVALID_TOPIC',
          });
          return;
        }

        const result = await generatePracticeQuestions({ exam, topic, difficulty, count });
        sendJson(res, 200, result);
      } catch (error) {
        const { statusCode, payload } = formatError(error);
        sendJson(res, statusCode, payload);
      }
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/gemini/tutor/stream') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (error) {
        const { statusCode, payload } = formatError(error);
        sendJson(res, statusCode, payload);
        return;
      }

      const message = String(body.message || '').trim();
      const exam = String(body.exam || 'JEE Main & Advanced').trim();
      const questionContext = String(body.questionContext || '').trim();
      const previousInteractionId = String(body.previousInteractionId || '').trim();

      if (!message) {
        sendJson(res, 400, {
          error: 'Please enter a doubt or question for the AI Study Coach.',
          code: 'INVALID_MESSAGE',
        });
        return;
      }

      setCorsHeaders(res);
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      });

      let closed = false;
      req.on('close', () => {
        closed = true;
      });

      try {
        const stream = await createTutorStream({
          exam,
          message,
          questionContext,
          previousInteractionId,
        });

        let interactionId = '';
        let usage = null;

        for await (const event of stream) {
          if (closed) break;

          if (event.event_type === 'interaction.created' && event.interaction?.id) {
            interactionId = event.interaction.id;
            sendSseEvent(res, 'meta', {
              interactionId,
              model: env.geminiModel,
            });
          } else if (
            event.event_type === 'step.delta' &&
            event.delta?.type === 'text' &&
            event.delta.text
          ) {
            sendSseEvent(res, 'delta', { text: event.delta.text });
          } else if (event.event_type === 'interaction.completed') {
            interactionId = event.interaction?.id || interactionId;
            usage = event.interaction?.usage || null;
          }
        }

        if (!closed) {
          sendSseEvent(res, 'done', { interactionId, usage });
          res.end();
        }
      } catch (error) {
        if (!closed) {
          const { payload } = formatError(error);
          sendSseEvent(res, 'error', payload);
          res.end();
        }
      }
      return;
    }

    sendJson(res, 404, { error: 'Not found', code: 'NOT_FOUND' });
  };
}

export function createServer() {
  return http.createServer(createRequestHandler());
}
