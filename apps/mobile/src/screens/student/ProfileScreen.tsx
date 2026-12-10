import React from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../../theme/colors";
import ScreenPlaceholder from "../../components/common/ScreenPlaceholder";

function LegacyProfileScreen() {
  return (
    <ScreenPlaceholder
      icon="👤"
      title="Profile"
      description="View and edit your personal details here."
    />
  );
}

export default function ProfileScreen() {
  return (
    <ScrollView contentContainerStyle={s.page}>
      <LinearGradient colors={["#60347e", "#9970ce", "#c3a0ed"]} style={s.hero}>
        <Image source={require("../../../assets/vedika.jpg")} style={s.avatar} />
        <View style={s.heroText}>
          <Text style={s.kicker}>STUDENT PROFILE</Text>
          <Text style={s.name}>Vedika Sapkal</Text>
          <Text style={s.sub}>Your learning profile and exam preferences</Text>
        </View>
      </LinearGradient>
      <View style={s.card}><Text style={s.icon}>🎓</Text><View><Text style={s.label}>Student name</Text><Text style={s.value}>Vedika Sapkal</Text></View></View>
      <View style={s.card}><Text style={s.icon}>📚</Text><View><Text style={s.label}>Learning track</Text><Text style={s.value}>JEE · NEET · CET</Text></View></View>
      <View style={s.card}><Text style={s.icon}>✨</Text><View><Text style={s.label}>Account status</Text><Text style={s.value}>Active student</Text></View></View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: 14, gap: 12, paddingBottom: 24 },
  hero: { minHeight: 142, flexDirection: "row", alignItems: "center", gap: 16, padding: 20, borderRadius: 22, overflow: "hidden" },
  avatar: { width: 84, height: 84, borderRadius: 42, borderWidth: 3, borderColor: "rgba(255,255,255,.9)" },
  heroText: { flex: 1 },
  kicker: { color: "rgba(255,255,255,.75)", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  name: { color: "#fff", fontSize: 24, fontWeight: "800", marginTop: 4 },
  sub: { color: "rgba(255,255,255,.88)", fontSize: 12, marginTop: 3 },
  card: { minHeight: 74, flexDirection: "row", alignItems: "center", gap: 14, padding: 14, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
  icon: { width: 42, height: 42, textAlign: "center", textAlignVertical: "center", overflow: "hidden", borderRadius: 13, backgroundColor: "#F0EAFA", fontSize: 20 },
  label: { color: colors.muted, fontSize: 11 },
  value: { color: colors.text, fontSize: 14, fontWeight: "800", marginTop: 3 },
});
