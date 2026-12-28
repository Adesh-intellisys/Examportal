import cors from "cors";
import express from "express";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const VERIFICATION_LIFETIME_MS = 2 * 60 * 60 * 1000;
const verificationSessions = new Map();

function readStudentCredentials() {
  try {
    const configured = JSON.parse(process.env.STUDENT_VERIFICATION_CREDENTIALS_JSON || "[]");
    if (!Array.isArray(configured)) return [];
    return configured.filter((credential) =>
      typeof credential?.studentId === "string" &&
      typeof credential?.salt === "string" && /^(?:[\da-f]{2}){16,64}$/i.test(credential.salt) &&
      typeof credential?.passwordHash === "string" && /^[\da-f]{128}$/i.test(credential.passwordHash));
  } catch {
    return [];
  }
}

function getVerifiedSession(request, bookingId) {
  const authorization = request.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const session = verificationSessions.get(token);
  if (!session || session.expiresAt <= Date.now() || session.bookingId !== String(bookingId)) {
    if (token) verificationSessions.delete(token);
    return null;
  }
  return session;
}

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    status: "ok",
    service: "examportal-api",
  });
});

app.post("/api/student-verification/verify", (request, response) => {
  const { bookingId, examId, studentId, password } = request.body || {};
  if (typeof bookingId !== "string" || !bookingId.trim() || typeof examId !== "string" ||
      typeof studentId !== "string" || !studentId.trim() || typeof password !== "string" || !password) {
    response.status(400).json({ error: "Enter your Student ID and password." });
    return;
  }

  const credentials = readStudentCredentials();
  if (!credentials.length) {
    response.status(503).json({ error: "Student account verification is not configured. Contact your ExamHub administrator." });
    return;
  }

  const record = credentials.find((item) => item.studentId.toLowerCase() === studentId.trim().toLowerCase());
  if (!record) {
    response.status(401).json({ error: "Student ID or password is incorrect." });
    return;
  }

  let submittedHash;
  try {
    submittedHash = scryptSync(password, Buffer.from(record.salt, "hex"), 64);
  } catch {
    response.status(401).json({ error: "Student ID or password is incorrect." });
    return;
  }
  const expectedHash = Buffer.from(record.passwordHash, "hex");
  if (expectedHash.length !== submittedHash.length || !timingSafeEqual(submittedHash, expectedHash)) {
    response.status(401).json({ error: "Student ID or password is incorrect." });
    return;
  }

  const token = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + VERIFICATION_LIFETIME_MS;
  for (const [activeToken, session] of verificationSessions) {
    if (session.expiresAt <= Date.now()) verificationSessions.delete(activeToken);
  }
  verificationSessions.set(token, {
    studentId: record.studentId,
    bookingId: bookingId.trim(),
    examId: examId.trim(),
    expiresAt,
  });
  response.status(200).json({ verificationToken: token, studentId: record.studentId, expiresAt });
});

app.get("/api/student-verification/:bookingId/session", (request, response) => {
  const session = getVerifiedSession(request, request.params.bookingId);
  if (!session) {
    response.status(401).json({ error: "Student verification is required or has expired." });
    return;
  }
  response.status(200).json({ studentId: session.studentId, examId: session.examId, expiresAt: session.expiresAt });
});

app.use((_request, response) => {
  response.status(404).json({ error: "Not found" });
});

app.use((error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  console.error(error);
  const status =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 600
      ? error.status
      : 500;

  response.status(status).json({
    error: status === 400 ? "Invalid request body" : "Internal server error",
  });
});

export default app;
