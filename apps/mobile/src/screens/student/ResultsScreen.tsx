import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import ResultCard, { ExamResult } from "../../components/student/ResultCard";

const COLORS = {
  primary: "#07152D",
  secondary: "#101D42",
  purple: "#6957FF",
  lightPurple: "#9B7BFF",
  white: "#FFFFFF",
  section: "#F7F8FF",
  heading: "#102344",
  green: "#00B894",
  orange: "#FFAA24",
  blue: "#1685FF",
};

const results: ExamResult[] = [
  {
    id: "1",
    exam: "JEE Main Mock Test 01",
    date: "06 Oct 2026",
    score: 248,
    total: 300,
    correct: 62,
    incorrect: 10,
    skipped: 8,
    accuracy: 82.6,
    status: "Passed",
  },
  {
    id: "2",
    exam: "NEET Mock Test 03",
    date: "05 Oct 2026",
    score: 612,
    total: 720,
    correct: 153,
    incorrect: 18,
    skipped: 9,
    accuracy: 89.5,
    status: "Passed",
  },
  {
    id: "3",
    exam: "MHT-CET Mock Test 02",
    date: "04 Oct 2026",
    score: 82,
    total: 100,
    correct: 25,
    incorrect: 12,
    skipped: 3,
    accuracy: 67.5,
    status: "Failed",
  },
  {
    id: "4",
    exam: "JEE Main Mock Test 02",
    date: "01 Oct 2026",
    score: null,
    total: 300,
    correct: 0,
    incorrect: 0,
    skipped: 0,
    accuracy: null,
    status: "Pending",
  },
  {
    id: "5",
    exam: "FMGE Full Length Test 01",
    date: "28 Sep 2026",
    score: 158,
    total: 300,
    correct: 79,
    incorrect: 21,
    skipped: 0,
    accuracy: 79,
    status: "Passed",
  },
];

const menuItems = [
  { label: "Dashboard", icon: "▦" },
  { label: "Exams", icon: "▤" },
  { label: "Schedule Exam", icon: "▣" },
  { label: "My Schedule", icon: "▧" },
  { label: "Results", icon: "◉" },
  { label: "Bookmarks", icon: "☆" },
  { label: "Notifications", icon: "♢" },
  { label: "Profile", icon: "♙" },
  { label: "Settings", icon: "⚙" },
  { label: "Subscriptions", icon: "▣" },
  { label: "Offers", icon: "♧" },
  { label: "Payment History", icon: "▤" },
];

const examFilters = ["All", "NEET", "CET", "JEE", "FMGE"];
const statusFilters = ["All Status", "Passed", "Failed", "Pending"];

function SummaryCard({
  label,
  value,
  helper,
  accent,
}: {
  label: string;
  value: number;
  helper: string;
  accent: string;
}) {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryHeading}>
        <Text style={[styles.summaryDot, { color: accent }]}>●</Text>
        <Text style={styles.summaryLabel}>{label}</Text>
      </View>
      <Text style={[styles.summaryValue, { color: accent }]}>{value}</Text>
      <Text style={styles.summaryHelper}>{helper}</Text>
    </View>
  );
}

export default function ResultsScreen() {
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const latest = results[0];
  const stats = {
    attempts: results.length,
    passed: results.filter((result) => result.status === "Passed").length,
    failed: results.filter((result) => result.status === "Failed").length,
    pending: results.filter((result) => result.status === "Pending").length,
  };
  const completion = Math.round(
    ((stats.attempts - stats.pending) / stats.attempts) * 100,
  );

  const filteredResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    return results.filter((result) => {
      const examCode = result.exam.startsWith("MHT-CET")
        ? "CET"
        : result.exam.split(" ")[0].toUpperCase();
      const matchesSearch = result.exam.toLowerCase().includes(query);
      const matchesExam = examFilter === "All" || examCode === examFilter;
      const matchesStatus =
        statusFilter === "All Status" || result.status === statusFilter;
      return matchesSearch && matchesExam && matchesStatus;
    });
  }, [examFilter, search, statusFilter]);

  const scorePercentage =
    latest.score === null
      ? 0
      : Math.min(100, (latest.score / latest.total) * 100);

  const openMenuItem = (label: string) => {
    setMenuOpen(false);
    if (label !== "Results") {
      Alert.alert(label, "This section is not available in the mobile app yet.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open sidebar menu"
            onPress={() => setMenuOpen(true)}
            style={styles.menuButton}
          >
            <Text style={styles.menuIcon}>☰</Text>
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>My Results</Text>
            <Text style={styles.headerSubtitle}>Track your exam performance</Text>
          </View>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileInitials}>AG</Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.pageHeading}>
            <View>
              <Text style={styles.eyebrow}>STUDENT PORTAL / RESULTS</Text>
              <Text style={styles.pageTitle}>Results Overview</Text>
              <Text style={styles.pageDescription}>
                Track your performance and monitor your exam preparation.
              </Text>
            </View>
            <View style={styles.resultCount}>
              <Text style={styles.resultCountNumber}>{results.length}</Text>
              <Text style={styles.resultCountLabel}>Results</Text>
            </View>
          </View>

          <View style={styles.overviewGrid}>
            <View style={styles.latestCard}>
              <View style={styles.cardHeading}>
                <View>
                  <Text style={styles.latestLabel}>PERFORMANCE SUMMARY</Text>
                  <Text style={styles.latestHeading}>Latest Result</Text>
                </View>
                <View style={styles.latestTag}>
                  <Text style={styles.latestTagText}>LATEST</Text>
                </View>
              </View>

              <View style={styles.latestExamRow}>
                <View style={styles.latestExamIcon}>
                  <Text style={styles.latestExamIconText}>JEE</Text>
                </View>
                <View style={styles.latestExamInfo}>
                  <Text style={styles.latestExam}>{latest.exam}</Text>
                  <Text style={styles.latestDate}>{latest.date}</Text>
                </View>
                <View style={styles.latestStatus}>
                  <Text style={styles.latestStatusText}>{latest.status}</Text>
                </View>
              </View>

              <View style={styles.latestScoreRow}>
                <View style={styles.latestScore}>
                  <Text style={styles.scoreNumber}>
                    {latest.score === null ? "—" : latest.score}
                  </Text>
                  <Text style={styles.scoreTotal}>of {latest.total}</Text>
                </View>
                <View style={styles.latestAccuracy}>
                  <Text style={styles.latestAccuracyLabel}>Accuracy</Text>
                  <Text style={styles.latestAccuracyValue}>
                    {latest.accuracy === null ? "—" : `${latest.accuracy}%`}
                  </Text>
                </View>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${scorePercentage}%` },
                  ]}
                />
              </View>
              <Text style={styles.progressCaption}>Overall score percentage</Text>

              <View style={styles.answerSummary}>
                <View style={styles.answerStat}>
                  <Text style={[styles.answerValue, { color: COLORS.green }]}>
                    {latest.correct}
                  </Text>
                  <Text style={styles.answerLabel}>Correct</Text>
                </View>
                <View style={styles.answerStat}>
                  <Text style={[styles.answerValue, { color: COLORS.orange }]}>
                    {latest.incorrect}
                  </Text>
                  <Text style={styles.answerLabel}>Wrong</Text>
                </View>
                <View style={styles.answerStat}>
                  <Text style={[styles.answerValue, { color: COLORS.blue }]}>
                    {latest.skipped}
                  </Text>
                  <Text style={styles.answerLabel}>Skipped</Text>
                </View>
              </View>
            </View>

            <View style={styles.quickStatsCard}>
              <Text style={styles.latestLabel}>YOUR ACTIVITY</Text>
              <Text style={styles.quickStatsTitle}>Quick Stats</Text>
              <View style={styles.summaryGrid}>
                <SummaryCard
                  label="Attempts"
                  value={stats.attempts}
                  helper="Exams attempted"
                  accent={COLORS.purple}
                />
                <SummaryCard
                  label="Passed"
                  value={stats.passed}
                  helper="Successful exams"
                  accent={COLORS.green}
                />
                <SummaryCard
                  label="Failed"
                  value={stats.failed}
                  helper="Needs improvement"
                  accent={COLORS.orange}
                />
                <SummaryCard
                  label="Pending"
                  value={stats.pending}
                  helper="Awaiting result"
                  accent={COLORS.blue}
                />
              </View>
            </View>
          </View>

          <View style={styles.insightStrip}>
            <Text style={styles.insightIcon}>✦</Text>
            <View style={styles.insightCopy}>
              <Text style={styles.insightTitle}>Your preparation snapshot</Text>
              <Text style={styles.insightDescription}>
                You have completed {stats.attempts - stats.pending} exams. Keep
                practising to improve your accuracy.
              </Text>
            </View>
            <View style={styles.completion}>
              <Text style={styles.completionValue}>{completion}%</Text>
              <Text style={styles.completionLabel}>Complete</Text>
            </View>
          </View>

          <View style={styles.historyHeader}>
            <View>
              <Text style={styles.sectionTitle}>Recent Results</Text>
              <Text style={styles.historySubtitle}>
                View and review your previous exam attempts.
              </Text>
            </View>
            <Text style={styles.recordCount}>
              {filteredResults.length} Results
            </Text>
          </View>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search exam..."
              placeholderTextColor={COLORS.secondary}
              value={search}
              onChangeText={setSearch}
              accessibilityLabel="Search exam results"
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContainer}
          >
            {examFilters.map((item) => (
              <Pressable
                key={item}
                onPress={() => setExamFilter(item)}
                style={[
                  styles.filterButton,
                  examFilter === item && styles.activeFilter,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    examFilter === item && styles.activeFilterText,
                  ]}
                >
                  {item === "All" ? "All Exams" : item}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContainer}
          >
            {statusFilters.map((item) => (
              <Pressable
                key={item}
                onPress={() => setStatusFilter(item)}
                style={[
                  styles.statusFilterButton,
                  statusFilter === item && styles.activeStatusFilter,
                ]}
              >
                <Text
                  style={[
                    styles.statusFilterText,
                    statusFilter === item && styles.activeFilterText,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {filteredResults.length > 0 ? (
            filteredResults.map((result) => (
              <ResultCard
                key={result.id}
                result={result}
                expanded={expandedId === result.id}
                onPress={() =>
                  setExpandedId((current) =>
                    current === result.id ? null : result.id,
                  )
                }
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No results found</Text>
              <Text style={styles.emptyDescription}>
                Try changing your search or filters.
              </Text>
              <Pressable
                onPress={() => {
                  setSearch("");
                  setExamFilter("All");
                  setStatusFilter("All Status");
                }}
              >
                <Text style={styles.clearFilters}>Clear Filters</Text>
              </Pressable>
            </View>
          )}

          <Text style={styles.footerText}>
            Exam Hub · Result Management
          </Text>
        </ScrollView>

        <Modal
          visible={menuOpen}
          transparent
          animationType="slide"
          onRequestClose={() => setMenuOpen(false)}
        >
          <View style={styles.drawerBackdrop}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close sidebar menu"
              onPress={() => setMenuOpen(false)}
              style={styles.drawerScrim}
            />
            <View style={styles.drawer}>
              <View style={styles.drawerHeader}>
                <View style={styles.brandMark}>
                  <Text style={styles.brandMarkText}>✦</Text>
                </View>
                <View>
                  <Text style={styles.brandTitle}>EXAM HUB</Text>
                  <Text style={styles.brandSubtitle}>YOUR SUCCESS PARTNER</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close sidebar menu"
                  onPress={() => setMenuOpen(false)}
                  style={styles.closeButton}
                >
                  <Text style={styles.closeButtonText}>×</Text>
                </Pressable>
              </View>
              <Text style={styles.menuSectionLabel}>MAIN MENU</Text>
              <ScrollView showsVerticalScrollIndicator={false}>
                {menuItems.map((item) => {
                  const active = item.label === "Results";
                  return (
                    <Pressable
                      key={item.label}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => openMenuItem(item.label)}
                      style={[
                        styles.menuItem,
                        active && styles.activeMenuItem,
                      ]}
                    >
                      <Text
                        style={[
                          styles.menuItemIcon,
                          active && styles.activeMenuText,
                        ]}
                      >
                        {item.icon}
                      </Text>
                      <Text
                        style={[
                          styles.menuItemText,
                          active && styles.activeMenuText,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <Pressable
                accessibilityRole="button"
                onPress={() => openMenuItem("Logout")}
                style={styles.logoutButton}
              >
                <Text style={styles.menuItemIcon}>⇥</Text>
                <Text style={styles.menuItemText}>Logout</Text>
              </Pressable>
              <Text style={styles.drawerFooter}>EXAM HUB · STUDENT PORTAL</Text>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.section,
  },
  header: {
    minHeight: 68,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 9,
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  menuIcon: {
    color: COLORS.white,
    fontSize: 21,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: COLORS.section,
    fontSize: 11,
    marginTop: 3,
  },
  profileAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitials: {
    color: COLORS.purple,
    fontSize: 11,
    fontWeight: "800",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 28,
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  pageHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  eyebrow: {
    color: COLORS.purple,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
    marginBottom: 5,
  },
  pageTitle: {
    color: COLORS.heading,
    fontSize: 21,
    fontWeight: "800",
  },
  pageDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
  },
  resultCount: {
    minWidth: 57,
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: COLORS.secondary,
  },
  resultCountNumber: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
  },
  resultCountLabel: {
    color: COLORS.section,
    fontSize: 9,
  },
  overviewGrid: {
    gap: 12,
    marginBottom: 14,
  },
  latestCard: {
    padding: 15,
    borderRadius: 10,
    backgroundColor: COLORS.secondary,
  },
  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  latestLabel: {
    color: COLORS.lightPurple,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  latestHeading: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 4,
  },
  latestTag: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  latestTagText: {
    color: COLORS.lightPurple,
    fontSize: 8,
    fontWeight: "800",
  },
  latestExamRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 12,
    marginTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary,
  },
  latestExamIcon: {
    width: 34,
    height: 34,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  latestExamIconText: {
    color: COLORS.lightPurple,
    fontSize: 9,
    fontWeight: "800",
  },
  latestExamInfo: {
    flex: 1,
  },
  latestExam: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
  },
  latestDate: {
    color: COLORS.section,
    fontSize: 9,
    marginTop: 4,
  },
  latestStatus: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  latestStatusText: {
    color: COLORS.green,
    fontSize: 9,
    fontWeight: "800",
  },
  latestScoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 22,
    marginVertical: 13,
  },
  latestScore: {
    alignItems: "center",
  },
  scoreNumber: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: "800",
  },
  scoreTotal: {
    color: COLORS.section,
    fontSize: 9,
  },
  latestAccuracy: {
    gap: 3,
  },
  latestAccuracyLabel: {
    color: COLORS.section,
    fontSize: 10,
  },
  latestAccuracyValue: {
    color: COLORS.green,
    fontSize: 22,
    fontWeight: "800",
  },
  progressTrack: {
    height: 6,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    overflow: "hidden",
  },
  progressFill: {
    height: 6,
    borderRadius: 8,
    backgroundColor: COLORS.green,
  },
  progressCaption: {
    color: COLORS.section,
    fontSize: 9,
    marginTop: 6,
  },
  answerSummary: {
    flexDirection: "row",
    gap: 8,
    marginTop: 13,
  },
  answerStat: {
    flex: 1,
    padding: 9,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  answerValue: {
    fontSize: 17,
    fontWeight: "800",
  },
  answerLabel: {
    color: COLORS.section,
    fontSize: 9,
    marginTop: 3,
  },
  quickStatsCard: {
    padding: 15,
    borderRadius: 10,
    backgroundColor: COLORS.white,
  },
  quickStatsTitle: {
    color: COLORS.heading,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 4,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  summaryCard: {
    width: "48%",
    minHeight: 78,
    flexGrow: 1,
    justifyContent: "space-between",
    padding: 9,
    borderRadius: 7,
    backgroundColor: COLORS.section,
  },
  summaryHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  summaryDot: {
    fontSize: 8,
  },
  summaryLabel: {
    color: COLORS.heading,
    fontSize: 9,
    fontWeight: "600",
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  summaryHelper: {
    color: COLORS.secondary,
    fontSize: 8,
  },
  insightStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 11,
    marginBottom: 20,
    borderRadius: 8,
    backgroundColor: COLORS.secondary,
  },
  insightIcon: {
    color: COLORS.lightPurple,
    fontSize: 19,
  },
  insightCopy: {
    flex: 1,
  },
  insightTitle: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "800",
  },
  insightDescription: {
    color: COLORS.section,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 3,
  },
  completion: {
    alignItems: "center",
    paddingLeft: 9,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.primary,
  },
  completionValue: {
    color: COLORS.lightPurple,
    fontSize: 16,
    fontWeight: "800",
  },
  completionLabel: {
    color: COLORS.section,
    fontSize: 8,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 11,
  },
  sectionTitle: {
    color: COLORS.heading,
    fontSize: 16,
    fontWeight: "800",
  },
  historySubtitle: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 4,
  },
  recordCount: {
    color: COLORS.purple,
    fontSize: 9,
    fontWeight: "800",
  },
  searchBox: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: 7,
    backgroundColor: COLORS.white,
  },
  searchIcon: {
    color: COLORS.purple,
    fontSize: 20,
    marginRight: 7,
  },
  searchInput: {
    flex: 1,
    color: COLORS.heading,
    fontSize: 11,
    paddingVertical: 0,
  },
  filterContainer: {
    gap: 7,
    paddingBottom: 10,
  },
  filterButton: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: 6,
    backgroundColor: COLORS.white,
  },
  activeFilter: {
    backgroundColor: COLORS.purple,
    borderColor: COLORS.purple,
  },
  filterText: {
    color: COLORS.heading,
    fontSize: 9,
    fontWeight: "700",
  },
  statusFilterButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: COLORS.section,
  },
  activeStatusFilter: {
    backgroundColor: COLORS.secondary,
  },
  statusFilterText: {
    color: COLORS.heading,
    fontSize: 9,
    fontWeight: "700",
  },
  activeFilterText: {
    color: COLORS.white,
  },
  emptyState: {
    alignItems: "center",
    padding: 24,
    borderRadius: 10,
    backgroundColor: COLORS.white,
  },
  emptyTitle: {
    color: COLORS.heading,
    fontSize: 14,
    fontWeight: "700",
  },
  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 5,
  },
  clearFilters: {
    color: COLORS.purple,
    fontSize: 10,
    fontWeight: "800",
    marginTop: 12,
  },
  footerText: {
    color: COLORS.secondary,
    fontSize: 9,
    marginTop: 12,
    textAlign: "center",
  },
  drawerBackdrop: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: COLORS.primary,
  },
  drawerScrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: COLORS.primary,
    opacity: 0.72,
  },
  drawer: {
    width: "82%",
    maxWidth: 320,
    paddingHorizontal: 13,
    paddingTop: 22,
    paddingBottom: 12,
    backgroundColor: COLORS.primary,
  },
  drawerHeader: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.secondary,
  },
  brandMark: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: COLORS.white,
  },
  brandMarkText: {
    color: COLORS.purple,
    fontSize: 20,
    fontWeight: "800",
  },
  brandTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "900",
  },
  brandSubtitle: {
    color: COLORS.section,
    fontSize: 7,
    marginTop: 3,
  },
  closeButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: "auto",
  },
  closeButtonText: {
    color: COLORS.white,
    fontSize: 25,
  },
  menuSectionLabel: {
    color: COLORS.lightPurple,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginTop: 18,
    marginBottom: 9,
    paddingHorizontal: 9,
  },
  menuItem: {
    minHeight: 41,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 10,
    marginBottom: 3,
    borderRadius: 7,
  },
  activeMenuItem: {
    backgroundColor: COLORS.secondary,
  },
  menuItemIcon: {
    width: 18,
    color: COLORS.section,
    fontSize: 15,
    textAlign: "center",
  },
  menuItemText: {
    color: COLORS.section,
    fontSize: 11,
    fontWeight: "600",
  },
  activeMenuText: {
    color: COLORS.lightPurple,
    fontWeight: "800",
  },
  logoutButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 10,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.secondary,
  },
  drawerFooter: {
    color: COLORS.section,
    fontSize: 8,
    textAlign: "center",
    paddingTop: 10,
  },
});
