import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, tones } from "../../theme/colors";
import { Exam } from "../../services/examService";
import { formatShort } from "../../utils/formatDate";
import { examInitials, examLabel, examPhase, examTone } from "../../utils/examTone";
import Pill from "../common/Pill";

const MODE_LABEL: Record<string, string> = { timed: "Timed Test", sectional: "Sectional" };

function subtitle(e: Exam) {
  if (e.availability === "always") return "Always Available";
  if (e.availability === "weekly") return "Weekly";
  if (e.startDate && e.endDate) return `${formatShort(e.startDate)} - ${formatShort(e.endDate)}`;
  return "Not scheduled";
}

interface Props {
  exam: Exam;
  selected: boolean;
  onPress: () => void;
}

export default function AdminListItem({ exam, selected, onPress }: Props) {
  const t = tones[examTone(exam)];
  const phase = examPhase(exam);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { transform: [{ scale: 0.97 }] }}>
      <LinearGradient
        colors={selected ? [t.from, t.to] : ["#FFFFFF", "#FFFFFF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.row, { borderColor: selected ? t.ring : "transparent" }]}
      >
        {selected && <View style={[styles.bar, { backgroundColor: t.fg }]} />}
        <View style={[styles.avatar, { backgroundColor: t.fg }]}>
          <Text style={styles.avatarText}>{examInitials(exam)}</Text>
        </View>

        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={styles.name} numberOfLines={1}>{examLabel(exam)}</Text>
          <Text style={[styles.sub, { color: t.text }]} numberOfLines={1}>{subtitle(exam)}</Text>
          <View style={styles.modes}>
            <Pill label={phase.label} tone={phase.tone} />
            {exam.modes.map((m) => (
              <View key={m} style={[styles.mode, { borderColor: t.ring }]}>
                <Text style={[styles.modeText, { color: t.text }]}>{MODE_LABEL[m] || m}</Text>
              </View>
            ))}
          </View>
        </View>

        <Pill label={exam.active ? "Active" : "Inactive"} />
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12,
    paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5, overflow: "hidden",
  },
  bar: { position: "absolute", left: 0, top: 10, bottom: 10, width: 4, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  avatar: {
    width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center",
    shadowColor: "#102344", shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  avatarText: { color: colors.text, fontWeight: "800", fontSize: 14, letterSpacing: 0.5 },
  name: { fontSize: 15, fontWeight: "800", color: colors.heading },
  sub: { fontSize: 11, marginTop: 2 },
  modes: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4, marginTop: 6 },
  mode: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, borderWidth: 1, backgroundColor: "rgba(255,255,255,0.85)" },
  modeText: { fontSize: 10, fontWeight: "700" },
});