
import React from "react";
import {
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";
import colors from "../../theme/colors";
import { Subject } from "../../types/mockTest";

interface Props {
  selected: Subject;
  onChange: (subject: Subject) => void;
}

const subjects: Subject[] = [
  "Physics",
  "Chemistry",
  "Mathematics",
];

export default function SubjectTabs({
  selected,
  onChange,
}: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {subjects.map((subject) => {
        const active = selected === subject;

        return (
          <TouchableOpacity
            key={subject}
            onPress={() => onChange(subject)}
            style={[
              styles.tab,
              active && styles.activeTab,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                active && styles.activeText,
              ]}
            >
              {subject === "Physics"
                ? "⚛ Physics"
                : subject === "Chemistry"
                ? "⚗ Chemistry"
                : "∑ Mathematics"}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    gap: 9,
    backgroundColor: colors.lightPurple,
  },
  tab: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors.secondaryBackground,
  },
  activeTab: {
    backgroundColor: colors.primaryPurple,
  },
  tabText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  activeText: {
    color: colors.white,
  },
});
