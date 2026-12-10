const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function parseErrorResponse(response) {
  try {
    const data = await response.json();
    return {
      message: data?.error || `Request failed (${response.status})`,
      code: data?.code || 'REQUEST_FAILED',
    };
  } catch {
    return {
      message: `Request failed (${response.status})`,
      code: 'REQUEST_FAILED',
    };
  }
}

export async function getGeminiHealth() {
  const response = await fetch(`${API_BASE}/api/health`);
  if (!response.ok) {
    throw new Error('Unable to reach Examportal API server');
  }
  return response.json();
}

export async function generatePracticeQuiz({ exam, topic, difficulty, count }) {
  const response = await fetch(`${API_BASE}/api/gemini/practice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ exam, topic, difficulty, count }),
  });

  if (!response.ok) {
    const err = await parseErrorResponse(response);
    const error = new Error(err.message);
    error.code = err.code;
    throw error;
  }

  return response.json();
}

export async function streamTutorChat({
  exam,
  message,
  questionContext,
  previousInteractionId,
  onMeta,
  onDelta,
  onDone,
  signal,
}) {
  const response = await fetch(`${API_BASE}/api/gemini/tutor/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      exam,
      message,
      questionContext,
      previousInteractionId,
    }),
    signal,
  });

  if (!response.ok) {
    const err = await parseErrorResponse(response);
    const error = new Error(err.message);
    error.code = err.code;
    throw error;
  }

  if (!response.body) {
    throw new Error('Streaming is not supported in this browser response.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const dispatchEvent = (rawEvent) => {
    const lines = rawEvent.split(/\r?\n/);
    let eventName = 'message';
    const dataLines = [];

    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) return;
    const payload = JSON.parse(dataLines.join('\n'));

    if (eventName === 'meta') {
      onMeta?.(payload);
    } else if (eventName === 'delta') {
      onDelta?.(payload.text || '');
    } else if (eventName === 'done') {
      onDone?.(payload);
    } else if (eventName === 'error') {
      const error = new Error(payload.error || 'Gemini streaming error');
      error.code = payload.code || 'STREAM_ERROR';
      throw error;
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let boundary = buffer.indexOf('\n\n');
    while (boundary !== -1) {
      const chunk = buffer.slice(0, boundary).trim();
      buffer = buffer.slice(boundary + 2);
      if (chunk) {
        dispatchEvent(chunk);
      }
      boundary = buffer.indexOf('\n\n');
    }
  }

  if (buffer.trim()) {
    dispatchEvent(buffer.trim());
  }
}
