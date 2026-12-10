const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000/api")
  .replace(/\/+$/, "");

export async function apiRequest(path, { method = "GET", token, body } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error("Could not reach the API. Make sure the API server is running.");
  }

  const responseText = await response.text();
  let payload = null;
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      throw new Error(`The API returned an invalid response (HTTP ${response.status}).`);
    }
  }

  if (!response.ok) {
    const requestError = new Error(
      payload?.message || `Request failed (HTTP ${response.status}).`,
    );
    requestError.status = response.status;
    throw requestError;
  }

  return payload;
}