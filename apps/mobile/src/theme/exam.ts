import {
  GraduationCap, LayoutDashboard, FileText, CalendarDays,
  ChartNoAxesColumnIncreasing, Crown, UserRound, Settings,
  Bell, Headset, Stethoscope, Landmark,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";

/* ============ TYPES ============ */

export type ExamStatus = "Active" | "Deactive" | "Coming Soon" | "Unavailable";
export type ExamColor = "purple" | "blue" | "orange" | "teal";
export type ModalType =
  | "tests" | "taken" | "score" | "explore" | "subscription" | "unavailable";

export interface Exam {
  id: string;
  name: string;
  full: string;
  status: ExamStatus;
  tests: number;
  taken: number;
  score: string;
  subjects: string[];
  date: string;
  color: ExamColor;
  icon: LucideIcon;
}

export interface ModalState {
  exam: Exam;
  type: ModalType;
}

export interface AvailableTest {
  id: number;
  name: string;
  type: string;
  duration: string;
  questions: string;
  status: string;
}

export type Grad = readonly [string, string, ...string[]];

/* ============ EXAM DATA ============ */

export const exams: Exam[] = [
  {
    id: "jee", name: "JEE", full: "Joint Entrance Examination",
    status: "Active", tests: 24, taken: 12, score: "87/300",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    date: "30 Nov 2026", color: "purple", icon: Landmark,
  },
  {
    id: "neet", name: "NEET", full: "National Eligibility cum Entrance Test",
    status: "Active", tests: 30, taken: 8, score: "580/720",
    subjects: ["Physics", "Chemistry", "Biology"],
    date: "30 Nov 2026", color: "blue", icon: Stethoscope,
  },
  {
    id: "cet", name: "CET", full: "Common Entrance Test",
    status: "Deactive", tests: 18, taken: 0, score: "—",
    subjects: ["Logical Reasoning", "Mathematics", "English"],
    date: "Subscription Required", color: "orange", icon: GraduationCap,
  },
  {
    id: "fmge", name: "FMGE", full: "Foreign Medical Graduate Examination",
    status: "Active", tests: 20, taken: 6, score: "650/800",
    subjects: ["Anatomy", "Physiology", "Pathology"],
    date: "30 Nov 2026", color: "teal", icon: Stethoscope,
  },
];

export const navItems: [string, LucideIcon][] = [
  ["Dashboard", LayoutDashboard],
  ["Exams", FileText],
  ["My Schedule", CalendarDays],
  ["Results", ChartNoAxesColumnIncreasing],
  ["Subscription", Crown],
  ["Profile", UserRound],
  ["Settings", Settings],
  ["Notifications", Bell],
  ["Support", Headset],
];

export const getAvailableTests = (exam: Exam): AvailableTest[] => {
  const testTypes = [
    "Full Syllabus Mock Test", "Chapter Wise Test", "Level Based Test",
    "Previous Year Pattern", "Practice Test",
  ];
  if (exam.status === "Unavailable") return [];
  return Array.from({ length: exam.tests }, (_, i) => ({
    id: i + 1,
    name: `${exam.name} Mock Test ${String(i + 1).padStart(2, "0")}`,
    type: testTypes[i % testTypes.length],
    duration: "60 mins",
    questions: "100 MCQs",
    status: "Available",
  }));
};

/* ============ THEME ============ */

export const colors = {
  section: "#F7F8FF",
  heading: "#102344",
  purple: "#6957FF",
  border: "#DCDDF4",
};

export const examTheme: Record<
  ExamColor,
  { banner: Grad; accent: string; heading: string; chipBg: string; chipText: string; action: Grad }
> = {
  purple: {
    banner: ["#3510A2", "#6140D0", "#9673EF"], accent: "#6957FF",
    heading: "#5429D9", chipBg: "#EAE4FF", chipText: "#4926B9",
    action: ["#7045F0", "#4E22C9"],
  },
  blue: {
    banner: ["#073B97", "#2768CA", "#69A5F6"], accent: "#1685FF",
    heading: "#1761CF", chipBg: "#DFECFF", chipText: "#175CC3",
    action: ["#3978F0", "#1451BC"],
  },
  orange: {
    banner: ["#101D4A", "#263E7D", "#657AB7"], accent: "#F28A13",
    heading: "#D97910", chipBg: "#FFF0DE", chipText: "#A85A00",
    action: ["#FFC16B", "#F39D32"],
  },
  teal: {
    banner: ["#005269", "#087F98", "#51B4C5"], accent: "#008D91",
    heading: "#00858B", chipBg: "#DDF7F6", chipText: "#00777D",
    action: ["#31AFC0", "#087E91"],
  },
};

export const statusTheme = {
  active: { bg: "#C9FFF1", text: "#075349", dot: "#00A48B" },
  soon: { bg: "#FFF0D9", text: "#935000", dot: "#F28A13" },
  deactive: { bg: "#FFF0DC", text: "#B7650B", dot: "#F59E0B" },
  unavailable: { bg: "#FFF0F0", text: "#DC3545", dot: "#DC3545" },
};

export const subscribeGradient: Grad = ["#E58B20", "#F3A33D"];