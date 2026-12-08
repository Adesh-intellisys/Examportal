import React, { useEffect, useRef } from "react";
import { Animated, Easing, Platform, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Float from "./Float";
import Orb from "./Orb";
import Reveal from "./Reveal";
import PrimaryButton from "./PrimaryButton";
import { colors } from "../../theme/colors";

type Props = { title: string; text: string; emoji: string; button?: string; onPress?: () => void };

function Wave() {
  const r = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(r, { toValue: 1, duration: 350, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(r, { toValue: -1, duration: 350, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(r, { toValue: 0, duration: 300, useNativeDriver: Platform.OS !== "web" }),
        Animated.delay(1400),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [r]);
  return (
    <Animated.Text
      style={{ fontSize: 24, transform: [{ rotate: r.interpolate({ inputRange: [-1, 1], outputRange: ["-18deg", "18deg"] }) }] }}
    >
      👋
    </Animated.Text>
  );
}

export default function Hero({ title, text, emoji, button, onPress }: Props) {
  return (
    <Reveal>
      <View style={s.wrap}>
        <LinearGradient
          colors={["#7B4A9C", "#A599E9", "#C9A7F5"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.hero}
        >
          <Orb size={150} color="rgba(255,255,255,0.18)" pos={{ top: -40, right: 90 }} />
          <Orb size={80} color="rgba(255,225,150,0.28)" pos={{ bottom: -20, left: 220 }} duration={2600} />
          <Orb size={50} color="rgba(255,255,255,0.22)" pos={{ top: 20, left: "45%" }} duration={2200} distance={10} />
          <View style={{ flex: 1, gap: 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <Text style={s.title}>{title}</Text>
              <Wave />
            </View>
            <Text style={s.text}>{text}</Text>
            {button ? (
              <View style={{ marginTop: 10 }}>
                <PrimaryButton title={button} color={colors.primaryDark} onPress={onPress} />
              </View>
            ) : null}
          </View>
          <Float distance={10} duration={1700}>
            <Text style={s.emoji}>{emoji}</Text>
          </Float>
        </LinearGradient>
      </View>
    </Reveal>
  );
}

const s = StyleSheet.create({
  wrap: {
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  hero: { flexDirection: "row", alignItems: "center", padding: 22, gap: 12, overflow: "hidden" },
  title: { fontSize: 24, fontWeight: "800", color: "#fff" },
  text: { fontSize: 14, lineHeight: 21, color: "rgba(255,255,255,0.95)", maxWidth: 560 },
  emoji: { fontSize: 64 },
});
