import cors from "cors";
import express from "express";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const examsFile = fileURLToPath(new URL("../data/exams.json", import.meta.url));

async function readExams() {
  try {
    const data = JSON.parse(await readFile(examsFile, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function writeExams(exams) {
  await writeFile(examsFile, `${JSON.stringify(exams, null, 2)}\n`, "utf8");
}

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    status: "ok",
    service: "examportal-api",
  });
});

app.get("/api/exams", async (_request, response, next) => {
  try { response.json(await readExams()); } catch (error) { next(error); }
});

app.post("/api/exams", async (request, response, next) => {
  try {
    if (!request.body?.name?.trim()) return response.status(400).json({ error: "Exam name is required" });
    const exams = await readExams();
    const exam = { ...request.body, id: randomUUID() };
    exams.push(exam);
    await writeExams(exams);
    response.status(201).json(exam);
  } catch (error) { next(error); }
});

app.put("/api/exams/:id", async (request, response, next) => {
  try {
    const exams = await readExams();
    const index = exams.findIndex((exam) => String(exam.id) === request.params.id);
    if (index < 0) return response.status(404).json({ error: "Exam not found" });
    exams[index] = { ...exams[index], ...request.body, id: exams[index].id };
    await writeExams(exams);
    response.json(exams[index]);
  } catch (error) { next(error); }
});

app.delete("/api/exams/:id", async (request, response, next) => {
  try {
    const exams = await readExams();
    const updated = exams.filter((exam) => String(exam.id) !== request.params.id);
    if (updated.length === exams.length) return response.status(404).json({ error: "Exam not found" });
    await writeExams(updated);
    response.status(204).end();
  } catch (error) { next(error); }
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
