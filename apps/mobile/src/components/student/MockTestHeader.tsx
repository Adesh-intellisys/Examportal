
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import colors from "../../theme/colors";

interface Props {
  time: string;
  studentName: string;
  onSubmit: () => void;
}

export default function MockTestHeader({
  time,
  studentName,
  onSubmit,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.logo}>EXAMPREP</Text>
          <Text style={styles.subtitle}>MOCK TEST PORTAL</Text>
        </View>

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {studentName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={styles.name}>{studentName}</Text>
            <Text style={styles.role}>Student</Text>
          </View>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.timer}>
          <Text style={styles.timerLabel}>TIME LEFT</Text>
          <Text style={styles.timerText}>{time}</Text>
        </View>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={onSubmit}
          activeOpacity={0.8}
        >
          <Text style={styles.submitText}>Submit Test</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primaryBackground,
    paddingHorizontal: 18,
    paddingTop: 15,
    paddingBottom: 13,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  logo: {
    color: colors.white,
    fontSize: 19,
    fontWeight: "900",
    letterSpacing: 1,
  },
  subtitle: {
    color: colors.lightPurple,
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 3,
  },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.white,
    fontWeight: "800",
  },
  name: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  role: {
    color: "#C5CBE0",
    fontSize: 9,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  timer: {
    backgroundColor: colors.secondaryBackground,
    borderWidth: 1,
    borderColor: "#34436A",
    borderRadius: 9,
    paddingVertical: 7,
    paddingHorizontal: 13,
    minWidth: 110,
  },
  timerLabel: {
    color: "#B9C4DE",
    fontSize: 8,
    letterSpacing: 1,
  },
  timerText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  submitButton: {
    backgroundColor: colors.orange,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  submitText: {
    color: colors.primaryBackground,
    fontSize: 11,
    fontWeight: "800",
  },
});
