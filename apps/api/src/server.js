import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3001);
const examsFile = fileURLToPath(new URL("../data/exams.json", import.meta.url));

async function readExams() {
  const data = JSON.parse(await readFile(examsFile, "utf8"));
  return Array.isArray(data) ? data : [];
}

async function writeExams(exams) {
  await writeFile(examsFile, `${JSON.stringify(exams, null, 2)}\n`, "utf8");
}

const server = createServer(async (request, response) => {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (request.method === "OPTIONS") { response.writeHead(204).end(); return; }

  const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
  const send = (status, body) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(body === undefined ? undefined : JSON.stringify(body));
  };
  const readBody = async () => {
    let raw = "";
    for await (const chunk of request) raw += chunk;
    return raw ? JSON.parse(raw) : {};
  };

  try {
    if (url.pathname === "/api/health" && request.method === "GET") return send(200, { status: "ok", service: "examportal-api" });
    if (url.pathname === "/api/exams" && request.method === "GET") return send(200, await readExams());
    if (url.pathname === "/api/exams" && request.method === "POST") {
      const payload = await readBody();
      if (!payload.name?.trim()) return send(400, { error: "Exam name is required" });
      const exams = await readExams();
      const exam = { ...payload, id: randomUUID() };
      exams.push(exam);
      await writeExams(exams);
      return send(201, exam);
    }
    const examMatch = url.pathname.match(/^\/api\/exams\/([^/]+)$/);
    if (examMatch && ["PUT", "DELETE"].includes(request.method)) {
      const exams = await readExams();
      const index = exams.findIndex((exam) => String(exam.id) === decodeURIComponent(examMatch[1]));
      if (index < 0) return send(404, { error: "Exam not found" });
      if (request.method === "PUT") {
        exams[index] = { ...exams[index], ...(await readBody()), id: exams[index].id };
        await writeExams(exams);
        return send(200, exams[index]);
      }
      exams.splice(index, 1);
      await writeExams(exams);
      response.writeHead(204).end();
      return;
    }
    send(404, { error: "Not found" });
  } catch (error) {
    console.error(error);
    send(error instanceof SyntaxError ? 400 : 500, { error: error instanceof SyntaxError ? "Invalid JSON" : "Internal server error" });
  }
});

server.listen(port, host, () => {
  console.log(`ExamPortal API listening at http://${host}:${port}`);
});

const shutdown = () => {
  server.close((error) => {
    if (error) {
      console.error("API shutdown failed:", error);
      process.exitCode = 1;
    }
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
