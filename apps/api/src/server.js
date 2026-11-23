import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "exams.json");

// Used the first time the API runs (before data/exams.json exists)
const seed = [
  { id: 1, code: "JEE", name: "Joint Enterance Examination", active: true, modes: ["timed"], availability: "always", startDate: "", endDate: "" },
  { id: 2, code: "NEET", name: "National Eligibility cum Entrance Test", active: true, modes: ["timed"], availability: "dateRange", startDate: "2026-10-10", endDate: "2026-11-20" },
  { id: 3, code: "CET", name: "Common Entrance Test", active: false, modes: ["sectional"], availability: "dateRange", startDate: "2026-10-10", endDate: "2026-11-20" },
];

/* ---------- file storage helpers ---------- */
function write(list) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(list, null, 2));
}

function read() {
  if (!fs.existsSync(DB_FILE)) write(seed);
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch {
    write(seed); // file was empty or corrupted: start again from the seed
    return seed;
  }
}

/* ---------- app ---------- */
const app = express();
app.use(cors());
app.use(express.json());

// health check: http://localhost:4000/
app.get("/", (_req, res) => res.json({ status: "ok", service: "ExamPrep API" }));

// GET all exams
app.get("/api/exams", (_req, res) => {
  res.json(read());
});

// POST create exam
app.post("/api/exams", (req, res) => {
  const { name } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ message: "Exam name is required" });
  }
  const exam = {
    ...req.body,
    name: String(name).trim(),
    code: req.body.code?.trim() || String(name).trim(),
    id: Date.now(),
  };
  write([...read(), exam]); // added at the end of the list (after CET)
  res.status(201).json(exam);
});

// PUT update exam
app.put("/api/exams/:id", (req, res) => {
  const id = Number(req.params.id);
  const list = read();
  if (!list.some((e) => e.id === id)) {
    return res.status(404).json({ message: "Exam not found" });
  }
  const updated = { ...req.body, id };
  write(list.map((e) => (e.id === id ? updated : e)));
  res.json(updated);
});

// DELETE exam (used by the "Delete Exam" button)
app.delete("/api/exams/:id", (req, res) => {
  const id = Number(req.params.id);
  const list = read();
  if (!list.some((e) => e.id === id)) {
    return res.status(404).json({ message: "Exam not found" });
  }
  write(list.filter((e) => e.id !== id));
  res.status(204).end();
});

// unknown routes
app.use((_req, res) => res.status(404).json({ message: "Route not found" }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, "0.0.0.0", () =>
  console.log(`API running on http://localhost:${PORT}`)
);