import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { typography } from "../../theme/typography";

interface Props {
  title: string;
  subtitle: string;
}

// purple banner with two soft shapes drifting in the corner
export default function PageBanner({ title, subtitle }: Props) {
  const d = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(d, { toValue: 1, duration: 3500, useNativeDriver: true }),
        Animated.timing(d, { toValue: 0, duration: 3500, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const x = d.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });
  const y = d.interpolate({ inputRange: [0, 1], outputRange: [0, 10] });

  return (
    <LinearGradient
      colors={["#101D42", "#3A2FA0", "#6957FF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.banner}
    >
      <Animated.View style={[styles.big, { transform: [{ translateX: x }, { translateY: y }] }]} />
      <Animated.View style={[styles.small, { transform: [{ translateX: y }, { translateY: x }] }]} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 18, padding: 18, overflow: "hidden",
    shadowColor: "#6957FF", shadowOpacity: 0.3, shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 }, elevation: 6,
  },
  big: {
    position: "absolute", right: -40, top: -70, width: 150, height: 150, borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  small: {
    position: "absolute", right: 70, bottom: -50, width: 100, height: 100, borderRadius: 50,
    backgroundColor: "rgba(155,123,255,0.35)",
  },
  title: { ...typography.title, color: "#FFFFFF" },
  subtitle: { color: "rgba(255,255,255,0.82)", fontSize: 13, marginTop: 4 },
});