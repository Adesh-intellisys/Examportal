import React, { useMemo, useState } from "react";
import {
  SafeAreaView, ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

const C = { purple: "#7a4a9c", purpleD: "#5e3580", lav: "#a79bea", bg: "#f1eef6", ink: "#1f1b2e", mut: "#6b6880", blue: "#3b5bff" };

const EXAMS = [
  { key: "jee", name: "JEE", sub: "IIT - JEE Preparation", icon: "🎓", bg: "#e3dcfa", btn: "#6a3fd1", route: "JEEMain" },
  { key: "neet", name: "NEET", sub: "Medical Entrance Preparation", icon: "🩺", bg: "#d6f3e0", btn: "#18b85a", route: "NEET" },
  { key: "cet", name: "CET", sub: "State Entrance Preparation", icon: "🏆", bg: "#ffe6cf", btn: "#ff6a00", route: "CETPCM" },
];
const UPCOMING = { title: "JEE Main Mock Test 01", status: "Upcoming", date: "15 Oct 2026", duration: "180 minutes", questions: "100 questions" };
const STATUS = [
  { label: "Upcoming", value: 2, icon: "📅", bg: "#ffe6cf" },
  { label: "Ongoing", value: 1, icon: "⭐", bg: "#dbe5ff" },
  { label: "Completed", value: 5, icon: "✅", bg: "#d6f3e0" },
  { label: "Cancelled", value: 0, icon: "❌", bg: "#fde0ee" },
];
const QUICK = [
  { label: "Subject Tests", icon: "📘", bg: "#e6e0fb", route: "SubjectTests" },
  { label: "Mock Tests", icon: "📝", bg: "#dbe9ff", route: "MockTests" },
  { label: "Practice Question", icon: "❓", bg: "#d8f5e3", route: "Practice" },
  { label: "History", icon: "🕒", bg: "#fff3c4", route: "History" },
  { label: "Results", icon: "📊", bg: "#fde0ee", route: "Results" },
  { label: "Bookmarks", icon: "🔖", bg: "#efe0ff", route: "Bookmarks" },
  { label: "Settings", icon: "⚙️", bg: "#e5e7eb", route: "Settings" },
];
const SUB = { plan: "Premium Plan", validTill: "15 Nov 2026", active: true, perks: ["Full Mock Tests", "Practice Questions", "Expert Support"] };
const EXAM_DAYS = ["2026-10-15"];
const USER_NAME = "Vedika Sapkal"; // replace with useAuth().user?.name

function CalendarCard({ examDays }: { examDays: string[] }) {
  const [cursor, setCursor] = useState(new Date());
  const today = new Date();
  const y = cursor.getFullYear();
  const m = cursor.getMonth();

  const cells = useMemo(() => {
    const first = new Date(y, m, 1).getDay();
    const total = new Date(y, m + 1, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)] as (number | null)[];
  }, [y, m]);

  const iso = (d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const isToday = (d: number) => today.getFullYear() === y && today.getMonth() === m && today.getDate() === d;

  return (
    <View style={s.card}>
      <View style={s.rowBetween}>
        <View>
          <Text style={s.h3}>Calendar</Text>
          <Text style={s.muted}>{cursor.toLocaleString("en-US", { month: "long", year: "numeric" })}</Text>
        </View>
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity onPress={() => setCursor(new Date(y, m - 1, 1))} accessibilityLabel="Previous month">
            <Text style={s.nav}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setCursor(new Date(y, m + 1, 1))} accessibilityLabel="Next month">
            <Text style={s.nav}>›</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={s.calGrid}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <View key={`h${i}`} style={s.calCell}><Text style={s.calHead}>{d}</Text></View>
        ))}
        {cells.map((d, i) => (
          <View key={i} style={s.calCell}>
            {d ? (
              <View style={[s.calDay, isToday(d) && s.calToday, examDays.includes(iso(d)) && s.calExam]}>
                <Text style={[s.calText, isToday(d) && { color: "#fff" }]}>{d}</Text>
              </View>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const navigation = useNavigation<any>();

  // Only navigates if the route is registered, so unfinished screens don't crash.
  const go = (route: string) => {
    const names: string[] = navigation.getState()?.routeNames ?? [];
    if (names.includes(route)) navigation.navigate(route);
    else console.log(`Route "${route}" is not registered yet`);
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll}>
        {/* top bar */}
        <View style={s.top}>
          <TextInput style={s.search} placeholder="Hinted search text" placeholderTextColor="#8a8599" />
          <TouchableOpacity onPress={() => go("Notifications")} accessibilityLabel="Notifications">
            <Text style={{ fontSize: 20 }}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.avatar} onPress={() => go("Profile")} accessibilityLabel="Profile">
            <Text style={s.avatarText}>{USER_NAME[0]}</Text>
          </TouchableOpacity>
        </View>

        {/* hero */}
        <View style={s.hero}>
          <View style={{ flex: 1 }}>
            <Text style={s.heroTitle}>Hello, {USER_NAME} 👋</Text>
            <Text style={s.heroText}>Welcome back! Keep learning, keep growing. Your future is in your hands!</Text>
          </View>
          <Text style={{ fontSize: 48 }}>👨‍💻</Text>
        </View>

        {/* choose exam */}
        <View style={s.card}>
          <Text style={s.h3}>Choose Your Exam</Text>
          <Text style={s.muted}>Select your target exam and start your preparation</Text>
          {EXAMS.map((e) => (
            <View key={e.key} style={[s.examTile, { backgroundColor: e.bg }]}>
              <Text style={{ fontSize: 30 }}>{e.icon}</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={s.bold}>{e.name}</Text>
                <Text style={s.muted}>{e.sub}</Text>
              </View>
              <TouchableOpacity style={[s.btn, { backgroundColor: e.btn }]} onPress={() => go(e.route)}>
                <Text style={s.btnText}>Start Now →</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* upcoming */}
        <View style={s.card}>
          <View style={s.rowBetween}>
            <Text style={s.h3}>Upcoming Exam</Text>
            <TouchableOpacity onPress={() => go("MySchedule")}><Text style={s.link}>View All →</Text></TouchableOpacity>
          </View>
          <View style={s.upBox}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
              <Text style={s.upIco}>📄</Text>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={s.bold}>{UPCOMING.title}</Text>
                <View style={s.pill}><Text style={s.pillText}>{UPCOMING.status}</Text></View>
              </View>
            </View>
            <Text style={s.upLine}>📅 {UPCOMING.date}</Text>
            <Text style={s.upLine}>⏱️ {UPCOMING.duration}</Text>
            <Text style={s.upLine}>📋 {UPCOMING.questions}</Text>
            <TouchableOpacity style={[s.btn, { backgroundColor: C.purple, marginTop: 12, alignItems: "center" }]} onPress={() => go("MySchedule")}>
              <Text style={s.btnText}>View Details</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* schedule */}
        <View style={s.card}>
          <Text style={s.h3}>Schedule Your Exam</Text>
          <Text style={s.muted}>Plan your study and book your exam</Text>
          <View style={s.schedRow}>
            <TouchableOpacity style={[s.btn, { backgroundColor: C.blue }]} onPress={() => go("Schedule")}>
              <Text style={s.btnText}>Schedule Exam →</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 40 }}>🗓️</Text>
          </View>
        </View>

        <CalendarCard examDays={EXAM_DAYS} />

        {/* status */}
        <View style={s.card}>
          <View style={s.rowBetween}>
            <Text style={s.h3}>Exam Status</Text>
            <TouchableOpacity onPress={() => go("Results")}><Text style={s.link}>View All →</Text></TouchableOpacity>
          </View>
          <View style={s.statusGrid}>
            {STATUS.map((t) => (
              <View key={t.label} style={[s.statusTile, { backgroundColor: t.bg }]}>
                <Text style={{ fontSize: 18 }}>{t.icon}</Text>
                <Text style={[s.bold, { marginLeft: 6, flex: 1, fontSize: 13 }]}>{t.label}</Text>
                <Text style={{ fontSize: 18, fontWeight: "700" }}>{t.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* quick access */}
        <View style={s.card}>
          <Text style={s.h3}>Quick Access</Text>
          <View style={s.quickGrid}>
            {QUICK.map((q) => (
              <TouchableOpacity key={q.label} style={[s.quickItem, { backgroundColor: q.bg }]} onPress={() => go(q.route)}>
                <Text style={{ fontSize: 22 }}>{q.icon}</Text>
                <Text style={s.quickText}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* subscription */}
        <View style={s.card}>
          <View style={s.rowBetween}>
            <Text style={s.h3}>Subscription Status</Text>
            <TouchableOpacity onPress={() => go("Subscriptions")}><Text style={s.link}>View Plan →</Text></TouchableOpacity>
          </View>
          <View style={s.subBox}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={{ fontSize: 26 }}>👑</Text>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={s.bold}>{SUB.plan}</Text>
                <Text style={s.muted}>Valid Till: {SUB.validTill}</Text>
              </View>
              <View style={[s.badge, { backgroundColor: SUB.active ? "#18b85a" : "#c0392b" }]}>
                <Text style={s.badgeText}>{SUB.active ? "Active" : "Expired"}</Text>
              </View>
            </View>
            <View style={s.perks}>
              {SUB.perks.map((p) => <Text key={p} style={s.perk}>{p}</Text>)}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const shadow = Platform.select({
  ios: { shadowColor: "#3c2864", shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  android: { elevation: 2 },
  default: { boxShadow: "0 1px 4px rgba(60,40,100,0.08)" } as any,
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 14, paddingBottom: 32, gap: 14 },
  top: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.purple, borderRadius: 14, padding: 10 },
  search: { flex: 1, backgroundColor: "#f4f0f8", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, color: C.ink },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
  avatarText: { color: C.purple, fontWeight: "700", fontSize: 16 },
  hero: { backgroundColor: C.lav, borderRadius: 14, padding: 20, flexDirection: "row", alignItems: "center" },
  heroTitle: { fontSize: 22, fontWeight: "700", color: C.ink, marginBottom: 6 },
  heroText: { fontSize: 13, color: C.ink },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 16, ...(shadow as object) },
  h3: { fontSize: 16, fontWeight: "700", color: C.ink },
  muted: { fontSize: 12, color: C.mut },
  bold: { fontWeight: "600", color: C.ink, fontSize: 14 },
  link: { color: C.blue, fontWeight: "600", fontSize: 13 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  btn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20 },
  btnText: { color: "#fff", fontWeight: "600", fontSize: 12 },
  examTile: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginTop: 10 },
  upBox: { backgroundColor: "#f8f1fb", borderRadius: 12, padding: 14 },
  upIco: { fontSize: 20, backgroundColor: "#e3dcfa", borderRadius: 8, padding: 8, overflow: "hidden" },
  upLine: { fontSize: 13, color: C.ink, marginTop: 6 },
  pill: { alignSelf: "flex-start", marginTop: 4, paddingHorizontal: 10, paddingVertical: 1, borderRadius: 12, backgroundColor: "#ffe9b8" },
  pillText: { color: "#a76400", fontSize: 11 },
  schedRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#ece9ff", borderRadius: 12, padding: 14, marginTop: 12 },
  nav: { fontSize: 24, paddingHorizontal: 8, color: C.ink },
  calGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  calCell: { width: `${100 / 7}%`, alignItems: "center", paddingVertical: 2 },
  calHead: { fontWeight: "700", fontSize: 12, color: C.ink },
  calDay: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  calText: { fontSize: 12, color: C.ink },
  calToday: { backgroundColor: C.purple },
  calExam: { borderWidth: 2, borderColor: "#ff9f1c" },
  statusGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statusTile: { width: "48%", flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 10 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  quickItem: { width: "23%", alignItems: "center", paddingVertical: 10, borderRadius: 10, gap: 4 },
  quickText: { fontSize: 10, fontWeight: "500", color: C.ink, textAlign: "center" },
  subBox: { backgroundColor: "#e6f6e9", borderRadius: 12, padding: 14 },
  badge: { paddingHorizontal: 14, paddingVertical: 3, borderRadius: 14 },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  perks: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 },
  perk: { fontSize: 11, color: C.mut },
});