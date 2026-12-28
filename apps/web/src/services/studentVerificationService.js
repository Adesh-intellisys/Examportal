const SESSION_PREFIX = "examportal.mock-verification.";

function sessionKey(bookingId) {
  return `${SESSION_PREFIX}${encodeURIComponent(String(bookingId))}`;
}

function readToken(bookingId) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey(bookingId)) || "null");
    return typeof saved?.token === "string" ? saved.token : "";
  } catch {
    return "";
  }
}

export function saveStudentVerification(bookingId, verification) {
  try {
    sessionStorage.setItem(sessionKey(bookingId), JSON.stringify(verification));
  } catch {
    throw new Error("Verification could not be saved in this browser session. Please try again.");
  }
}

export function clearStudentVerification(bookingId) {
  try {
    sessionStorage.removeItem(sessionKey(bookingId));
  } catch {
    // The server still rejects requests without a valid verification token.
  }
}

export async function verifyStudentCredentials({ bookingId, examId, studentId, password }) {
  const response = await fetch("/api/student-verification/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingId, examId, studentId, password }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Unable to verify your student account.");
  return data;
}

export async function getStudentVerification(bookingId, expectedExamId) {
  const token = readToken(bookingId);
  if (!token) throw new Error("Verify your Student ID and password before continuing.");
  const response = await fetch(`/api/student-verification/${encodeURIComponent(String(bookingId))}/session`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    clearStudentVerification(bookingId);
    throw new Error(data.error || "Your verification has expired. Verify again to continue.");
  }
  if (expectedExamId && String(data.examId) !== String(expectedExamId)) {
    clearStudentVerification(bookingId);
    throw new Error("This verification belongs to a different examination. Verify again to continue.");
  }
  return data;
}

