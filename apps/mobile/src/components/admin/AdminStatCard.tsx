import { ComponentProps, useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ToneName, colors, tones } from "../../theme/colors";
import { formatINR } from "../../utils/format";
import FadeInView from "../common/FadeInView";

// "₹4,85,000" -> { prefix: "₹", num: 485000, suffix: "" }
function parse(value: string | number) {
  const m = String(value).match(/^(\D*)([\d,]+)(.*)$/);
  if (!m) return null;
  return { prefix: m[1], num: Number(m[2].replace(/,/g, "")), suffix: m[3] };
}

// counts the number up from 0 to the target
function useCountUp(target: number, delay: number) {
  const anim = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);

  useEffect(() => {
    const id = anim.addListener(({ value }) => setN(Math.round(value)));
    Animated.timing(anim, { toValue: target, duration: 900, delay, useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [target]);

  return n;
}

interface Props {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string | number;
  tone?: ToneName;
  delay?: number;
}

export default function AdminStatCard({ icon, label, value, tone = "purple", delay = 0 }: Props) {
  const t = tones[tone];
  const parsed = parse(value);
  const n = useCountUp(parsed ? parsed.num : 0, delay);
  const shown = parsed
    ? `${parsed.prefix}${formatINR(n).replace("₹", "")}${parsed.suffix}`
    : String(value);

  return (
    <FadeInView delay={delay} style={styles.wrap}>
      <LinearGradient
        colors={[t.from, t.to]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, { borderColor: t.ring }]}
      >
        <View style={[styles.circle, { backgroundColor: t.ring }]} />
        <View style={styles.icon}>
          <Ionicons name={icon} size={20} color={t.fg} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.label, { color: t.text }]} numberOfLines={1}>{label}</Text>
          <Text style={styles.value} numberOfLines={1}>{shown}</Text>
        </View>
      </LinearGradient>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexBasis: "47%", flexGrow: 1 },
  card: {
    flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 16, borderWidth: 1,
    padding: 12, overflow: "hidden",
  },
  circle: { position: "absolute", right: -18, top: -20, width: 80, height: 80, borderRadius: 40, opacity: 0.6 },
  icon: {
    width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center",
    backgroundColor: colors.text,
    shadowColor: colors.bgSecondary, shadowOpacity: 0.1, shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 }, elevation: 2,
  },
  label: { fontSize: 11, fontWeight: "600" },
  value: { fontSize: 18, fontWeight: "800", color: colors.heading },
});