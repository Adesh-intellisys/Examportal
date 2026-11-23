import { ToneName } from "../theme/colors";
import type { Exam } from "../services/examService";

const BY_CODE: Record<string, ToneName> = { JEE: "purple", NEET: "mint", CET: "peach", FMGE: "sky" };
const CYCLE: ToneName[] = ["purple", "mint", "peach", "sky", "rose"];

interface Named {
  code: string;
  name: string;
}

// a fixed colour per exam: known exams have their own, others get one from the list
export function examTone(exam: Named): ToneName {
  const key = (exam.code || exam.name || "").trim().toUpperCase();
  if (BY_CODE[key]) return BY_CODE[key];
  const n = [...key].reduce((a, c) => a + c.charCodeAt(0), 0);
  return CYCLE[n % CYCLE.length];
}

export const examLabel = (e: Named) => (e.code && e.code !== "NEW" ? e.code : e.name);
export const examInitials = (e: Named) => (examLabel(e) || "?").trim().slice(0, 2).toUpperCase();

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

// exam rules are 0 = "not set" for exams saved before these fields existed
export type FormExam = Exam & { duration: number; totalMarks: number; negativeMarking: number };
export const withDefaults = (e: Exam): FormExam => ({ duration: 0, totalMarks: 0, negativeMarking: 0, ...e });

export const NEGATIVE_OPTIONS = [
  { value: 0, label: "None" },
  { value: 0.25, label: "¼ mark" },
  { value: 0.33, label: "⅓ mark" },
  { value: 0.5, label: "½ mark" },
];
export const negativeLabel = (v: number) =>
  NEGATIVE_OPTIONS.find((o) => o.value === Number(v))?.label ?? `${v} mark`;

// 180 -> "3h", 90 -> "1h 30m", 45 -> "45 min"
export function formatDuration(min: number): string {
  const m = Number(min);
  if (!m) return "";
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!h) return `${r} min`;
  return r ? `${h}h ${r}m` : `${h}h`;
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export type PhaseTone = "purple" | "green" | "orange" | "blue" | "red";

// where the exam is right now, based on its schedule
export function examPhase(exam: Exam): { label: string; tone: PhaseTone; live: boolean } {
  if (exam.availability === "always") return { label: "Always on", tone: "green", live: true };
  if (exam.availability === "weekly") return { label: "Weekly", tone: "purple", live: false };
  if (!exam.startDate || !exam.endDate) return { label: "Not scheduled", tone: "purple", live: false };
  const today = todayISO();
  if (today < exam.startDate) return { label: "Upcoming", tone: "blue", live: false };
  if (today > exam.endDate) return { label: "Ended", tone: "orange", live: false };
  return { label: "Live", tone: "green", live: true };
}