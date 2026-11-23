const BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.status === 204 ? null : res.json();
}

export const getExams = () => request("/api/exams");

export const updateExam = (exam) =>
  request(`/api/exams/${exam.id}`, { method: "PUT", body: JSON.stringify(exam) });

export const createExam = (data) =>
  request("/api/exams", { method: "POST", body: JSON.stringify(data) });

export const deleteExam = (id) =>
  request(`/api/exams/${id}`, { method: "DELETE" });