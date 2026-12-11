import React from "react";
import { StyleSheet, Text, View } from "react-native";
import colors from "../../theme/colors";

interface Props {
  notVisited: number;
  answered: number;
  marked: number;
  notAnswered: number;
  answeredMarked: number;
}

const Stat = ({
  count,
  label,
  color,
}: {
  count: number;
  label: string;
  color: string;
}) => (
  <View style={styles.stat}>
    <View style={[styles.dot, { backgroundColor: color }]} />
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{count}</Text>
  </View>
);

export default function QuickStats({
  notVisited,
  answered,
  marked,
  notAnswered,
  answeredMarked,
}: Props) {
  const total = notVisited + answered + marked + notAnswered + answeredMarked;
  const totalAnswered = answered + answeredMarked;

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.title}>Quick overview</Text>
        <Text style={styles.meta}>{total} questions</Text>
      </View>

      <View style={styles.overview}>
        <View style={styles.donut}>
          <View style={styles.donutCenter}>
            <Text style={styles.donutValue}>{totalAnswered}</Text>
            <Text style={styles.donutLabel}>Answered</Text>
          </View>
        </View>

        <View style={styles.stats}>
          <Stat count={answered} label="Answered" color="#08B77A" />
          <Stat count={notAnswered} label="Not answered" color="#F5A623" />
          <Stat count={marked} label="Marked for review" color="#604BFF" />
          <Stat count={notVisited} label="Not visited" color="#C7D0E0" />
        </View>
      </View>

      <View style={styles.reviewSummary}>
        <Text style={styles.reviewLabel}>Answered & marked for review</Text>
        <Text style={styles.reviewValue}>{answeredMarked}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 12,
  },
  title: {
    color: colors.headingText,
    fontSize: 13,
    fontWeight: "900",
  },
  meta: {
    color: "#8C99AE",
    fontSize: 9,
  },
  overview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  donut: {
    width: 92,
    height: 92,
    borderWidth: 10,
    borderColor: "#F5A623",
    borderTopColor: "#08B77A",
    borderRadius: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  donutCenter: {
    alignItems: "center",
  },
  donutValue: {
    color: colors.headingText,
    fontSize: 22,
    fontWeight: "900",
  },
  donutLabel: {
    color: colors.mutedText,
    fontSize: 9,
    fontWeight: "700",
  },
  stats: {
    flex: 1,
    gap: 7,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statLabel: {
    flex: 1,
    color: "#596982",
    fontSize: 10,
  },
  statValue: {
    minWidth: 20,
    color: colors.headingText,
    textAlign: "right",
    fontSize: 11,
    fontWeight: "800",
  },
  reviewSummary: {
    marginTop: 11,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#F5F3FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  reviewLabel: {
    flex: 1,
    color: "#6557B8",
    fontSize: 9,
    fontWeight: "700",
  },
  reviewValue: {
    color: colors.primaryPurple,
    fontSize: 12,
    fontWeight: "900",
  },
});
