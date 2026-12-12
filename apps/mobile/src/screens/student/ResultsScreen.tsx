import React, { useEffect, useRef } from "react";
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";
import ScreenPlaceholder from "../../components/common/ScreenPlaceholder";

function LegacyResultsScreen() {
  return (
    <ScreenPlaceholder
      icon="📊"
      title="Results"
      description="Check your scores and performance reports."
    />
  );
}

const tests = [
  { name: "Full Mock Test 03", subject: "JEE Main · Full length", date: "02 Nov 2026", score: 92, rank: "Top 8%", tint: "#6B45D5" },
  { name: "Physics Chapter Test", subject: "JEE Main · Physics", date: "29 Oct 2026", score: 86, rank: "Top 14%", tint: "#168B68" },
  { name: "Chemistry Practice Set", subject: "JEE Main · Chemistry", date: "25 Oct 2026", score: 78, rank: "Top 22%", tint: "#E18A1A" },
];

const moreTests = [
  { name: "Mathematics Chapter Test", subject: "JEE Main · Mathematics", date: "21 Oct 2026", score: 74, rank: "Top 28%", tint: "#3574D4" },
  { name: "Full Mock Test 02", subject: "JEE Main · Full length", date: "18 Oct 2026", score: 69, rank: "Top 35%", tint: "#A34DC4" },
  { name: "Physics Practice Set", subject: "JEE Main · Physics", date: "14 Oct 2026", score: 63, rank: "Top 42%", tint: "#168B68" },
];
const recentTests = [...tests, ...moreTests];

const subjects = [
  { name: "Physics", score: 86, tint: "#168B68" },
  { name: "Chemistry", score: 78, tint: "#E18A1A" },
  { name: "Mathematics", score: 74, tint: "#6B45D5" },
];

function AnimatedScoreBar({ score, tint }: { score: number; tint: string }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: score, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [progress, score]);
  const height = progress.interpolate({ inputRange: [0, 100], outputRange: [0, 100] });
  return <Animated.View style={[s.bar, { height, backgroundColor: tint }]} />;
}

export default function ResultsScreen() {
  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.heading}><Text style={s.title}>Your Results</Text><Text style={s.sub}>Demo performance overview · JEE Main</Text></View>
      <View style={s.metrics}>
        <View style={s.metric}><Text style={s.metricLabel}>Average</Text><Text style={s.metricValue}>82%</Text><Text style={s.trend}>↗ 6% this month</Text></View>
        <View style={s.metric}><Text style={s.metricLabel}>Tests done</Text><Text style={s.metricValue}>12</Text><Text style={s.trend}>Across 3 subjects</Text></View>
        <View style={s.metric}><Text style={s.metricLabel}>Best score</Text><Text style={s.metricValue}>92%</Text><Text style={s.trend}>Full mock test</Text></View>
      </View>
      <View style={s.chartCard}><Text style={s.sectionTitle}>Recent score trend</Text><Text style={s.chartSub}>Percentage score across your latest tests</Text>
        <View style={s.chart}>{recentTests.slice(0, 5).reverse().map((item) => <View key={item.name} style={s.barCol}><Text style={s.barValue}>{item.score}%</Text><View style={s.barTrack}><AnimatedScoreBar score={item.score} tint={item.tint} /></View><Text style={s.barLabel}>{item.name.split(" ")[0]}</Text></View>)}</View>
      </View>
      <View style={s.chartCard}><Text style={s.sectionTitle}>Subject performance</Text><Text style={s.chartSub}>Average score by subject · demo data</Text>
        <View style={s.subjectList}>{subjects.map((subject) => <View key={subject.name} style={s.subjectRow}><Text style={s.subjectName}>{subject.name}</Text><View style={s.subjectTrack}><View style={[s.subjectFill, { width: `${subject.score}%`, backgroundColor: subject.tint }]} /></View><Text style={s.subjectScore}>{subject.score}%</Text></View>)}</View>
      </View>
      <View style={s.listHead}><Text style={s.sectionTitle}>Recent test results</Text><Text style={s.demo}>DEMO DATA</Text></View>
      {recentTests.map((item) => <View key={item.name} style={s.testCard}><View style={[s.testMark, { backgroundColor: item.tint }]}><Text style={s.testMarkText}>✓</Text></View><View style={s.testCopy}><Text style={s.testName}>{item.name}</Text><Text style={s.testMeta}>{item.subject} · {item.date}</Text><Text style={s.rank}>{item.rank}</Text></View><View style={s.score}><Text style={s.scoreValue}>{item.score}%</Text><Text style={s.scoreLabel}>Score</Text></View></View>)}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: 14, gap: 12, paddingBottom: 30 }, heading: { paddingHorizontal: 3 },
  title: { color: colors.text, fontSize: 22, fontWeight: "800" }, sub: { marginTop: 3, color: colors.muted, fontSize: 12 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, metric: { flex: 1, flexBasis: "45%", minWidth: 0, padding: 12, backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  metricLabel: { color: colors.muted, fontSize: 10, fontWeight: "600" }, metricValue: { marginTop: 5, color: colors.primaryDark, fontSize: 23, fontWeight: "800" }, trend: { marginTop: 3, color: colors.success, fontSize: 9, fontWeight: "700" },
  chartCard: { padding: 14, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border }, sectionTitle: { color: colors.text, fontSize: 15, fontWeight: "800" }, chartSub: { marginTop: 3, color: colors.muted, fontSize: 10 },
  chart: { height: 146, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-around", gap: 12, marginTop: 10, paddingTop: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  barCol: { flex: 1, height: "100%", alignItems: "center", justifyContent: "flex-end", gap: 4 }, barValue: { color: colors.muted, fontSize: 9, fontWeight: "700" },
  barTrack: { width: "72%", height: 100, justifyContent: "flex-end", overflow: "hidden", backgroundColor: "#F1EEF7", borderRadius: 8 }, bar: { width: "100%", borderTopLeftRadius: 8, borderTopRightRadius: 8 }, barLabel: { color: colors.muted, fontSize: 9 },
  subjectList: { gap: 13, marginTop: 14 }, subjectRow: { flexDirection: "row", alignItems: "center", gap: 10 }, subjectName: { width: 84, color: colors.text, fontSize: 11, fontWeight: "700" }, subjectTrack: { flex: 1, height: 10, overflow: "hidden", borderRadius: 99, backgroundColor: "#F0EDF5" }, subjectFill: { height: "100%", borderRadius: 99 }, subjectScore: { width: 34, textAlign: "right", color: colors.primaryDark, fontSize: 11, fontWeight: "800" },
  listHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 3 }, demo: { color: colors.primary, fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  testCard: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  testMark: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 12 }, testMarkText: { color: "#fff", fontWeight: "900", fontSize: 16 },
  testCopy: { flex: 1, minWidth: 0 }, testName: { color: colors.text, fontSize: 12, fontWeight: "800" }, testMeta: { marginTop: 3, color: colors.muted, fontSize: 9 }, rank: { marginTop: 4, color: colors.success, fontSize: 9, fontWeight: "700" },
  score: { alignItems: "flex-end" }, scoreValue: { color: colors.primaryDark, fontSize: 18, fontWeight: "900" }, scoreLabel: { color: colors.muted, fontSize: 9 },
});
