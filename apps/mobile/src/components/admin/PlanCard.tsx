import { ComponentProps, useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ToneName, colors, tones } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { Plan } from "../../services/subscriptionService";
import { formatINR } from "../../utils/format";
import ActionButton from "../common/ActionButton";
import FadeInView from "../common/FadeInView";
import Pill from "../common/Pill";

type IconName = ComponentProps<typeof Ionicons>["name"];

const ICONS: Record<string, IconName> = { crown: "ribbon", star: "star", gem: "diamond", calendar: "calendar" };

const RIBBONS = {
  popular: { label: "Most Popular", icon: "flame" as IconName, colors: ["#FF6A3D", "#FFAA24"] as [string, string] },
  value: { label: "Best Value", icon: "sparkles" as IconName, colors: ["#6957FF", "#9B7BFF"] as [string, string] },
};

// colour + icon are chosen by plan name; any other plan gets a colour from its id
const BY_NAME: Record<string, { tone: ToneName; icon: string }> = {
  free: { tone: "mint", icon: "crown" },
  premium: { tone: "rose", icon: "star" },
  pro: { tone: "sky", icon: "gem" },
  annual: { tone: "peach", icon: "calendar" },
};
const CYCLE: ToneName[] = ["mint", "rose", "sky", "peach"];

function look(plan: Plan): { tone: ToneName; icon: string } {
  const named = BY_NAME[plan.name.trim().toLowerCase()];
  if (named) return named;
  return { tone: CYCLE[Math.abs(Number(plan.id) || 0) % CYCLE.length], icon: plan.icon };
}

const limitText = (n: number) => (Number(n) > 0 ? String(n) : "Unlimited");

interface Props {
  plan: Plan;
  index: number;
  removing: boolean;
  students: number;
  savings: number;
  onEdit: (p: Plan) => void;
  onToggle: (p: Plan) => void;
  onDelete: (p: Plan) => void;
}

export default function PlanCard({
  plan, index, removing, students, savings, onEdit, onToggle, onDelete,
}: Props) {
  const float = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;

  // icon floats up and down
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1600, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  // card shrinks and fades when it is being deleted
  useEffect(() => {
    if (removing) Animated.timing(out, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  }, [removing]);

  const { tone, icon } = look(plan);
  const t = tones[tone];
  const ribbon = plan.badge ? RIBBONS[plan.badge] : null;

  return (
    <FadeInView delay={index * 90 + 150}>
      <Animated.View
        style={{
          opacity: out,
          transform: [{ scale: out.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
        }}
      >
        <View style={[styles.shadow, { shadowColor: t.fg }, !plan.active && styles.off]}>
          <View style={styles.card}>
            {/* tinted header + coloured top bar */}
            <LinearGradient colors={[t.from, "#FFFFFF"]} locations={[0, 0.4]} style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={t.bar}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.topBar}
            />

            {ribbon && (
              <LinearGradient
                colors={ribbon.colors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.ribbon}
              >
                <Ionicons name={ribbon.icon} size={11} color={colors.text} />
                <Text style={styles.ribbonText}>{ribbon.label}</Text>
              </LinearGradient>
            )}

            <View style={styles.status}>
              <Pill label={plan.active ? "Active" : "Inactive"} />
            </View>

            <View style={[styles.body, ribbon && { paddingTop: 38 }]}>
              <View style={styles.top}>
                <Animated.View
                  style={[
                    styles.icon,
                    {
                      backgroundColor: t.fg,
                      shadowColor: t.fg,
                      transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }],
                    },
                  ]}
                >
                  <Ionicons name={ICONS[icon] || "star"} size={22} color={colors.text} />
                </Animated.View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{plan.name}</Text>
                  <Text style={styles.price}>
                    {formatINR(plan.price)}
                    {!!plan.period && <Text style={[styles.period, { color: t.text }]}> /{plan.period}</Text>}
                  </Text>
                  <Text style={[styles.tagline, { color: t.text }]}>{plan.tagline}</Text>
                  {savings > 0 && (
                    <View style={styles.save}>
                      <Text style={styles.saveText}>Save {savings}% vs monthly</Text>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.students}>
                <Ionicons name="people" size={14} color={t.text} />
                <Text style={[styles.studentsText, { color: t.text }]}>
                  {students} active student{students === 1 ? "" : "s"}
                </Text>
              </View>

              <View style={styles.limit}>
                <View style={styles.limitRow}>
                  <Ionicons name="clipboard-outline" size={13} color={t.text} />
                  <Text style={[styles.limitLabel, { color: t.text }]}>Mock tests</Text>
                </View>
                <Text style={styles.limitValue}>{limitText(plan.mockTests)}</Text>
              </View>

              <View style={styles.features}>
                {plan.features.map((f) => (
                  <View key={f} style={styles.feature}>
                    <Ionicons name="checkmark" size={15} color={t.fg} />
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.examsLabel}>Applicable Exams</Text>
              <View style={styles.exams}>
                {plan.exams.map((e) => (
                  <Pill key={e} label={e} tone="purple" />
                ))}
              </View>

              <View style={styles.row}>
                <ActionButton style={{ flex: 1 }} icon="pencil" title="Edit Plan" onPress={() => onEdit(plan)} />
                <ActionButton
                  style={{ flex: 1 }}
                  kind="outline"
                  icon="power"
                  title={plan.active ? "Deactivate" : "Activate"}
                  onPress={() => onToggle(plan)}
                />
              </View>
              <ActionButton
                style={{ marginTop: 8 }}
                kind="danger"
                icon="trash"
                title="Delete Plan"
                onPress={() => onDelete(plan)}
              />
            </View>
          </View>
        </View>
      </Animated.View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 18, backgroundColor: colors.text,
    shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 4,
  },
  card: { borderRadius: 18, borderWidth: 1.5, borderColor: colors.border, overflow: "hidden" },
  off: { opacity: 0.6 },
  topBar: { position: "absolute", top: 0, left: 0, right: 0, height: 5 },
  ribbon: {
    position: "absolute", top: 5, left: 0, zIndex: 2, flexDirection: "row", alignItems: "center",
    gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderBottomRightRadius: 12,
  },
  ribbonText: { color: colors.text, fontSize: 10, fontWeight: "800", letterSpacing: 0.3 },
  status: { position: "absolute", top: 14, right: 12, zIndex: 2 },
  body: { padding: 16, paddingTop: 22 },
  top: { flexDirection: "row", gap: 12 },
  icon: {
    width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center",
    shadowOpacity: 0.4, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  name: { ...typography.heading, color: colors.heading },
  price: { fontSize: 22, fontWeight: "800", color: colors.heading },
  period: { fontSize: 12, fontWeight: "600" },
  tagline: { fontSize: 12, fontWeight: "600" },
  save: {
    alignSelf: "flex-start", marginTop: 6, paddingHorizontal: 10, paddingVertical: 2,
    borderRadius: 10, backgroundColor: "rgba(0,184,148,0.18)",
  },
  saveText: { fontSize: 10, fontWeight: "800", color: "#00876C" },
  students: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14 },
  studentsText: { fontSize: 12, fontWeight: "700" },
  limit: {
    marginTop: 10, padding: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: colors.text,
    borderWidth: 1, borderColor: colors.border,
  },
  limitRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  limitLabel: { fontSize: 10, fontWeight: "600" },
  limitValue: { fontSize: 15, fontWeight: "800", color: colors.heading, marginTop: 2 },
  features: {
    marginTop: 14, paddingVertical: 12, gap: 8,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border,
  },
  feature: { flexDirection: "row", alignItems: "center", gap: 8 },
  featureText: { fontSize: 13, color: colors.heading },
  examsLabel: { fontSize: 11, fontWeight: "600", color: colors.heading, marginTop: 12, marginBottom: 8 },
  exams: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 16 },
  row: { flexDirection: "row", gap: 8 },
});