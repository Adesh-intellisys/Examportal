import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { ImageSourcePropType } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop, Circle, Line, Rect } from "react-native-svg";

import Reveal from "../../components/common/Reveal";
import Orb from "../../components/common/Orb";
import Icon3D from "../../components/common/Icon3D";
import Float from "../../components/common/Float";
import Shine from "../../components/common/Shine";
import { useLayout } from "../../hooks/useLayout";
import { g, ex, up, cal, sc, qa, pf, st, sq, s, CHART_H, FONT, ms, INK, MUTED } from "../../theme/dashboardStyles";

type Nav = { navigate: (screen: string) => void };
type Props = { navigation?: Nav };
type Grad = [string, string];
type Grad4 = [string, string, string, string];

const NATIVE = Platform.OS !== "web";
const WIDE_AT = 900;

/* =====================================================
   SUBSCRIPTION RULES
   - every student gets FREE_MOCKS free mock test(s)
   - after that, starting another mock / exam shows the "Subscribe" popup
   - replace the values in <DashboardScreen> with real API data
===================================================== */
const FREE_MOCKS = 1;

// screens that need a subscription once the free mock is used
const PAID_SCREENS = ["ExamSelection", "Jee", "Neet", "Cet", "Fmge", "MockTests", "Schedule"];

type SubInfo = { premium: boolean; mocksDone: number };

// the popup opens by itself once per app session (it also opens on every locked button tap)
let autoPopupShown = false;

const BENEFITS = [
  { icon: "♾️", text: "Unlimited full mock tests" },
  { icon: "📊", text: "Detailed performance reports" },
  { icon: "🏆", text: "Rankings and expert study material" },
  { icon: "🎧", text: "Priority support from mentors" },
];

/* ---------- Online images (swap URLs here) ---------- */
const IMG = {
  hero: require("../../../assets/hero-student.png"),
  jee: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=500&q=70",
  neet: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=500&q=70",
  cet: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=500&q=70",
  fmge: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=500&q=70",
};

/* ---------- Sample data (replace with API data) ---------- */
const EXAMS: {
  name: string; sub: string; icon: string; tint: Grad; btn: Grad; line: string; img: string; screen: string;
}[] = [
  { name: "JEE", sub: "IIT-JEE Preparation", icon: "📐", tint: ["#F3EEFF", "#E2D8FF"], btn: ["#8B5CF6", "#5B3CF0"], line: "#8B5CF6", img: IMG.jee, screen: "Jee" },
  { name: "NEET", sub: "Medical Entrance Preparation", icon: "🩺", tint: ["#E8FBF5", "#CBF4E6"], btn: ["#16C79A", "#0A9F7E"], line: "#16C79A", img: IMG.neet, screen: "Neet" },
  { name: "CET", sub: "State Entrance Preparation", icon: "🏆", tint: ["#FFF5E4", "#FFE4BC"], btn: ["#FFB020", "#FF8A00"], line: "#FF9F1C", img: IMG.cet, screen: "Cet" },
  { name: "FMGE", sub: "Foreign Medical Graduate Exam", icon: "🌍", tint: ["#EAF4FF", "#D1E6FF"], btn: ["#2A9BFF", "#0F5BEA"], line: "#2A9BFF", img: IMG.fmge, screen: "Fmge" },
];

/* ---------- Hero slides: Welcome -> CET -> NEET -> JEE -> FMGE (auto-scroll) ---------- */
const HERO_SLIDES: {
  key: string; tag: string; emoji: string; title: string; sub: string; hi: string; cta: string; chip: string;
  screen: string; grad: Grad4; btn: string[]; accent: string; img: string | ImageSourcePropType; fallback: string;
}[] = [
  {
    key: "welcome", tag: "STUDENT DASHBOARD", emoji: "👋", title: "Hello", sub: "Welcome back! Keep learning, keep growing. Your future is in", hi: "your hands!",
    cta: "Start Preparing", chip: "You Got This! 💪", screen: "ExamSelection",
    grad: ["#050F26", "#0A2358", "#0F3A9A", "#1769E8"], btn: ["#18A0FF", "#2F6BFF", "#6A4BFF"], accent: "#FFD24D", img: IMG.hero, fallback: "👨🏻‍🎓",
  },
  {
    key: "cet", tag: "STATE ENTRANCE", emoji: "🏆", title: "CET", sub: "Master your state entrance with smart practice and full-length mocks.", hi: "Your seat awaits!",
    cta: "Start CET", chip: "Aim High! 🚀", screen: "Cet",
    grad: ["#2B1400", "#7A3B00", "#D26A00", "#FFB020"], btn: ["#FFB020", "#FF8A00", "#F26A00"], accent: "#FFF1B8", img: IMG.cet, fallback: "🏆",
  },
  {
    key: "neet", tag: "MEDICAL ENTRANCE", emoji: "🩺", title: "NEET", sub: "Biology, Physics and Chemistry made simple with topic-wise tests.", hi: "Become a doctor!",
    cta: "Start NEET", chip: "Future Doctor! 🩺", screen: "Neet",
    grad: ["#02201A", "#07503F", "#0A8A6A", "#16C79A"], btn: ["#16C79A", "#0FB287", "#0A9F7E"], accent: "#C8FBD3", img: IMG.neet, fallback: "🩺",
  },
  {
    key: "jee", tag: "IIT-JEE PREPARATION", emoji: "📐", title: "JEE", sub: "Crack JEE Main & Advanced with expert-designed mock tests.", hi: "Reach the IITs!",
    cta: "Start JEE", chip: "Crack It! ⚡", screen: "Jee",
    grad: ["#140A33", "#2E1A7A", "#5B3CF0", "#8B5CF6"], btn: ["#9B6CFF", "#7B4CF5", "#5B3CF0"], accent: "#E2D8FF", img: IMG.jee, fallback: "📐",
  },
  {
    key: "fmge", tag: "FOREIGN MEDICAL GRADUATES", emoji: "🌍", title: "FMGE", sub: "Clear the screening exam with focused practice and revision.", hi: "Practise in India!",
    cta: "Start FMGE", chip: "Go Global! 🌍", screen: "Fmge",
    grad: ["#04122E", "#0A3A8A", "#0F5BEA", "#2A9BFF"], btn: ["#2A9BFF", "#1D7CF2", "#0F5BEA"], accent: "#D1E6FF", img: IMG.fmge, fallback: "🌍",
  },
];

/* ---------- Quick Actions: ONLY 3 cards (web + mobile) ---------- */
type ArtItem = { e: string; s: number; l?: number; r?: number; t?: number; b?: number; flip?: boolean };

const QUICK: {
  title: string; desc: string; tint: Grad; btn: Grad; line: string; screen: string; art: ArtItem[];
}[] = [
  {
    title: "Mock Test", desc: "Practice with real exam pattern",
    tint: ["#F3EDFF", "#D8CAFF"], btn: ["#8B5CF6", "#5B3CF0"], line: "#8B5CF6", screen: "MockTests",
    art: [
      { e: "📋", s: 76, l: 4, t: 14 },
      { e: "⏱️", s: 50, r: 0, b: 2 },
      { e: "✅", s: 20, l: 6, b: 18 },
    ],
  },
  {
    title: "Rankings", desc: "Discover your position",
    tint: ["#FFF4E2", "#FFD8A6"], btn: ["#FFB020", "#FF8A00"], line: "#FF9F1C", screen: "Results",
    art: [
      { e: "🏆", s: 82, l: 18, t: 12 },
      { e: "✨", s: 16, l: 24, t: 0 },
      { e: "✨", s: 12, r: 8, t: 10 },
    ],
  },
  {
    title: "Settings", desc: "Customize your preferences",
    tint: ["#EAF3FF", "#C2D9FF"], btn: ["#2A9BFF", "#1D5FEA"], line: "#2A7BFF", screen: "Settings",
    art: [
      { e: "⚙️", s: 84, l: 6, t: 8 },
      { e: "⚙️", s: 36, r: 0, b: 4 },
    ],
  },
];

const STATUS: { label: string; sub: string; value: number; art: string; grad: Grad; arrow: string; screen: string }[] = [
  { label: "Upcoming", sub: "Exams upcoming", value: 2, art: "⏰", grad: ["#E3F0FF", "#AFD2FF"], arrow: "#2A7BFF", screen: "MySchedule" },
  { label: "Ongoing", sub: "Exams in progress", value: 1, art: "📋", grad: ["#E0FAEC", "#A9F0CA"], arrow: "#12A150", screen: "MySchedule" },
  { label: "Completed", sub: "Exams finished", value: 5, art: "🏆", grad: ["#F0E7FF", "#D6C2FF"], arrow: "#7B3FF2", screen: "Results" },
  { label: "Cancelled", sub: "Exams cancelled", value: 0, art: "🚫", grad: ["#FFE6F0", "#FFBCD3"], arrow: "#E8335F", screen: "History" },
  { label: "Total Exams", sub: "Overall exams", value: 8, art: "📊", grad: ["#DDF6FA", "#B2E8F1"], arrow: "#0E8FA0", screen: "History" },
  { label: "Pending Results", sub: "Results awaited", value: 0, art: "🕒", grad: ["#FFEBDD", "#FFC9A3"], arrow: "#F26A00", screen: "Results" },
];

const UPCOMING = { title: "JEE Main Mock Test 01", date: "15 Nov 2026", duration: "180 minutes", questions: "100 questions" };
const SCHEDULED_MOCKS = [
  { day: "12", month: "NOV", title: "NEET Mock Test", time: "9:00 AM", accent: "#2483FF", tile: "#DBE8FF", fg: "#1453EF", chip: "#DCEAFF" },
  { day: "15", month: "NOV", title: "JEE Practice Test", time: "10:00 AM", accent: "#A855F7", tile: "#EDDDFF", fg: "#7421DD", chip: "#F0E2FF" },
  { day: "18", month: "NOV", title: "CET Mock Test", time: "11:00 AM", accent: "#FF9F1C", tile: "#FFE9C7", fg: "#C26A00", chip: "#FFEBCB" },
];
const C_ATT = "#5B3CF0";
const C_RES = "#27A7F0";
const EXAM_DAYS: Record<string, string> = { "2026-11-12": "NEET Mock Test · 9:00 AM", "2026-11-15": "JEE Main Mock Test 01 · 10:00 AM", "2026-11-18": "CET Mock Test · 11:00 AM" };
const SUB = { plan: "Premium Plan", validTill: "15 Nov 2026" };

/* ---------- Subscription perks (used by the MOBILE strip) ---------- */
const PERKS: { label: string; desc: string; icon: string; icoBg: Grad; tint: Grad; line: string; screen: string }[] = [
  { label: "Full Mock Tests", desc: "Unlimited exam-pattern tests", icon: "✔", icoBg: ["#3AA0FF", "#1459FF"], tint: ["#EAF3FF", "#D3E6FF"], line: "#3AA0FF", screen: "MockTests" },
  { label: "Practice Questions", desc: "Topic-wise question bank", icon: "?", icoBg: ["#A66BFF", "#6A3BF0"], tint: ["#F3EBFF", "#E2D3FF"], line: "#A66BFF", screen: "MockTests" },
  { label: "Settings", desc: "Get help from mentors", icon: "⚙️", icoBg: ["#FFB020", "#FF7A00"], tint: ["#FFF4E2", "#FFE2B8"], line: "#FFB020", screen: "Settings" },
  { label: "Performance Analytics", desc: "Smart reports & insights", icon: "📊", icoBg: ["#16C79A", "#0A9F7E"], tint: ["#E6FBF4", "#C3F1E0"], line: "#16C79A", screen: "Results" },
  { label: "Notes & Lectures", desc: "Video classes & study notes", icon: "▶", icoBg: ["#FF5C8A", "#E8335F"], tint: ["#FFEAF1", "#FFCDDD"], line: "#FF5C8A", screen: "MockTests" },
];

/* chips shown in the MOBILE strip (Practice Questions + Notes & Lectures are NOT shown) */
const STRIP_HIDDEN = ["Practice Questions", "Notes & Lectures"];
const STRIP_PERKS = PERKS.filter((p) => !STRIP_HIDDEN.includes(p.label));

/* =====================================================
   SCROLL-IN (mobile): cards appear one by one, bottom -> up, while scrolling
===================================================== */
type Bus = { bottom: number; subs: Set<() => void> };
const ScrollCtx = createContext<Bus | null>(null);

function ScrollIn({ children }: { children: React.ReactNode }) {
  const bus = useContext(ScrollCtx);
  const anim = useRef(new Animated.Value(bus ? 0 : 1)).current;
  const yRef = useRef<number | null>(null);
  const shown = useRef(!bus);

  const check = useCallback(() => {
    if (shown.current || !bus || yRef.current === null) return;
    if (bus.bottom > yRef.current + 40) {
      shown.current = true;
      bus.subs.delete(check);
      Animated.timing(anim, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
    }
  }, [bus, anim]);

  useEffect(() => {
    if (!bus) return;
    bus.subs.add(check);
    return () => { bus.subs.delete(check); };
  }, [bus, check]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [90, 0] });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] });

  return (
    <Animated.View
      onLayout={(e) => { yRef.current = e.nativeEvent.layout.y; check(); }}
      style={{ opacity: anim, transform: [{ translateY }, { scale }] }}
    >
      {children}
    </Animated.View>
  );
}

/* ---------- helpers ---------- */
function useScale() {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(scale, { toValue: v, friction: 7, tension: 160, useNativeDriver: NATIVE }).start();
  const handlers = { onPressIn: () => to(0.96), onPressOut: () => to(1), onHoverIn: () => to(1.03), onHoverOut: () => to(1) } as object;
  return { scale, handlers };
}

/* ---------- Image with emoji fallback ---------- */
function Photo({ uri, style, fallback, resizeMode = "cover" }: { uri: string | ImageSourcePropType; style: object; fallback: string; resizeMode?: "cover" | "contain" }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <View style={[style, { alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.25)" }]}>
        <Text style={{ fontSize: 40 }}>{fallback}</Text>
      </View>
    );
  }
  const source = typeof uri === "string" ? { uri } : uri;
  return <Image source={source} style={style} resizeMode={resizeMode} onError={() => setFailed(true)} />;
}

/* ---------- Shared: gradient pill button ---------- */
function GradBtn({
  title, colors: c, onPress, height = 42, fontSize = 13, arrowCircle = false,
}: { title: string; colors: Grad | string[]; onPress: () => void; height?: number; fontSize?: number; arrowCircle?: boolean }) {
  const { scale, handlers } = useScale();
  return (
    <Animated.View style={[{ transform: [{ scale }] }, g.btnShadow, { borderRadius: height / 2, shadowColor: String(c[c.length - 1]) }]}>
      <Pressable onPress={onPress} {...handlers}>
        <LinearGradient
          colors={c as unknown as [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[g.btn, { height, borderRadius: height / 2 }]}
        >
          <Shine duration={2600} pause={1800} opacity={0.28} barWidth={30} />
          <Text style={[g.btnText, { fontSize }]}>{title}</Text>
          {arrowCircle ? (
            <View style={g.arrowCircle}><Text style={[g.arrowCircleText, { color: String(c[c.length - 1]) }]}>→</Text></View>
          ) : (
            <Text style={[g.btnText, { fontSize }]}>→</Text>
          )}
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

/* ---------- Shared: highlighted card shell (accent bar + border + hover lift) ---------- */
function Card({
  accent, bg = ["#FFFFFF", "#F7F8FF"], wide, style, children,
}: { accent: Grad; bg?: Grad; wide?: boolean; style?: object; children: React.ReactNode }) {
  const lift = useRef(new Animated.Value(0)).current;
  const to = (v: number) => Animated.spring(lift, { toValue: v, friction: 7, tension: 140, useNativeDriver: NATIVE }).start();
  const hover = { onHoverIn: () => to(-4), onHoverOut: () => to(0) } as object;
  return (
    <Animated.View style={[g.shell, wide && g.fill, { shadowColor: accent[1], borderColor: accent[0] + "44", transform: [{ translateY: lift }] }]}>
      <Pressable style={wide ? g.fill : undefined} {...hover}>
        <LinearGradient colors={bg} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[g.card, wide && g.fill, style]}>
          <LinearGradient colors={accent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={g.accentBar} />
          {children}
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

/* ---------- Shared: card header (icon + title + subtitle + action) ---------- */
function CardHead({
  icon, title, subtitle, action, onAction, tone = "#5B3CF0", compact = false,
}: { icon: React.ReactNode; title: string; subtitle?: string; action?: string; onAction?: () => void; tone?: string; compact?: boolean }) {
  const { scale, handlers } = useScale();
  return (
    <View style={g.head}>
      <View style={[g.headIcon, { backgroundColor: tone + "18", borderColor: tone + "33" }]}>{icon}</View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[g.headTitle, compact && g.headTitleCompact]} numberOfLines={1}>{title}</Text>
        {!!subtitle && <Text style={g.headSub} numberOfLines={1}>{subtitle}</Text>}
      </View>
      {!!action && (
        <Animated.View style={{ transform: [{ scale }] }}>
          <Pressable onPress={onAction} {...handlers} style={[g.pill, { backgroundColor: tone }]}>
            <Text style={g.pillText}>{action}</Text>
            <Text style={g.pillText}>→</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

/* ---------- Schedule card: compact exam rows (3 rows fit in the same height the 2 big rows had) ---------- */
const sk = StyleSheet.create({
  mocks: { gap: 6 },
  mock: { gap: 8, padding: 4, borderRadius: 13 },
  date: { width: 34, height: 34, borderRadius: 10 },
  dateDay: { fontSize: 15, lineHeight: 16 },
  dateMonth: { fontSize: 8.5, letterSpacing: 0.4 },
  info: { gap: 1 },
  title: { fontSize: 13 },
  time: { fontSize: 10.5 },
  chip: { paddingHorizontal: 6, paddingVertical: 1 },
  chipText: { fontSize: 8 },
  chevron: { width: 22, height: 22, borderRadius: 11 },
  chevronText: { fontSize: 16, lineHeight: 18 },
});

/* ---------- Popup styles ---------- */
const pm = StyleSheet.create({
  /* popup */
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16, backgroundColor: "rgba(10,14,40,0.66)" },
  sheet: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "92%",
    overflow: "hidden",
    borderRadius: 28,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.6)",
    shadowColor: "#4A3BE8",
    shadowOpacity: 0.45,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 16 },
    elevation: 14,
  },
  top: { alignItems: "center", paddingTop: 26, paddingBottom: 22, paddingHorizontal: 20, overflow: "hidden" },
  close: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 5,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  closeText: { fontSize: 16, fontWeight: "800", color: "#fff", lineHeight: 18 },
  crownRing: {
    width: 84,
    height: 84,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 42,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.55)",
  },
  crown: { fontSize: 46 },
  spark1: { position: "absolute", top: 18, left: "28%", fontSize: 16 },
  spark2: { position: "absolute", top: 40, right: "26%", fontSize: 12 },
  spark3: { position: "absolute", bottom: 26, left: "22%", fontSize: 11 },
  title: { marginTop: 12, fontFamily: FONT, fontSize: 22, fontWeight: "800", color: "#fff", letterSpacing: -0.4, textAlign: "center" },
  msg: { marginTop: 6, fontFamily: FONT, fontSize: 13.5, lineHeight: 20, fontWeight: "500", color: "rgba(255,255,255,0.92)", textAlign: "center" },
  msgHi: { fontWeight: "800", color: "#FFE14D" },
  body: { padding: 16, gap: 14 },
  benefits: { gap: 8 },
  benefit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: "#F5F3FF",
    borderWidth: 1,
    borderColor: "#E4E0FF",
  },
  benefitIcon: { fontSize: 18 },
  benefitText: { flex: 1, fontFamily: FONT, fontSize: 13, fontWeight: "700", color: INK },
  tick: { width: 18, height: 18, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: "#12A150" },
  tickText: { fontSize: 10, fontWeight: "900", color: "#fff", lineHeight: 12 },
  sectionLabel: { fontFamily: FONT, fontSize: 13, fontWeight: "800", color: INK },
  later: { alignItems: "center", paddingVertical: 8 },
  laterText: { fontFamily: FONT, fontSize: 13, fontWeight: "700", color: MUTED },

});

/* =====================================================
   SUBSCRIBE POPUP (shown when a free student tries the 2nd mock test)
===================================================== */
function SubscribeModal({
  visible, mocksDone, onClose, onSubscribe,
}: { visible: boolean; mocksDone: number; onClose: () => void; onSubscribe: () => void }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, friction: 7, tension: 90, useNativeDriver: NATIVE }).start();
  }, [visible, anim]);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={pm.backdrop}>
        {/* tap outside = close */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />

        <Animated.View style={[pm.sheet, { opacity: anim, transform: [{ translateY }, { scale }] }]}>
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <LinearGradient colors={["#8E3BFF", "#4A3BE8", "#2F8BFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={pm.top}>
              <Shine duration={3200} pause={2000} opacity={0.16} barWidth={50} />
              <Pressable onPress={onClose} style={pm.close} accessibilityRole="button" accessibilityLabel="Close popup">
                <Text style={pm.closeText}>✕</Text>
              </Pressable>

              <Text style={pm.spark1}>✨</Text>
              <Text style={pm.spark2}>✨</Text>
              <Text style={pm.spark3}>✨</Text>

              <View style={pm.crownRing}>
                <Float distance={4} duration={2000}>
                  <Text style={pm.crown}>👑</Text>
                </Float>
              </View>

              <Text style={pm.title}>Free mock test completed! 🎉</Text>
              <Text style={pm.msg}>
                You have used your{" "}
                <Text style={pm.msgHi}>{mocksDone} free mock test</Text>.{"\n"}
                Subscribe now to unlock unlimited mock tests and keep your preparation going.
              </Text>
            </LinearGradient>

            <View style={pm.body}>
              <View style={pm.benefits}>
                {BENEFITS.map((b) => (
                  <View key={b.text} style={pm.benefit}>
                    <Text style={pm.benefitIcon}>{b.icon}</Text>
                    <Text style={pm.benefitText} numberOfLines={1}>{b.text}</Text>
                    <View style={pm.tick}><Text style={pm.tickText}>✓</Text></View>
                  </View>
                ))}
              </View>

              <GradBtn title="Subscribe Now" colors={["#8B5CF6", "#5B3CF0", "#4A2BD8"]} onPress={onSubscribe} height={46} fontSize={15} arrowCircle />

              <Pressable onPress={onClose} style={pm.later}>
                <Text style={pm.laterText}>Maybe later</Text>
              </Pressable>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

/* ---------- Hero (auto-scrolling: Welcome -> CET -> NEET -> JEE -> FMGE) ---------- */
const hr = StyleSheet.create({
  wrap: {
    borderRadius: 20,
    shadowColor: "#0A2358",
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  clip: { position: "relative", overflow: "hidden", borderRadius: 20 },
  hero: {
    position: "relative",
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  heroWide: { minHeight: 210, paddingTop: 20, paddingBottom: 40, paddingHorizontal: 32 },
  heroCompact: { minHeight: 190, paddingTop: 14, paddingBottom: 38, paddingHorizontal: 16 },

  bgFull: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },

  text: { flex: 1, minWidth: 0, zIndex: 2 },
  textWide: { maxWidth: "60%" },
  textCompact: { maxWidth: "84%" },
  tag: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 4,
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderRadius: 14,
  },
  tagDot: { width: 6, height: 6, borderRadius: 3 },
  tagText: { fontFamily: FONT, fontSize: 10.5, fontWeight: "700", letterSpacing: 1 },
  title: { fontFamily: FONT, fontSize: 22, fontWeight: "800", color: "#FFFFFF", letterSpacing: -0.5 },
  titleWide: { fontSize: 32, letterSpacing: -0.8 },
  sub: { fontFamily: FONT, fontSize: 14, lineHeight: 21, fontWeight: "500", color: "#E3EDFF" },
  subCompact: { fontSize: 12.5, lineHeight: 18 },
  subHi: { fontWeight: "800", color: "#FFD24D" },
  btnWrap: { width: 190, marginTop: 4 },

  dots: { position: "absolute", bottom: 14, zIndex: 6, flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.35)" },
  dotActive: { width: 22, backgroundColor: "#4FB4FF" },
});

type HeroSlideProps = {
  s: (typeof HERO_SLIDES)[number];
  isWelcome: boolean;
  name: string;
  big: boolean;
  onStart: (screen: string) => void;
  w: number;
};

function HeroSlide({ s, isWelcome, name, big, onStart, w }: HeroSlideProps) {
  const title = isWelcome ? `Hello, ${name}` : s.title;

  const a = big ? ["F2", "D0", "55", "10"] : ["F5", "DD", "99", "55"];
  const overlay = [s.grad[0] + a[0], s.grad[1] + a[1], s.grad[2] + a[2], s.grad[3] + a[3]] as unknown as [string, string, ...string[]];

  return (
    <LinearGradient
      colors={s.grad}
      locations={[0, 0.4, 0.75, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[hr.hero, big ? hr.heroWide : hr.heroCompact, { width: w }]}
    >
      <View pointerEvents="none" style={hr.bgFull}>
        <Photo key={s.key} uri={s.img} style={{ width: "100%", height: "100%" }} fallback={s.fallback} resizeMode="cover" />
      </View>

      <LinearGradient
        pointerEvents="none"
        colors={overlay}
        locations={[0, 0.45, 0.75, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={[hr.text, big ? hr.textWide : hr.textCompact]}>
        <View style={{ gap: big ? 8 : 6 }}>
          <View style={[hr.tag, { borderColor: s.accent + "66" }]}>
            <View style={[hr.tagDot, { backgroundColor: s.accent }]} />
            <Text style={[hr.tagText, { color: s.accent }]}>{s.tag}</Text>
          </View>

          <Text numberOfLines={1} style={[hr.title, big && hr.titleWide]}>{title}</Text>

          <Text numberOfLines={2} style={[hr.sub, !big && hr.subCompact]}>
            {s.sub}{" "}
            <Text style={[hr.subHi, { color: s.accent }]}>{s.hi}</Text>
          </Text>

          <View style={[hr.btnWrap, !big && { width: 160 }]}>
            <GradBtn
              title={s.cta}
              colors={s.btn}
              onPress={() => onStart(s.screen)}
              height={big ? 40 : 36}
              fontSize={big ? 14 : 12}
            />
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

function DashHero({ name, onStart }: { name: string; onStart: (screen: string) => void }) {
  const { width } = useLayout();
  const big = width >= WIDE_AT;
  const total = HERO_SLIDES.length;

  const [slide, setSlide] = useState(0);
  const [trackW, setTrackW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setTimeout(() => setSlide((n) => (n + 1) % total), 4000);
    return () => clearTimeout(t);
  }, [slide, total]);

  useEffect(() => {
    if (!trackW) return;
    Animated.timing(x, {
      toValue: -slide * trackW,
      duration: 700,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [slide, trackW, x]);

  const accent = HERO_SLIDES[slide].accent;

  return (
    <Reveal>
      <View style={hr.wrap}>
        <View style={hr.clip} onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}>
          {trackW > 0 && (
            <Animated.View style={{ flexDirection: "row", width: trackW * total, transform: [{ translateX: x }] }}>
              {HERO_SLIDES.map((h, i) => (
                <HeroSlide key={h.key} s={h} isWelcome={i === 0} name={name} big={big} onStart={onStart} w={trackW} />
              ))}
            </Animated.View>
          )}

          <View style={[hr.dots, { left: big ? 32 : 16 }]}>
            {HERO_SLIDES.map((h, i) => (
              <Pressable key={h.key} onPress={() => setSlide(i)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`Show ${h.title}`}>
                <View style={[hr.dot, slide === i && [hr.dotActive, { backgroundColor: accent }]]} />
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Reveal>
  );
}

/* =====================================================
   1. CHOOSE YOUR EXAM
===================================================== */
function ExamTile({ e, compact, onPress }: { e: (typeof EXAMS)[number]; compact: boolean; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  const lift = useRef(new Animated.Value(0)).current;
  const to = (v: number, l = 0) => {
    Animated.spring(scale, { toValue: v, friction: 7, tension: 150, useNativeDriver: NATIVE }).start();
    Animated.spring(lift, { toValue: l, friction: 7, tension: 150, useNativeDriver: NATIVE }).start();
  };
  const hover = { onHoverIn: () => to(1.02, -5), onHoverOut: () => to(1, 0) } as object;

  return (
    <Pressable style={{ flex: 1 }} onPress={onPress} onPressIn={() => to(0.97)} onPressOut={() => to(1)} {...hover}>
      <Animated.View style={[ex.tile, { borderColor: e.line + "66", shadowColor: e.line, transform: [{ translateY: lift }, { scale }] }]}>
        <View style={[ex.art, compact && ex.artCompact]}>
          <Photo uri={e.img} style={ex.artImg} fallback={e.icon} />
        </View>

        <LinearGradient colors={e.tint} style={ex.body}>
          <View style={[ex.badge, { borderColor: e.line }]}>
            <Text style={ex.badgeIcon}>{e.icon}</Text>
          </View>

          <Text style={[ex.title, compact && { fontSize: 16 }]}>{e.name}</Text>
          <Text style={[ex.sub, compact && ex.subCompact]} numberOfLines={2}>{e.sub}</Text>

          <View style={ex.divider}>
            <View style={[ex.dividerLine, { backgroundColor: e.line + "66" }]} />
            <View style={[ex.diamond, { backgroundColor: e.line }]} />
            <View style={[ex.dividerLine, { backgroundColor: e.line + "66" }]} />
          </View>

          <View style={{ width: "100%", marginTop: "auto" }}>
            <GradBtn title="Start Now" colors={e.btn} onPress={onPress} height={compact ? 32 : 38} fontSize={compact ? 11 : 13} />
          </View>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

function ChooseExamCard({ width, go }: { width: number; go: (screen: string) => void }) {
  const wide = width >= WIDE_AT;
  const wrapped = width < 680;
  return (
    <Reveal delay={80} style={wide ? g.fill : undefined}>
      <Card accent={["#8B5CF6", "#5B3CF0"]} bg={["#FFFFFF", "#F6F4FF"]} wide={wide}>
        <Orb size={120} color="rgba(155,123,255,0.14)" pos={{ top: -50, right: 20 }} />

        <CardHead
          icon={<Text style={{ fontSize: 22 }}>🎯</Text>}
          title="Choose Your Exam"
          subtitle="Select your target exam and start your preparation"
          tone="#6D45F0"
          compact={wrapped}
        />

        <View style={[ex.grid, wide && { gap: 16 }, wrapped && ex.gridWrapped]}>
          {EXAMS.map((e, i) => (
            <Reveal
              key={e.name}
              delay={160 + i * 140}
              variant="left"
              style={{ flexGrow: wrapped ? 0 : 1, flexShrink: 1, flexBasis: wrapped ? "48%" : 0, minWidth: 0, display: "flex" }}
            >
              <ExamTile e={e} compact={width < 440} onPress={() => go(e.screen)} />
            </Reveal>
          ))}
        </View>
      </Card>
    </Reveal>
  );
}

/* =====================================================
   2. UPCOMING EXAM
===================================================== */
function UpcomingCard({ wide, go }: { wide: boolean; go: (screen: string) => void }) {
  const rows = [
    { icon: "📅", value: UPCOMING.date, label: "Exam Date", bg: "#E3EEFF" },
    { icon: "⏱️", value: UPCOMING.duration, label: "Duration", bg: "#ECE6FF" },
    { icon: "❓", value: UPCOMING.questions, label: "Total Questions", bg: "#DDF8F1" },
  ];
  return (
    <Reveal delay={160} style={wide ? g.fill : undefined}>
      <Card accent={["#1685FF", "#3B5BFF"]} bg={["#FFFFFF", "#EEF5FF"]} wide={wide} style={wide ? g.spread : undefined}>
        <Orb size={140} color="rgba(120,170,255,0.16)" pos={{ bottom: 40, right: -50 }} duration={3200} />

        <CardHead
          icon={<Text style={{ fontSize: 20 }}>🗓️</Text>}
          title="Upcoming Exam"
          subtitle="Your next scheduled test"
          action="View All"
          onAction={() => go("MySchedule")}
          tone="#2F6BFF"
          compact
        />

        <Pressable onPress={() => go("MySchedule")} style={({ pressed }) => pressed && { transform: [{ scale: 0.98 }] }}>
          <LinearGradient colors={["#FFF3D9", "#FFE4B3"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={up.banner}>
            <Shine duration={2800} pause={1800} opacity={0.35} barWidth={36} />
            <Float distance={3} duration={1600}>
              <Text style={up.megaphone}>📢</Text>
            </Float>
            <View style={up.bannerDivider} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={up.bannerTitle} numberOfLines={2}>{UPCOMING.title}</Text>
              <View style={up.chip}>
                <Text style={up.chipText}>🕒 UPCOMING</Text>
              </View>
            </View>
          </LinearGradient>
        </Pressable>

        <View style={up.bodyRow}>
          <View style={up.details}>
            {rows.map((r) => (
              <View key={r.label} style={up.detailRow}>
                <View style={[up.detailIcon, { backgroundColor: r.bg }]}>
                  <Icon3D icon={r.icon} size={14} tileSize={28} radius={9} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={up.detailLabel} numberOfLines={1}>{r.label}</Text>
                  <Text style={up.detailValue} numberOfLines={1}>{r.value}</Text>
                </View>
              </View>
            ))}
          </View>
          <Float distance={4} duration={2400} style={up.artWrap}>
            <Image source={require("../../../assets/upcoming-exam.png")} style={up.art} resizeMode="contain" accessibilityLabel="Upcoming exam" />
          </Float>
        </View>

        <GradBtn title="View Details" colors={["#1685FF", "#3B5BFF", "#7B3FF2"]} onPress={() => go("MySchedule")} height={42} fontSize={14} arrowCircle />
      </Card>
    </Reveal>
  );
}

/* =====================================================
   3. CALENDAR
===================================================== */
function CalendarCard({ wide }: { wide: boolean }) {
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState("2026-11-15");
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const now = new Date();
  const monthAnim = useRef(new Animated.Value(1)).current;

  const cells = useMemo<(number | null)[]>(() => {
    const first = new Date(y, m, 1).getDay();
    const total = new Date(y, m + 1, 0).getDate();
    const list: (number | null)[] = [...Array<null>(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [y, m]);

  const iso = (d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const move = (n: number) => {
    monthAnim.setValue(0);
    setCursor(new Date(y, m + n, 1));
    Animated.timing(monthAnim, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  };

  const cellH = 28;

  return (
    <Reveal delay={150} style={wide ? g.fill : undefined}>
      <Card accent={["#7B5CFF", "#3B7BFF"]} bg={["#FFFFFF", "#F3F1FF"]} wide={wide} style={wide ? g.spread : undefined}>
        <Orb size={100} color="rgba(105,87,255,0.12)" pos={{ top: -40, right: 10 }} />

        <View style={cal.head}>
          <Float distance={3} duration={2200}>
            <Image source={require("../../../assets/calendar.png")} style={cal.headImg} resizeMode="contain" />
          </Float>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={g.headTitle}>Calendar</Text>
            <Text style={g.headSub}>Plan your schedule</Text>
          </View>
        </View>

        <LinearGradient colors={["#7B5CFF", "#3B7BFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={cal.monthBar}>
          <Text style={{ fontSize: 15 }}>📅</Text>
          <View style={cal.monthSep} />
          <Animated.Text
            style={[cal.monthText, { opacity: monthAnim, transform: [{ translateY: monthAnim.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] }]}
            numberOfLines={1}
          >
            {cursor.toLocaleString("en-US", { month: "long", year: "numeric" })}
          </Animated.Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => move(-1)} style={({ pressed }) => [cal.navBtn, pressed && { transform: [{ scale: 0.88 }] }]}>
            <Text style={cal.navText}>‹</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => move(1)} style={({ pressed }) => [cal.navBtn, pressed && { transform: [{ scale: 0.88 }] }]}>
            <Text style={cal.navText}>›</Text>
          </Pressable>
        </LinearGradient>

        <Animated.View style={[cal.gridBox, { opacity: monthAnim }]}>
          <View style={cal.row}>
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <View key={d} style={cal.cellWrap}>
                <View style={cal.headChip}><Text style={cal.headChipText} numberOfLines={1}>{d}</Text></View>
              </View>
            ))}
          </View>
          <View style={cal.row}>
            {cells.map((d, i) => {
              if (d === null) {
                return <View key={i} style={cal.cellWrap}><View style={[cal.cell, cal.cellEmpty, { height: cellH }]} /></View>;
              }
              const key = iso(d);
              const isToday = d === now.getDate() && m === now.getMonth() && y === now.getFullYear();
              const isSel = selected === key;
              const hasEvent = !!EXAM_DAYS[key];
              const bg = isToday ? ["#7B5CFF", "#5B3CF0"] : isSel ? ["#FFD76A", "#FFB020"] : null;
              const inner = (
                <>
                  <Text style={[cal.cellText, (isToday || isSel) && { fontWeight: "800" }, isToday && { color: "#fff" }]}>{d}</Text>
                  {(isToday || isSel || hasEvent) && (
                    <View style={[cal.dot, { backgroundColor: isToday ? "#fff" : "#C87800" }]} />
                  )}
                </>
              );
              return (
                <View key={i} style={cal.cellWrap}>
                  <Pressable onPress={() => setSelected(key)} style={({ pressed }) => [{ width: "100%" }, pressed && { transform: [{ scale: 0.92 }] }]}>
                    {bg ? (
                      <LinearGradient colors={bg as Grad} style={[cal.cell, cal.cellActive, { height: cellH }]}>{inner}</LinearGradient>
                    ) : (
                      <View style={[cal.cell, hasEvent && cal.cellEvent, { height: cellH }]}>{inner}</View>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>
        </Animated.View>

        <View style={cal.legend}>
          <View style={cal.legendItem}><View style={[cal.legendDot, { backgroundColor: "#6957FF" }]} /><Text style={cal.legendText}>Today</Text></View>
          <View style={cal.legendItem}><View style={[cal.legendDot, { backgroundColor: "#FFB020" }]} /><Text style={cal.legendText}>Selected</Text></View>
          <View style={cal.legendItem}><View style={[cal.legendDot, { backgroundColor: "#FFF3D9", borderWidth: 1, borderColor: "#C87800" }]} /><Text style={cal.legendText}>Exam</Text></View>
        </View>
      </Card>
    </Reveal>
  );
}

/* =====================================================
   4. SCHEDULE YOUR EXAM
===================================================== */
function ScheduleCard({ wide, onOpen, onSchedule }: { wide: boolean; onOpen: () => void; onSchedule: () => void }) {
  return (
    <Reveal delay={220} style={wide ? g.fill : undefined}>
      <Card accent={["#0875FF", "#6950FF"]} bg={["#FFFFFF", "#F6F6FF"]} wide={wide} style={wide ? g.spread : undefined}>
        <Orb size={110} color="rgba(124,118,255,0.12)" pos={{ top: -50, right: 30 }} />
        <Orb size={140} color="rgba(114,140,255,0.10)" pos={{ bottom: -80, left: -40 }} duration={3200} />

        <View style={sc.heading}>
          <View style={sc.logoTile}>
            <Icon3D icon="📅" size={20} tileSize={38} radius={14} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[sc.title, sc.titleCompact]} numberOfLines={1}>
              Schedule <Text style={sc.titlePurple}>Your </Text>
              <Text style={sc.titleBlue}>Exam</Text>
            </Text>
            <Text style={[sc.subtitle, sc.subtitleCompact]} numberOfLines={2}>
              Plan your study and book your exam with ease
            </Text>
          </View>
        </View>

        <View style={[sc.mocks, sk.mocks]}>
          {SCHEDULED_MOCKS.map((m) => (
            <Pressable
              key={m.title}
              onPress={onOpen}
              style={({ pressed }) => [sc.mock, sk.mock, { borderLeftColor: m.accent }, pressed && sc.pressed]}
            >
              <View style={[sc.date, sk.date, { backgroundColor: m.tile }]}>
                <Text style={[sc.dateDay, sk.dateDay]}>{m.day}</Text>
                <Text style={[sc.dateMonth, sk.dateMonth, { color: m.fg }]}>{m.month}</Text>
              </View>
              <View style={[sc.mockInfo, sk.info]}>
                <Text style={[sc.mockTitle, sk.title]} numberOfLines={1}>{m.title}</Text>
                <View style={sc.mockMeta}>
                  <Text style={[sc.mockTime, sk.time]}>🕒 {m.time}</Text>
                  <View style={[sc.chip, sk.chip, { backgroundColor: m.chip }]}>
                    <Text style={[sc.chipText, sk.chipText, { color: m.fg }]}>UPCOMING</Text>
                  </View>
                </View>
              </View>
              <View style={[sc.chevron, sk.chevron, { backgroundColor: m.chip }]}>
                <Text style={[sc.chevronText, sk.chevronText, { color: m.fg }]}>›</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* icons LEFT  |  Schedule Exam button RIGHT (same row) */}
        <View style={[sc.bottom, { alignItems: "flex-end" }]}>
          <Float distance={4} duration={2400} style={sc.art}>
            <Text style={sc.artBooks}>📚</Text>
            <Text style={sc.artCal}>🗓️</Text>
            <Text style={sc.artCap}>🎓</Text>
            <Text style={sc.artClock}>⏰</Text>
            <Text style={sc.artStar}>✨</Text>
          </Float>

          <Pressable onPress={onSchedule} style={({ pressed }) => [sc.btnWrap, pressed && sc.pressed]}>
            <LinearGradient
              colors={["#078BFF", "#1459FF", "#7B12EE"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[sc.btn, { height: 42, minHeight: 42 }]}
            >
              <Shine duration={2600} pause={1600} opacity={0.3} barWidth={36} />
              <Text style={sc.btnIcon}>🗓️</Text>
              <Text style={[sc.btnText, { fontSize: 14 }]} numberOfLines={1}>Schedule Exam</Text>
              <Text style={sc.btnArrow}>→</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </Card>
    </Reveal>
  );
}

/* =====================================================
   5. QUICK ACTIONS
===================================================== */
function QuickTile({ q, compact, onPress }: { q: (typeof QUICK)[number]; compact: boolean; onPress: () => void }) {
  const { scale, handlers } = useScale();
  const k = compact ? 0.52 : 0.62;
  const px = (v?: number) => (v === undefined ? undefined : v * k);
  return (
    <Animated.View style={{ flexGrow: 1, minWidth: 0, transform: [{ scale }] }}>
      <Pressable onPress={onPress} {...handlers} style={{ flexGrow: 1 }}>
        <LinearGradient
          colors={q.tint}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[qa.tile, { borderColor: q.line + "66", shadowColor: q.line }]}
        >
          <View pointerEvents="none" style={[qa.blob, { backgroundColor: q.line + "22" }]} />

          <View style={[qa.stage, { width: 120 * k, height: 112 * k }]}>
            {q.art.map((a, i) => (
              <Text
                key={i}
                style={{
                  position: "absolute",
                  fontSize: a.s * k,
                  lineHeight: a.s * k * 1.2,
                  left: px(a.l),
                  right: px(a.r),
                  top: px(a.t),
                  bottom: px(a.b),
                  transform: a.flip ? [{ scaleX: -1 }] : undefined,
                }}
              >
                {a.e}
              </Text>
            ))}
          </View>

          <View style={qa.textBox}>
            <Text style={[qa.label, compact && qa.labelCompact]} numberOfLines={1}>{q.title}</Text>
            <Text style={[qa.desc, compact && qa.descCompact]} numberOfLines={2}>{q.desc}</Text>
          </View>

          <LinearGradient
            colors={q.btn}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[qa.arrow, compact && qa.arrowCompact, { shadowColor: q.btn[1] }]}
          >
            <Text style={[qa.arrowText, compact && { fontSize: 16, lineHeight: 18 }]}>→</Text>
          </LinearGradient>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function QuickAccessCard({ width, wide, go }: { width: number; wide: boolean; go: (screen: string) => void }) {
  const compact = width < 480;
  const { scale, handlers } = useScale();
  return (
    <Reveal delay={340} style={wide ? g.fill : undefined}>
      <Card accent={["#8B5CF6", "#5B3CF0"]} bg={["#FFFFFF", "#FBFBFF"]} wide={wide}>
        <View style={qa.head}>
          <LinearGradient colors={["#9B6CFF", "#5B3CF0"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={qa.headIcon}>
            <Text style={qa.headIconText}>⚡</Text>
          </LinearGradient>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={qa.headTitle} numberOfLines={1}>Quick Actions</Text>
            <Text style={qa.headSub} numberOfLines={1}>Get things done quickly</Text>
          </View>
          <Animated.View style={{ transform: [{ scale }] }}>
            <Pressable onPress={() => go("MockTests")} {...handlers} style={qa.viewAll}>
              <Text style={qa.viewAllText}>View All</Text>
              <Text style={qa.viewAllText}>→</Text>
            </Pressable>
          </Animated.View>
        </View>

        <View style={[qa.rows, wide && { flex: 1 }]}>
          {QUICK.map((q) => (
            <QuickTile key={q.title} q={q} compact={compact} onPress={() => go(q.screen)} />
          ))}
        </View>
      </Card>
    </Reveal>
  );
}

/* =====================================================
   6. PERFORMANCE OVERVIEW
===================================================== */
const PERF_TOP = 44;

type RangeKey = "Year" | "Month" | "Week" | "Today";
type PerfRange = { labels: string[]; attempts: number[]; results: number[]; max: number; ticks: number[] };

const PERF_TABS: RangeKey[] = ["Year", "Month", "Week", "Today"];

const PERF_DATA: Record<RangeKey, PerfRange> = {
  Year: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
    attempts: [540, 800, 1040, 1180, 1300, 1340, 1360, 1370, 1480, 1620, 1880],
    results: [300, 540, 780, 900, 1040, 960, 920, 900, 1060, 1270, 1520],
    max: 2000,
    ticks: [0, 500, 1000, 1500, 2000],
  },
  Month: {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    attempts: [380, 460, 430, 560],
    results: [240, 330, 300, 420],
    max: 600,
    ticks: [0, 200, 400, 600],
  },
  Week: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    attempts: [60, 85, 70, 110, 95, 130, 90],
    results: [40, 55, 50, 80, 70, 95, 60],
    max: 150,
    ticks: [0, 50, 100, 150],
  },
  Today: {
    labels: ["9 AM", "11 AM", "1 PM", "3 PM", "5 PM", "7 PM"],
    attempts: [10, 24, 18, 32, 28, 40],
    results: [6, 15, 12, 22, 19, 28],
    max: 50,
    ticks: [0, 25, 50],
  },
};

function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const fmtK = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1).replace(".0", "")}k` : `${v}`);

function BarsIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Rect x={3} y={13} width={4.5} height={8} rx={1.4} fill="#7B5CF0" />
      <Rect x={9.75} y={8} width={4.5} height={13} rx={1.4} fill="#7B5CF0" />
      <Rect x={16.5} y={3} width={4.5} height={18} rx={1.4} fill="#7B5CF0" />
    </Svg>
  );
}

function PerformanceCard({ wide }: { width: number; wide: boolean; go: (screen: string) => void }) {
  const [range, setRange] = useState<RangeKey>("Year");
  const D = PERF_DATA[range];
  const n = D.labels.length;
  const last = n - 1;

  const [hovered, setHovered] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [pw, setPw] = useState(0);
  const active = Math.min(hovered ?? picked ?? last, last);

  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [range, fade]);

  const changeRange = (r: RangeKey) => {
    if (r === range) return;
    setHovered(null);
    setPicked(null);
    setRange(r);
  };

  const H = CHART_H;
  const PAD_X = 18;
  const SVG_H = PERF_TOP + H;
  const xOf = (i: number) => PAD_X + (i * (pw - PAD_X * 2)) / (n - 1);
  const yOf = (v: number) => PERF_TOP + H * (1 - v / D.max);
  const ptsA = D.attempts.map((v, i) => ({ x: xOf(i), y: yOf(v) }));
  const ptsR = D.results.map((v, i) => ({ x: xOf(i), y: yOf(v) }));
  const lineA = smoothPath(ptsA);
  const lineR = smoothPath(ptsR);
  const baseY = yOf(0);
  const area = pw > 0 ? `${lineR} L ${ptsR[n - 1].x} ${baseY} L ${ptsR[0].x} ${baseY} Z` : "";

  const tipW = 116;
  const tipLeft = pw > 0 ? Math.min(Math.max(xOf(active) - tipW / 2, 0), pw - tipW) : 0;
  const tipTop = Math.max(0, ptsA[active] ? ptsA[active].y - 54 : 0);

  const skipLabels = n > 8 && pw > 0 && pw < 420;

  return (
    <Reveal delay={380} style={wide ? g.fill : undefined}>
      <Card accent={["#D9DBFF", "#D9DBFF"]} bg={["#FFFFFF", "#FBFBFF"]} wide={wide} style={wide ? g.spread : undefined}>
        <View style={pf.head}>
          <View style={pf.headIcon}><BarsIcon /></View>
          <Text style={pf.title} numberOfLines={1}>Performance Overview</Text>
          <View style={{ flex: 1 }} />
          <View style={pf.legend}>
            <View style={pf.legendItem}><View style={[pf.legendDot, { backgroundColor: C_ATT }]} /><Text style={pf.legendText}>Attempts</Text></View>
            <View style={pf.legendItem}><View style={[pf.legendDot, { backgroundColor: C_RES }]} /><Text style={pf.legendText}>Results</Text></View>
          </View>
        </View>

        <View style={pf.tabs}>
          {PERF_TABS.map((t) => {
            const on = t === range;
            return (
              <Pressable
                key={t}
                onPress={() => changeRange(t)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`Show ${t} performance`}
                style={[pf.tab, on && pf.tabOn]}
              >
                <Text style={[pf.tabText, on && pf.tabTextOn]}>{t}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={pf.chartRow}>
          <View style={{ width: 34, height: SVG_H }}>
            {D.ticks.map((v) => (
              <Text key={v} style={[pf.yLabel, { top: yOf(v) - 7 }]}>{fmtK(v)}</Text>
            ))}
          </View>

          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ height: SVG_H }} onLayout={(e) => setPw(e.nativeEvent.layout.width)}>
              {pw > 0 && (
                <Animated.View style={{ opacity: fade, width: pw, height: SVG_H }}>
                  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                    <Svg width={pw} height={SVG_H}>
                      <Defs>
                        <SvgGradient id="perfArea" x1="0" y1="0" x2="0" y2="1">
                          <Stop offset="0" stopColor="#5AA9FF" stopOpacity="0.28" />
                          <Stop offset="1" stopColor="#5AA9FF" stopOpacity="0.03" />
                        </SvgGradient>
                      </Defs>

                      {D.ticks.map((v) => (
                        <Line key={v} x1={0} x2={pw} y1={yOf(v)} y2={yOf(v)} stroke="rgba(110,120,190,0.16)" strokeWidth={1} />
                      ))}
                      {ptsA.map((p, i) => (
                        <Line key={`v${i}`} x1={p.x} x2={p.x} y1={yOf(D.max)} y2={baseY} stroke="rgba(110,120,190,0.12)" strokeWidth={1} />
                      ))}
                      <Line x1={0.5} x2={0.5} y1={yOf(D.max)} y2={baseY} stroke="rgba(91,60,240,0.45)" strokeWidth={1.5} />
                      <Line x1={0} x2={pw} y1={baseY} y2={baseY} stroke="rgba(91,60,240,0.45)" strokeWidth={1.5} />

                      <Line x1={xOf(active)} x2={xOf(active)} y1={yOf(D.max)} y2={baseY} stroke="rgba(91,60,240,0.30)" strokeWidth={1.5} strokeDasharray="4 4" />

                      <Path d={area} fill="url(#perfArea)" />
                      <Path d={lineR} stroke={C_RES} strokeWidth={2.6} fill="none" strokeLinecap="round" />
                      <Path d={lineA} stroke={C_ATT} strokeWidth={2.6} fill="none" strokeLinecap="round" />

                      {ptsR.map((p, i) => (
                        <Circle key={`r${i}`} cx={p.x} cy={p.y} r={i === active ? 6 : 4} fill={C_RES} stroke="#FFFFFF" strokeWidth={2} />
                      ))}
                      {ptsA.map((p, i) => (
                        <Circle key={`a${i}`} cx={p.x} cy={p.y} r={i === active ? 6 : 4} fill={C_ATT} stroke="#FFFFFF" strokeWidth={2} />
                      ))}
                    </Svg>
                  </View>

                  <View pointerEvents="none" style={[pf.tip, { left: tipLeft, top: tipTop, width: tipW }]}>
                    <Text style={pf.tipMonth}>{D.labels[active]}</Text>
                    <Text style={pf.tipText}><Text style={{ color: "#B9A8FF" }}>●</Text> Attempts {fmtK(D.attempts[active])}</Text>
                    <Text style={pf.tipText}><Text style={{ color: "#7CCBFF" }}>●</Text> Results {fmtK(D.results[active])}</Text>
                  </View>

                  <View style={StyleSheet.absoluteFill}>
                    <View style={{ flex: 1, flexDirection: "row" }}>
                      {D.labels.map((m, i) => {
                        const hover = { onHoverIn: () => setHovered(i), onHoverOut: () => setHovered(null) } as object;
                        return (
                          <Pressable
                            key={`${range}-${m}`}
                            style={{ flex: 1 }}
                            onPress={() => setPicked((cur) => (cur === i ? null : i))}
                            {...hover}
                          />
                        );
                      })}
                    </View>
                  </View>
                </Animated.View>
              )}
            </View>

            <View style={{ height: 22, marginTop: 4 }}>
              {pw > 0 && D.labels.map((m, i) => {
                if (skipLabels && i % 2 === 1 && i !== active) return null;
                return (
                  <Text
                    key={`${range}-${m}`}
                    numberOfLines={1}
                    style={[pf.xLabel, { left: xOf(i) - 25 }, i === active && pf.xLabelActive]}
                  >
                    {m}
                  </Text>
                );
              })}
            </View>
          </View>
        </View>
      </Card>
    </Reveal>
  );
}

/* =====================================================
   7. EXAM STATUS
===================================================== */
function StatusTile({ t, compact, onPress }: { t: (typeof STATUS)[number]; compact: boolean; onPress: () => void }) {
  const { scale, handlers } = useScale();
  return (
    <Animated.View style={{ flex: 1, minWidth: 0, transform: [{ scale }] }}>
      <Pressable onPress={onPress} {...handlers} style={{ flex: 1 }}>
        <LinearGradient colors={t.grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.tile}>
          <Shine duration={2800} pause={2200} opacity={0.2} barWidth={30} />

          <View style={[st.artWrap, compact && st.artWrapCompact]}>
            <Text style={[st.art, compact && st.artCompact]}>{t.art}</Text>
          </View>

          <View style={{ flex: 1, minWidth: 0, paddingRight: 18 }}>
            <Text style={[st.label, compact && { fontSize: 11.5 }]} numberOfLines={1}>{t.label}</Text>
            <Text style={[st.value, compact && { fontSize: 21, lineHeight: 25 }]}>{t.value}</Text>
            <Text style={st.sub} numberOfLines={2}>{t.sub}</Text>
          </View>

          <View style={[st.arrow, { backgroundColor: t.arrow }]}>
            <Text style={st.arrowText}>→</Text>
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function ExamStatusCard({ width, wide, go }: { width: number; wide: boolean; go: (screen: string) => void }) {
  const rows = [STATUS.slice(0, 2), STATUS.slice(2, 4), STATUS.slice(4, 6)];
  return (
    <Reveal delay={280} style={wide ? g.fill : undefined}>
      <Card accent={["#2A9BFF", "#16C79A"]} bg={["#FFFFFF", "#F0F6FF"]} wide={wide}>
        <Orb size={100} color="rgba(120,170,255,0.16)" pos={{ top: -40, right: 60 }} />
        <CardHead
          icon={<Image source={require("../../../assets/exam-status.png")} style={{ width: 30, height: 30 }} resizeMode="contain" />}
          title="Exam Status"
          subtitle="Track your exam progress"
          action="View All"
          onAction={() => go("Results")}
          tone="#1D8AE8"
          compact
        />
        <View style={[st.grid, wide && { flex: 1 }]}>
          {rows.map((row, ri) => (
            <View key={ri} style={[st.row, wide && { flex: 1 }]}>
              {row.map((t) => (
                <StatusTile key={t.label} t={t} compact={width < 440} onPress={() => go(t.screen)} />
              ))}
            </View>
          ))}
        </View>
      </Card>
    </Reveal>
  );
}

/* =====================================================
   8. SUBSCRIPTION STATUS (laptop / web): banner + 3 small cards
===================================================== */
const SUB_FEATS: { icon: string; a: string; b: string }[] = [
  { icon: "♾️", a: "Unlimited", b: "Mock Tests" },
  { icon: "📊", a: "Detailed", b: "Performance" },
  { icon: "🏆", a: "Expert", b: "Study Material" },
  { icon: "🎧", a: "Priority", b: "Support" },
];

const SUB_PERKS: {
  title: string; desc: string; tint: Grad; line: string; chevBg: string; chevFg: string; screen: string; art: ArtItem[];
  cta: string; ctaColor: string; solid?: boolean; ribbon?: boolean;
}[] = [
  {
    title: "Free Mock Test", desc: "Your first mock test is completed!",
    tint: ["#F0F6FF", "#D2E4FF"], line: "#3AA0FF", chevBg: "#CBE0FF", chevFg: "#2563EB", screen: "Results",
    art: [
      { e: "📋", s: 46, l: 2, t: 4 },
      { e: "⏱️", s: 26, r: 0, b: 2 },
    ],
    cta: "View Results", ctaColor: "#1D4ED8",
  },
  {
    title: "Premium Plan", desc: "Unlock all features & prepare better",
    tint: ["#F6EEFF", "#DCCDFF"], line: "#8B5CF6", chevBg: "#D4C2FF", chevFg: "#5B3CF0", screen: "Subscriptions",
    art: [
      { e: "👑", s: 46, l: 2, t: 4 },
      { e: "✨", s: 18, r: 4, b: 4 },
    ],
    cta: "👑 Subscribe Now", ctaColor: "#5B3CF0", solid: true, ribbon: true,
  },
  {
    title: "Settings", desc: "Manage your account & preferences",
    tint: ["#FFF9E8", "#FFE8B5"], line: "#FFB020", chevBg: "#FFE19A", chevFg: "#D97E00", screen: "Settings",
    art: [
      { e: "⚙️", s: 46, l: 4, t: 2 },
    ],
    cta: "Go to Settings", ctaColor: "#D97E00",
  },
];

function ArtStage({ items, k }: { items: ArtItem[]; k: number }) {
  const px = (v?: number) => (v === undefined ? undefined : v * k);
  return (
    <View style={{ width: 64 * k, height: 60 * k }}>
      {items.map((a, i) => (
        <Text
          key={i}
          style={{
            position: "absolute",
            fontSize: a.s * k,
            lineHeight: a.s * k * 1.2,
            left: px(a.l),
            right: px(a.r),
            top: px(a.t),
            bottom: px(a.b),
          }}
        >
          {a.e}
        </Text>
      ))}
    </View>
  );
}

function SubPerkCard({ p, desc, onPress }: { p: (typeof SUB_PERKS)[number]; desc: string; onPress: () => void }) {
  const { scale, handlers } = useScale();
  return (
    <Animated.View style={{ flex: 1, minWidth: 0, transform: [{ scale }] }}>
      <Pressable onPress={onPress} {...handlers} style={{ flex: 1 }}>
        <LinearGradient
          colors={p.tint}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[sq.tile, p.ribbon && sq.tileMid, { borderColor: p.line + "88", shadowColor: p.line }]}
        >
          <View pointerEvents="none" style={[sq.blob, { backgroundColor: p.line + "1F" }]} />

          {p.ribbon && (
            <LinearGradient colors={["#8B5CF6", "#5B3CF0"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={sq.ribbon}>
              <Text style={{ fontSize: 9 }}>⭐</Text>
              <Text style={sq.ribbonText}>Recommended</Text>
            </LinearGradient>
          )}

          <ArtStage items={p.art} k={0.75} />

          <View style={sq.text}>
            <Text style={sq.title} numberOfLines={1}>{p.title}</Text>
            <Text style={sq.desc} numberOfLines={2}>{desc}</Text>
          </View>

          {p.solid ? (
            <Pressable onPress={onPress} style={{ marginTop: "auto" }}>
              <LinearGradient colors={["#8B5CF6", "#5B3CF0", "#4A2BD8"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={sq.btnSolid}>
                <Text style={sq.btnSolidText} numberOfLines={1}>{p.cta}</Text>
                <Text style={sq.btnSolidText}>→</Text>
              </LinearGradient>
            </Pressable>
          ) : (
            <Pressable onPress={onPress} style={[sq.btn, { borderColor: p.ctaColor }]}>
              <Text style={[sq.btnText, { color: p.ctaColor }]} numberOfLines={1}>{p.cta}</Text>
              <Text style={[sq.btnText, { color: p.ctaColor }]}>→</Text>
            </Pressable>
          )}

          <View style={[sq.chev, { backgroundColor: p.chevBg }]}>
            <Text style={[sq.chevText, { color: p.chevFg }]}>›</Text>
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function SubscriptionCard({ width, wide, go }: { width: number; wide: boolean; go: (screen: string) => void }) {
  const compact = width < 440;

  return (
    <Reveal delay={360} style={wide ? g.fill : undefined}>
      <Card accent={["#8E3BFF", "#2F8BFF"]} bg={["#FFFFFF", "#EFEAFF"]} wide={wide} style={wide ? g.spread : undefined}>
        <Orb size={110} color="rgba(155,123,255,0.16)" pos={{ top: -40, left: -30 }} />
        <CardHead
          icon={<Text style={{ fontSize: 20 }}>👑</Text>}
          title="Subscription Status"
          subtitle="Your current plan and benefits"
          action="View Plan"
          onAction={() => go("Subscriptions")}
          tone="#7B3FF2"
          compact
        />

        {/* ---------- banner ---------- */}
        <LinearGradient colors={["#8E3BFF", "#4A3BE8", "#2F8BFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={sq.banner}>
          <Shine duration={3000} pause={2200} opacity={0.18} barWidth={44} />

          <View style={sq.crownWrap}>
            <View style={sq.platform} />
            <Float distance={4} duration={2200}>
              <Text style={sq.crown}>👑</Text>
            </Float>
            <Text style={sq.spark1}>✨</Text>
            <Text style={sq.spark2}>✨</Text>
            <Text style={sq.spark3}>✨</Text>
          </View>

          <View style={sq.sep} />

          <View style={sq.main}>
            <View style={sq.tagPill}>
              <Text style={{ fontSize: 10 }}>⭐</Text>
              <Text style={sq.tagText}>{SUB.plan}</Text>
            </View>
            <Text style={[sq.planTitle, compact && { fontSize: 20, lineHeight: 24 }]} numberOfLines={1}>{SUB.plan}</Text>
            <View style={sq.validRow}>
              <Text style={{ fontSize: 12 }}>📅</Text>
              <Text style={sq.valid} numberOfLines={1}>
                Valid till: <Text style={sq.validDate}>{SUB.validTill}</Text>
              </Text>
            </View>

            <View style={sq.feats}>
              {SUB_FEATS.map((f, i) => (
                <View key={f.b} style={[sq.feat, i > 0 && sq.featDivider]}>
                  <Text style={sq.featIcon}>{f.icon}</Text>
                  <Text style={sq.featText}>{f.a}{"\n"}{f.b}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={sq.activeWrap}>
            <LinearGradient colors={["#C8FBD3", "#7BEA9A"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={sq.active}>
              <View style={sq.activeDot}><Text style={sq.activeTick}>✓</Text></View>
              <Text style={sq.activeText}>Active</Text>
            </LinearGradient>
          </View>
        </LinearGradient>

        {/* Free Mock Test | Premium Plan | Settings  (one row, equal small cards) */}
        <View style={[sq.grid, wide && sq.gridFill]}>
          <View style={[sq.row, wide && sq.rowFill]}>
            {SUB_PERKS.map((p) => (
              <SubPerkCard key={p.title} p={p} desc={p.desc} onPress={() => go(p.screen)} />
            ))}
          </View>
        </View>
      </Card>
    </Reveal>
  );
}

/* =====================================================
   8b. MOBILE ONLY - horizontal SUBSCRIPTION STRIP (shown ABOVE "Choose Your Exam")
===================================================== */
/* ---------- clickable perk chip (mobile strip) ---------- */
function PerkChip({ p, onPress }: { p: (typeof PERKS)[number]; onPress: () => void }) {
  const { scale, handlers } = useScale();
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        {...handlers}
        accessibilityRole="button"
        accessibilityLabel={p.label}
        hitSlop={6}
        style={({ pressed }) => pressed && { opacity: 0.85 }}
      >
        <LinearGradient
          colors={p.tint}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[ms.chip, { borderColor: p.line + "66" }]}
        >
          <LinearGradient colors={p.icoBg} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={ms.chipIcon}>
            <Text style={ms.chipIconText}>{p.icon}</Text>
          </LinearGradient>
          <Text style={ms.chipText} numberOfLines={1}>{p.label}</Text>
          <View style={[ms.chipTick, { backgroundColor: p.line }]}>
            <Text style={ms.chipTickText}>→</Text>
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function MobileSubStrip({ go }: { go: (screen: string) => void }) {
  const { scale, handlers } = useScale();
  return (
    <Reveal delay={40}>
      <View style={ms.wrap}>
        <Animated.View style={[ms.barShadow, { transform: [{ scale }] }]}>
          <Pressable onPress={() => go("Subscriptions")} {...handlers}>
            <LinearGradient
              colors={["#8E3BFF", "#4A3BE8", "#2F8BFF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={ms.bar}
            >
              <Shine duration={3000} pause={2200} opacity={0.18} barWidth={40} />
              <Float distance={3} duration={2200}>
                <Text style={ms.crown}>👑</Text>
              </Float>
              <View style={ms.sep} />
              <View style={ms.info}>
                <Text style={ms.plan} numberOfLines={1}>{SUB.plan}</Text>
                <Text style={ms.valid} numberOfLines={1}>
                  Valid till: <Text style={ms.validDate}>{SUB.validTill}</Text>
                </Text>
              </View>
              <LinearGradient colors={["#C8FBD3", "#7BEA9A"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={ms.active}>
                <View style={ms.activeDot}><Text style={ms.activeTick}>✓</Text></View>
                <Text style={ms.activeText}>Active</Text>
              </LinearGradient>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={ms.chips}
        >
          {STRIP_PERKS.map((p) => (
            <PerkChip key={p.label} p={p} onPress={() => go(p.screen)} />
          ))}
        </ScrollView>
      </View>
    </Reveal>
  );
}

/* ---------- Screen ---------- */
export default function DashboardScreen({ navigation }: Props) {
  const { width } = useLayout();
  const wide = width >= WIDE_AT;
  const name = "Vedika Sapkal"; // TODO: replace with useAuth().user?.name

  /* TODO: replace with real API data
     premium   = student has an active paid subscription
     mocksDone = how many mock tests the student has already completed */
  const sub: SubInfo = { premium: false, mocksDone: 1 };

  const [showSub, setShowSub] = useState(false);
  const needsSub = !sub.premium && sub.mocksDone >= FREE_MOCKS;

  // auto popup: free mock completed -> show the subscribe message shortly after the dashboard opens (mobile + web)
  useEffect(() => {
    if (!needsSub || autoPopupShown) return;
    const t = setTimeout(() => {
      autoPopupShown = true;
      setShowSub(true);
    }, 900);
    return () => clearTimeout(t);
  }, [needsSub]);

  // every button goes through go(): 1st mock is free, from the 2nd mock the popup opens instead
  const go = (screen: string) => {
    if (needsSub && PAID_SCREENS.includes(screen)) {
      setShowSub(true);
      return;
    }
    navigation?.navigate(screen);
  };

  const openPlans = () => {
    setShowSub(false);
    navigation?.navigate("Subscriptions");
  };

  const bus = useRef<Bus>({ bottom: 0, subs: new Set() }).current;
  const viewH = useRef(0);
  const scrollY = useRef(0);
  const pushScroll = () => {
    bus.bottom = scrollY.current + viewH.current;
    [...bus.subs].forEach((fn) => fn());
  };

  const thirdW = width / 3;
  const halfW = width / 2;

  const examsPanel = <ChooseExamCard width={width} go={go} />;
  const upcomingPanel = <UpcomingCard wide={wide} go={go} />;
  const schedulePanel = <ScheduleCard wide={wide} onOpen={() => go("MySchedule")} onSchedule={() => go("Schedule")} />;
  const calendarPanel = <CalendarCard wide={wide} />;
  const quickPanel = <QuickAccessCard width={wide ? thirdW : width} wide={wide} go={go} />;
  const performancePanel = <PerformanceCard width={width} wide={wide} go={go} />;
  const statusPanel = <ExamStatusCard width={wide ? thirdW : width} wide={wide} go={go} />;
  const subscriptionPanel = <SubscriptionCard width={wide ? halfW : width} wide={wide} go={go} />;

  return (
    <ScrollCtx.Provider value={wide ? null : bus}>
      <ScrollView
        style={s.safe}
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={(e) => { viewH.current = e.nativeEvent.layout.height; pushScroll(); }}
        onScroll={(e) => { scrollY.current = e.nativeEvent.contentOffset.y; pushScroll(); }}
      >
        <DashHero name={name} onStart={(screen) => go(screen)} />

        {wide ? (
          <View style={s.dashboardRows}>
            {/* Row 1: Choose Your Exam */}
            <View style={s.rowTop}>
              <View style={s.fullPanel}>{examsPanel}</View>
            </View>

            {/* Row 2: Upcoming Exam + Schedule Exam */}
            <View style={s.rowTop}>
              <View style={s.halfPanel}>{upcomingPanel}</View>
              <View style={s.halfPanel}>{schedulePanel}</View>
            </View>

            {/* Row 3: Quick Actions + Calendar + Exam Status */}
            <View style={s.rowTop}>
              <View style={s.thirdPanel}>{quickPanel}</View>
              <View style={s.thirdPanel}>{calendarPanel}</View>
              <View style={s.thirdPanel}>{statusPanel}</View>
            </View>

            {/* Row 4: Subscription Status + Performance Overview */}
            <View style={s.rowTop}>
              <View style={s.halfPanel}>{subscriptionPanel}</View>
              <View style={s.halfPanel}>{performancePanel}</View>
            </View>
          </View>
        ) : (
          <>
            {/* mobile: attractive subscription strip sits ABOVE Choose Your Exam */}
            <ScrollIn><MobileSubStrip go={go} /></ScrollIn>
            <ScrollIn>{examsPanel}</ScrollIn>
            <ScrollIn>{upcomingPanel}</ScrollIn>
            <ScrollIn>{schedulePanel}</ScrollIn>
            <ScrollIn>{calendarPanel}</ScrollIn>
            <ScrollIn>{statusPanel}</ScrollIn>
            <ScrollIn>{quickPanel}</ScrollIn>
            <ScrollIn>{performancePanel}</ScrollIn>
          </>
        )}
      </ScrollView>

      {/* popup: free mock completed -> subscribe */}
      <SubscribeModal visible={showSub} mocksDone={sub.mocksDone} onClose={() => setShowSub(false)} onSubscribe={openPlans} />
    </ScrollCtx.Provider>
  );
}