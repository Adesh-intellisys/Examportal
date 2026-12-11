import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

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

export type ExamResult = {
  id: string;
  exam: string;
  date: string;
  score: number | null;
  total: number;
  correct: number;
  incorrect: number;
  skipped: number;
  accuracy: number | null;
  status: "Passed" | "Failed" | "Completed" | "Pending";
};

type Props = {
  result: ExamResult;
  expanded: boolean;
  onPress: () => void;
};

export default function ResultCard({ result, expanded, onPress }: Props) {
  const percentage =
    result.score === null || result.total <= 0
      ? 0
      : Math.min(100, Math.max(0, Math.round((result.score / result.total) * 100)));

  const statusColor =
    result.status === "Passed"
      ? COLORS.green
      : result.status === "Failed"
        ? COLORS.orange
        : result.status === "Pending"
          ? COLORS.lightPurple
          : COLORS.blue;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.examIcon}>
          <Text style={styles.examIconText}>
            {result.exam.split(" ")[0].slice(0, 4).toUpperCase()}
          </Text>
        </View>
        <View style={styles.examInfo}>
          <Text style={styles.examName}>{result.exam}</Text>
          <Text style={styles.date}>{result.date}</Text>
        </View>
        <View style={styles.statusBadge}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {result.status}
          </Text>
        </View>
      </View>

      <View style={styles.scoreRow}>
        <View>
          <Text style={styles.smallLabel}>YOUR SCORE</Text>
          <Text style={styles.score}>
            {result.score === null ? "—" : result.score}
            <Text style={styles.total}> / {result.total}</Text>
          </Text>
        </View>
        <View style={styles.percentageBox}>
          <Text style={styles.percentage}>
            {result.accuracy === null ? "—" : `${result.accuracy}%`}
          </Text>
          <Text style={styles.smallLabel}>Accuracy</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${percentage}%`, backgroundColor: statusColor },
          ]}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? "Hide" : "View"} details for ${result.exam}`}
        onPress={onPress}
        style={styles.detailsButton}
      >
        <Text style={styles.detailsText}>
          {expanded ? "Hide Details" : "View Result Details"}
        </Text>
        <Text style={styles.detailsArrow}>{expanded ? "↑" : "→"}</Text>
      </Pressable>

      {expanded && (
        <View style={styles.details}>
          {result.status === "Pending" ? (
            <Text style={styles.pendingMessage}>
              Your result has not been published yet.
            </Text>
          ) : (
            <View style={styles.answerSummary}>
              <View style={styles.answerBox}>
                <Text style={[styles.answerValue, { color: COLORS.green }]}>
                  {result.correct}
                </Text>
                <Text style={styles.answerLabel}>Correct</Text>
              </View>
              <View style={styles.answerBox}>
                <Text style={[styles.answerValue, { color: COLORS.orange }]}>
                  {result.incorrect}
                </Text>
                <Text style={styles.answerLabel}>Wrong</Text>
              </View>
              <View style={styles.answerBox}>
                <Text style={[styles.answerValue, { color: COLORS.blue }]}>
                  {result.skipped}
                </Text>
                <Text style={styles.answerLabel}>Skipped</Text>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    padding: 14,
    marginBottom: 11,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  examIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: COLORS.section,
  },
  examIconText: {
    color: COLORS.purple,
    fontSize: 9,
    fontWeight: "800",
  },
  examInfo: {
    flex: 1,
    minWidth: 0,
  },
  examName: {
    color: COLORS.heading,
    fontSize: 13,
    fontWeight: "800",
  },
  date: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: COLORS.section,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "800",
  },
  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 10,
  },
  smallLabel: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: "600",
  },
  score: {
    color: COLORS.heading,
    fontSize: 20,
    fontWeight: "800",
    marginTop: 3,
  },
  total: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "500",
  },
  percentageBox: {
    alignItems: "flex-end",
  },
  percentage: {
    color: COLORS.purple,
    fontSize: 18,
    fontWeight: "800",
  },
  progressTrack: {
    height: 5,
    backgroundColor: COLORS.section,
    borderRadius: 10,
    overflow: "hidden",
  },
  progressFill: {
    height: 5,
    borderRadius: 10,
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.section,
  },
  detailsText: {
    color: COLORS.purple,
    fontSize: 10,
    fontWeight: "800",
  },
  detailsArrow: {
    color: COLORS.purple,
    fontSize: 14,
    fontWeight: "800",
  },
  details: {
    paddingTop: 12,
  },
  answerSummary: {
    flexDirection: "row",
    gap: 8,
  },
  answerBox: {
    flex: 1,
    minHeight: 55,
    justifyContent: "center",
    padding: 9,
    borderRadius: 7,
    backgroundColor: COLORS.section,
  },
  answerValue: {
    fontSize: 17,
    fontWeight: "800",
  },
  answerLabel: {
    color: COLORS.secondary,
    fontSize: 9,
    marginTop: 3,
  },
  pendingMessage: {
    color: COLORS.secondary,
    fontSize: 11,
  },
});
