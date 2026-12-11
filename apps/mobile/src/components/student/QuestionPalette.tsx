import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import colors from "../../theme/colors";
import type { QuestionStatus } from "../../types/mockTest";

interface Props {
  total: number;
  current: number;
  statuses: QuestionStatus[];
  onSelect: (index: number) => void;
  onHide: () => void;
}

const statusColors: Record<QuestionStatus, string> = {
  notVisited: "#EEF1F6",
  notAnswered: "rgba(255,170,36,0.2)",
  answered: "rgba(0,184,148,0.16)",
  marked: "rgba(105,87,255,0.16)",
  answeredMarked: "#EDEAFF",
};

const statusTextColors: Record<QuestionStatus, string> = {
  notVisited: "#67758D",
  notAnswered: "#A86100",
  answered: "#007E65",
  marked: "#5542D2",
  answeredMarked: "#5744D4",
};

const legendItems: { label: string; status: QuestionStatus }[] = [
  { label: "Answered", status: "answered" },
  { label: "Not answered", status: "notAnswered" },
  { label: "Review", status: "marked" },
  { label: "Not visited", status: "notVisited" },
];

export default function QuestionPalette({
  total,
  current,
  statuses,
  onSelect,
  onHide,
}: Props) {
  const { width } = useWindowDimensions();
  const columns = width > 600 ? 6 : 5;

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.title}>Question palette</Text>
        <Text style={styles.meta}>All subjects</Text>
      </View>

      <View style={styles.legend}>
        {legendItems.map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: statusColors[item.status] },
              ]}
            />
            <Text style={styles.legendText}>{item.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {Array.from({ length: total }, (_, index) => {
          const status = statuses[index];
          const active = current === index;

          return (
            <TouchableOpacity
              key={index}
              accessibilityRole="button"
              accessibilityLabel={`Question ${index + 1}: ${status}`}
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(index)}
              style={[
                styles.number,
                { width: columns === 5 ? "17%" : "14%" },
                { backgroundColor: statusColors[status] },
                active && styles.current,
                status === "answeredMarked" && styles.answeredMarked,
              ]}
            >
              <Text
                style={[
                  styles.numberText,
                  { color: statusTextColors[status] },
                ]}
              >
                {index + 1}
              </Text>
              {status === "answeredMarked" && <View style={styles.markDot} />}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{total} questions in this test</Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={onHide}
          style={styles.hideButton}
        >
          <Text style={styles.hideText}>Hide panel ↑</Text>
        </TouchableOpacity>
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
    marginBottom: 13,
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
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 9,
    marginBottom: 13,
  },
  legendItem: {
    width: "49%",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 3,
  },
  legendText: {
    color: "#71809A",
    fontSize: 9,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 8,
    rowGap: 8,
  },
  number: {
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  current: {
    borderWidth: 2,
    borderColor: colors.blue,
  },
  answeredMarked: {
    borderColor: "#B9AEFF",
  },
  numberText: {
    fontSize: 11,
    fontWeight: "900",
  },
  markDot: {
    width: 6,
    height: 6,
    position: "absolute",
    right: 2,
    bottom: 2,
    borderWidth: 1,
    borderColor: colors.white,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 7,
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#EEF0F6",
  },
  footerText: {
    color: "#8A97AB",
    fontSize: 9,
  },
  hideButton: {
    paddingVertical: 2,
  },
  hideText: {
    color: colors.primaryPurple,
    fontSize: 9,
    fontWeight: "800",
  },
});
