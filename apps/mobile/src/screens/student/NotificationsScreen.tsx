import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";
import ScreenPlaceholder from "../../components/common/ScreenPlaceholder";

function LegacyNotificationsScreen() {
  return (
    <ScreenPlaceholder
      icon="🔔"
      title="Notifications"
      description="Exam reminders and updates will show up here."
    />
  );
}

const notes = [
  { icon: "📝", title: "JEE Main Mock Test 01", text: "Your mock test is ready. Keep your calculator and admit card nearby.", time: "Today · 9:30 AM", tint: "#EEE7FF" },
  { icon: "🏆", title: "New result available", text: "Your Physics Chapter Test result is ready to review.", time: "Yesterday · 4:15 PM", tint: "#FFF2D7" },
  { icon: "👑", title: "Premium plan active", text: "Your plan includes full mock tests and practice questions.", time: "2 days ago", tint: "#DFF6E9" },
];

export default function NotificationsScreen() {
  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.intro}><Text style={s.title}>Notifications</Text><Text style={s.subtitle}>Demo updates for your exams and account</Text></View>
      {notes.map((note) => <View key={note.title} style={s.card}><View style={[s.iconBox, { backgroundColor: note.tint }]}><Text style={s.icon}>{note.icon}</Text></View><View style={s.copy}><Text style={s.cardTitle}>{note.title}</Text><Text style={s.body}>{note.text}</Text><Text style={s.time}>{note.time}</Text></View><View style={s.unread} /></View>)}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: 14, gap: 12, paddingBottom: 28 }, intro: { paddingHorizontal: 4, paddingBottom: 4 },
  title: { color: colors.text, fontSize: 22, fontWeight: "800" }, subtitle: { marginTop: 4, color: colors.muted, fontSize: 12 },
  card: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
  iconBox: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 13 }, icon: { fontSize: 20 }, copy: { flex: 1 },
  cardTitle: { color: colors.text, fontSize: 14, fontWeight: "800" }, body: { marginTop: 4, color: colors.muted, fontSize: 12, lineHeight: 17 },
  time: { marginTop: 7, color: colors.primary, fontSize: 10, fontWeight: "700" }, unread: { width: 8, height: 8, marginTop: 4, backgroundColor: colors.primary, borderRadius: 4 },
});
