import React, { useMemo, useState } from "react";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

type Nav = { navigate: (screen: string) => void };
type Props = { navigation?: Nav };

const C = { purple: "#7a4a9c", lav: "#a79bea", bg: "#f1eef6", ink: "#1f1b2e", mut: "#6b6880", blue: "#3b5bff" };

// Replace with API data (examService, scheduleService, ...).
const EXAMS = [
  { name: "JEE", sub: "IIT - JEE Preparation", icon: "🎓", bg: "#e3dcfa", btn: "#6a3fd1", screen: "ExamSelection" },
  { name: "NEET", sub: "Medical Entrance Preparation", icon: "🩺", bg: "#d6f3e0", btn: "#18b85a", screen: "ExamSelection" },
  { name: "CET", sub: "State Entrance Preparation", icon: "🏆", bg: "#ffe6cf", btn: "#ff6a00", screen: "ExamSelection" },
];
const STATUS = [
  { label: "Upcoming", value: 2, icon: "📅", bg: "#ffe6cf" },
  { label: "Ongoing", value: 1, icon: "⭐", bg: "#dbe5ff" },
  { label: "Completed", value: 5, icon: "✅", bg: "#d6f3e0" },
  { label: "Cancelled", value: 0, icon: "❌", bg: "#fde0ee" },
];
const QUICK = [
  { label: "Subject Tests", icon: "📘", bg: "#e6e0fb", screen: "ExamSelection" },
  { label: "Mock Tests", icon: "📝", bg: "#dbe9ff", screen: "ExamSelection" },
  { label: "Practice", icon: "❓", bg: "#d8f5e3", screen: "ExamSelection" },
  { label: "History", icon: "🕒", bg: "#fff3c4", screen: "Results" },
  { label: "Results", icon: "📊", bg: "#fde0ee", screen: "Results" },
  { label: "Bookmarks", icon: "🔖", bg: "#efe0ff", screen: "Bookmarks" },
  { label: "Settings", icon: "⚙️", bg: "#e5e7eb", screen: "Settings" },
];
const UPCOMING = { title: "JEE Main Mock Test 01", date: "15 Oct 2026", duration: "180 minutes", questions: "100 questions" };
const SUB = { plan: "Premium Plan", validTill: "15 Nov 2026", active: true, perks: ["Full Mock Tests", "Practice Questions", "Expert Support"] };
const EXAM_DAYS = ["2026-10-15"];

function Calendar() {
  const [cursor, setCursor] = useState(() => new Date());
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const now = new Date();

  const cells = useMemo<(number | null)[]>(() => {
    const first = new Date(y, m, 1).getDay();
    const total = new Date(y, m + 1, 0).getDate();
    return [...Array<null>(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  }, [y, m]);

  const iso = (d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const move = (n: number) => setCursor(new Date(y, m + n, 1));

  return (
    <View style={s.card}>
      <View style={s.rowBetween}>
        <View>
          <Text style={s.h3}>Calendar</Text>
          <Text style={s.muted}>{cursor.toLocaleString("en-US", { month: "long", year: "numeric" })}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 14 }}>
          <Pressable accessibilityLabel="Previous month" onPress={() => move(-1)}><Text style={s.arrow}>‹</Text></Pressable>
          <Pressable accessibilityLabel="Next month" onPress={() => move(1)}><Text style={s.arrow}>›</Text></Pressable>
        </View>
      </View>
      <View style={s.calGrid}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <Text key={`h${i}`} style={s.calHead}>{d}</Text>
        ))}
        {cells.map((d, i) => {
          const today = d === now.getDate() && m === now.getMonth() && y === now.getFullYear();
          const exam = d !== null && EXAM_DAYS.includes(iso(d));
          return (
            <View key={i} style={s.calCell}>
              {d !== null && (
                <View style={[s.calDay, today && { backgroundColor: C.purple }, exam && s.calExam]}>
                  <Text style={[s.calText, today && { color: "#fff" }]}>{d}</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

export default function DashboardScreen({ navigation }: Props) {
  const go = (screen: string) => navigation?.navigate(screen);
  const name = "Vedika Sapkal"; // replace with useAuth().user?.name

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* top bar */}
        <View style={s.top}>
          <View style={s.search}>
            <Text>☰</Text>
            <TextInput placeholder="Hinted search text" placeholderTextColor={C.mut} style={s.searchInput} />
          </View>
          <Pressable accessibilityLabel="Notifications" onPress={() => go("Notifications")}>
            <Text style={s.bell}>🔔</Text>
          </Pressable>
          <Pressable style={s.avatar} accessibilityLabel="Profile" onPress={() => go("Profile")}>
            <Text style={s.avatarText}>{name[0]}</Text>
          </Pressable>
        </View>

        {/* hero */}
        <View style={s.hero}>
          <View style={{ flex: 1 }}>
            <Text style={s.heroTitle}>Hello, {name} 👋</Text>
            <Text style={s.heroSub}>Welcome back! Keep learning, keep growing. Your future is in your hands!</Text>
          </View>
          <Text style={{ fontSize: 48 }}>👨‍💻</Text>
        </View>

        {/* choose exam */}
        <View style={s.card}>
          <Text style={s.h3}>Choose Your Exam</Text>
          <Text style={s.muted}>Select your target exam and start your preparation</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingTop: 12 }}>
            {EXAMS.map((e) => (
              <View key={e.name} style={[s.examTile, { backgroundColor: e.bg }]}>
                <Text style={{ fontSize: 30 }}>{e.icon}</Text>
                <Text style={s.bold}>{e.name}</Text>
                <Text style={[s.muted, { textAlign: "center" }]}>{e.sub}</Text>
                <Pressable style={[s.pillBtn, { backgroundColor: e.btn }]} onPress={() => go(e.screen)}>
                  <Text style={s.pillBtnText}>Start Now →</Text>
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* upcoming */}
        <View style={s.card}>
          <View style={s.rowBetween}>
            <Text style={s.h3}>Upcoming Exam</Text>
            <Pressable onPress={() => go("MySchedule")}><Text style={s.link}>View All →</Text></Pressable>
          </View>
          <View style={s.upBox}>
            <Text style={s.bold}>📄 {UPCOMING.title}</Text>
            <View style={s.tag}><Text style={s.tagText}>Upcoming</Text></View>
            <Text style={s.line}>📅 {UPCOMING.date}</Text>
            <Text style={s.line}>⏱️ {UPCOMING.duration}</Text>
            <Text style={s.line}>📋 {UPCOMING.questions}</Text>
            <Pressable style={[s.pillBtn, { backgroundColor: C.purple, marginTop: 12, alignSelf: "stretch" }]} onPress={() => go("MySchedule")}>
              <Text style={s.pillBtnText}>View Details</Text>
            </Pressable>
          </View>
        </View>

        {/* schedule */}
        <View style={s.card}>
          <Text style={s.h3}>Schedule Your Exam</Text>
          <Text style={s.muted}>Plan your study and book your exam</Text>
          <View style={s.schedRow}>
            <Pressable style={[s.pillBtn, { backgroundColor: C.blue }]} onPress={() => go("Schedule")}>
              <Text style={s.pillBtnText}>Schedule Exam →</Text>
            </Pressable>
            <Text style={{ fontSize: 40 }}>🗓️</Text>
          </View>
        </View>

        <Calendar />

        {/* status */}
        <View style={s.card}>
          <View style={s.rowBetween}>
            <Text style={s.h3}>Exam Status</Text>
            <Pressable onPress={() => go("Results")}><Text style={s.link}>View All →</Text></Pressable>
          </View>
          <View style={s.statusGrid}>
            {STATUS.map((t) => (
              <View key={t.label} style={[s.statusTile, { backgroundColor: t.bg }]}>
                <Text>{t.icon}</Text>
                <Text style={s.statusLabel}>{t.label}</Text>
                <Text style={s.statusVal}>{t.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* quick access */}
        <View style={s.card}>
          <Text style={s.h3}>Quick Access</Text>
          <View style={s.quickGrid}>
            {QUICK.map((q) => (
              <Pressable key={q.label} style={[s.quickItem, { backgroundColor: q.bg }]} onPress={() => go(q.screen)}>
                <Text style={{ fontSize: 24 }}>{q.icon}</Text>
                <Text style={s.quickText}>{q.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* subscription */}
        <View style={s.card}>
          <View style={s.rowBetween}>
            <Text style={s.h3}>Subscription Status</Text>
            <Pressable onPress={() => go("Subscriptions")}><Text style={s.link}>View Plan →</Text></Pressable>
          </View>
          <View style={s.subBox}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Text style={{ fontSize: 26 }}>👑</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.bold}>{SUB.plan}</Text>
                <Text style={s.muted}>Valid Till: {SUB.validTill}</Text>
              </View>
              <View style={[s.badge, { backgroundColor: SUB.active ? "#18b85a" : "#c0392b" }]}>
                <Text style={s.badgeText}>{SUB.active ? "Active" : "Expired"}</Text>
              </View>
            </View>
            <View style={s.perks}>
              {SUB.perks.map((p) => <Text key={p} style={s.muted}>{p}</Text>)}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 14, gap: 14 },
  top: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.purple, borderRadius: 14, padding: 10 },
  search: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#f4f0f8", borderRadius: 20, paddingHorizontal: 12 },
  searchInput: { flex: 1, paddingVertical: 8, color: C.ink },
  bell: { fontSize: 20 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
  avatarText: { color: C.purple, fontWeight: "700", fontSize: 16 },
  hero: { backgroundColor: C.lav, borderRadius: 14, padding: 18, flexDirection: "row", alignItems: "center", gap: 8 },
  heroTitle: { fontSize: 20, fontWeight: "700", color: C.ink },
  heroSub: { fontSize: 12, color: C.ink, marginTop: 4 },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, elevation: 2, shadowColor: "#3c2864", shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  h3: { fontSize: 16, fontWeight: "700", color: C.ink },
  muted: { fontSize: 12, color: C.mut },
  bold: { fontSize: 14, fontWeight: "700", color: C.ink },
  link: { color: C.blue, fontWeight: "600", fontSize: 13 },
  examTile: { width: 150, borderRadius: 12, padding: 12, alignItems: "center", gap: 4 },
  pillBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, alignItems: "center", marginTop: 6 },
  pillBtnText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  upBox: { backgroundColor: "#f8f1fb", borderRadius: 12, padding: 12, gap: 6 },
  tag: { alignSelf: "flex-start", backgroundColor: "#ffe9b8", borderRadius: 12, paddingHorizontal: 10, paddingVertical: 2 },
  tagText: { color: "#a76400", fontSize: 11 },
  line: { fontSize: 13, color: C.ink },
  schedRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#ece9ff", borderRadius: 12, padding: 12, marginTop: 10 },
  arrow: { fontSize: 24, color: C.ink },
  calGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  calHead: { width: "14.285%", textAlign: "center", fontWeight: "700", fontSize: 12, marginBottom: 4, color: C.ink },
  calCell: { width: "14.285%", alignItems: "center", paddingVertical: 2 },
  calDay: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  calExam: { borderWidth: 2, borderColor: "#ff9f1c" },
  calText: { fontSize: 12, color: C.ink },
  statusGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statusTile: { width: "48%", flexDirection: "row", alignItems: "center", gap: 6, padding: 12, borderRadius: 10 },
  statusLabel: { flex: 1, fontSize: 13, fontWeight: "600", color: C.ink },
  statusVal: { fontSize: 18, fontWeight: "700", color: C.ink },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 },
  quickItem: { width: "22%", minWidth: 70, flexGrow: 1, alignItems: "center", paddingVertical: 10, borderRadius: 10, gap: 4 },
  quickText: { fontSize: 11, fontWeight: "500", color: C.ink, textAlign: "center" },
  subBox: { backgroundColor: "#e6f6e9", borderRadius: 12, padding: 12 },
  badge: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 3 },
  badgeText: { color: "#fff", fontWeight: "600", fontSize: 12 },
  perks: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 10 },
});
