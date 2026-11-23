export type ExamMode = "timed" | "sectional";
export type Availability = "always" | "dateRange" | "weekly";

export interface Exam {
  id: number;
  code: string;
  name: string;
  active: boolean;
  modes: ExamMode[];
  availability: Availability;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  duration?: number; // minutes, 0 = not set
  totalMarks?: number; // 0 = not set
  negativeMarking?: number; // marks lost per wrong answer
}

const BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

// shown in the error box so you can see which address the app is using
export const API_URL = BASE;

// gives up after 8 seconds instead of waiting forever
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return (res.status === 204 ? null : await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export const getExams = () => request<Exam[]>("/api/exams");

export const updateExam = (exam: Exam) =>
  request<Exam>(`/api/exams/${exam.id}`, { method: "PUT", body: JSON.stringify(exam) });

export const createExam = (data: Omit<Exam, "id">) =>
  request<Exam>("/api/exams", { method: "POST", body: JSON.stringify(data) });

export const deleteExam = async (id: number): Promise<void> => {
  await request<null>(`/api/exams/${id}`, { method: "DELETE" });
};