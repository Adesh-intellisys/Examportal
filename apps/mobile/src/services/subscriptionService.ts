import AsyncStorage from "@react-native-async-storage/async-storage";

export const ALL_EXAMS = ["JEE", "NEET", "CET", "FMGE"];

export interface Plan {
  id: number | null;
  name: string;
  icon: string; // crown | star | gem | calendar
  price: number;
  period: "" | "month" | "year";
  tagline: string;
  features: string[];
  exams: string[];
  active: boolean;
  badge: "" | "popular" | "value";
  mockTests: number; // 0 = unlimited
  maxExams: number; // 0 = unlimited (kept in the data, not shown)
}

export type SubStatus = "Active" | "Cancelled" | "Expired";

export interface Subscription {
  id: number;
  student: string;
  email: string;
  plan: string;
  exam: string;
  amount: number;
  startDate: string; // YYYY-MM-DD
  status: SubStatus;
}

const PLANS_KEY = "examprep_plans";
const SUBS_KEY = "examprep_subscriptions";
const POLICY_KEY = "examprep_free_exam_policy";

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {}
  return fallback;
}

async function write(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/* ---------------- plans ---------------- */
const seedPlans: Plan[] = [
  { id: 1, name: "Free", icon: "crown", price: 0, period: "", tagline: "Try the basics",
    features: ["1 exam", "basic score report", "3 mock tests"], exams: ["JEE", "NEET", "CET", "FMGE"],
    active: true, badge: "", mockTests: 3, maxExams: 1 },
  { id: 2, name: "Premium", icon: "star", price: 499, period: "month", tagline: "Access to 10 mock tests",
    features: ["Basic Fully Material", "Performance Analysis", "10 Full Length Tests"], exams: ["JEE", "NEET", "CET", "FMGE"],
    active: true, badge: "popular", mockTests: 10, maxExams: 2 },
  { id: 3, name: "Pro", icon: "gem", price: 1499, period: "month", tagline: "Advanced Learning & Practice",
    features: ["Previous Year Paper", "Priority Support", "All Mock Test"], exams: ["JEE", "NEET", "CET", "FMGE"],
    active: true, badge: "", mockTests: 0, maxExams: 4 },
  { id: 4, name: "Annual", icon: "calendar", price: 3999, period: "year", tagline: "Best Value For Long Term",
    features: ["All Pro Feature", "Unlimited Mock Test"], exams: ["JEE", "NEET", "CET", "FMGE"],
    active: true, badge: "value", mockTests: 0, maxExams: 0 },
];

// plans saved before these fields existed get the starter values
// plans saved before these fields existed get the starter values
function normalizePlan(p: Plan): Plan {
  const seed = seedPlans.find((s) => s.id === p.id);
  const saved = p as Partial<Plan>; // older saved plans may not have the new fields
  return {
    ...p,
    badge: saved.badge ?? seed?.badge ?? "",
    mockTests: saved.mockTests ?? seed?.mockTests ?? 0,
    maxExams: saved.maxExams ?? seed?.maxExams ?? 0,
  };
}

export async function getPlans(): Promise<Plan[]> {
  const stored = await read<Plan[]>(PLANS_KEY, seedPlans);
  return stored.map(normalizePlan);
}

// creates the plan when it has no id, otherwise updates it
export async function savePlan(plan: Plan): Promise<Plan> {
  const list = await getPlans();
  if (!plan.id) {
    const created = { ...plan, id: Date.now(), icon: plan.icon || "star" };
    await write(PLANS_KEY, [...list, created]);
    return created;
  }
  await write(PLANS_KEY, list.map((p) => (p.id === plan.id ? { ...plan } : p)));
  return { ...plan };
}

export async function setPlanActive(id: number, active: boolean) {
  const list = await getPlans();
  await write(PLANS_KEY, list.map((p) => (p.id === id ? { ...p, active } : p)));
}

export async function deletePlan(id: number) {
  const list = await getPlans();
  await write(PLANS_KEY, list.filter((p) => p.id !== id));
}

// used by "Undo" after a delete: puts the plan back at its old position
export async function restorePlan(plan: Plan, index: number) {
  const list = await getPlans();
  if (list.some((p) => p.id === plan.id)) return;
  list.splice(Math.max(0, Math.min(index, list.length)), 0, plan);
  await write(PLANS_KEY, list);
}

/* ---------------- subscriptions ---------------- */
const seedSubs: Subscription[] = [
  { id: 1,  student: "Rohit Sharma",   email: "rohit.sharma@example.com",   plan: "Premium", exam: "JEE",  amount: 499,  startDate: "2026-10-20", status: "Active" },
  { id: 2,  student: "Riya Singh",     email: "riya.singh@example.com",     plan: "Pro",     exam: "NEET", amount: 1499, startDate: "2026-10-24", status: "Active" },
  { id: 3,  student: "Priya Varma",    email: "priya.varma@example.com",    plan: "Annual",  exam: "CET",  amount: 3999, startDate: "2026-10-30", status: "Active" },
  { id: 4,  student: "Aman Verma",     email: "aman.verma@example.com",     plan: "Free",    exam: "JEE",  amount: 0,    startDate: "2026-10-18", status: "Active" },
  { id: 5,  student: "Sneha Patil",    email: "sneha.patil@example.com",    plan: "Premium", exam: "NEET", amount: 499,  startDate: "2026-10-15", status: "Active" },
  { id: 6,  student: "Karan Mehta",    email: "karan.mehta@example.com",    plan: "Pro",     exam: "JEE",  amount: 1499, startDate: "2026-10-12", status: "Cancelled" },
  { id: 7,  student: "Neha Joshi",     email: "neha.joshi@example.com",     plan: "Annual",  exam: "FMGE", amount: 3999, startDate: "2026-10-09", status: "Active" },
  { id: 8,  student: "Vikram Rao",     email: "vikram.rao@example.com",     plan: "Premium", exam: "CET",  amount: 499,  startDate: "2026-10-05", status: "Active" },
  { id: 9,  student: "Anjali Nair",    email: "anjali.nair@example.com",    plan: "Pro",     exam: "FMGE", amount: 1499, startDate: "2026-09-28", status: "Active" },
  { id: 10, student: "Rahul Desai",    email: "rahul.desai@example.com",    plan: "Premium", exam: "JEE",  amount: 499,  startDate: "2026-09-14", status: "Expired" },
  { id: 11, student: "Pooja Kulkarni", email: "pooja.kulkarni@example.com", plan: "Free",    exam: "NEET", amount: 0,    startDate: "2026-09-10", status: "Active" },
  { id: 12, student: "Sahil Khan",     email: "sahil.khan@example.com",     plan: "Pro",     exam: "CET",  amount: 1499, startDate: "2026-09-02", status: "Expired" },
  { id: 13, student: "Meera Iyer",     email: "meera.iyer@example.com",     plan: "Annual",  exam: "JEE",  amount: 3999, startDate: "2026-08-22", status: "Active" },
  { id: 14, student: "Dev Malhotra",   email: "dev.malhotra@example.com",   plan: "Premium", exam: "NEET", amount: 499,  startDate: "2026-08-11", status: "Cancelled" },
];

export const getSubscriptions = () => read<Subscription[]>(SUBS_KEY, seedSubs);

// changes = [{ id, status }, ...]  (used for single, bulk and undo)
export async function updateSubscriptionStatuses(changes: { id: number; status: SubStatus }[]) {
  const map = new Map(changes.map((c) => [c.id, c.status]));
  const list = await getSubscriptions();
  await write(
    SUBS_KEY,
    list.map((s) => (map.has(s.id) ? { ...s, status: map.get(s.id) as SubStatus } : s))
  );
}

export const updateSubscriptionStatus = (id: number, status: SubStatus) =>
  updateSubscriptionStatuses([{ id, status }]);

/* ---------------- free exam policy ---------------- */
export async function getFreeExamPolicy(): Promise<number> {
  return read<number>(POLICY_KEY, 1);
}

export async function saveFreeExamPolicy(count: number) {
  await write(POLICY_KEY, count);
}