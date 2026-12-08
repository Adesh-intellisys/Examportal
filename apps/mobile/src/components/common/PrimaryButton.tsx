import React, { useRef, useState } from "react";
import { Animated, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";
import { radius } from "../../theme/spacing";
import Shine from "./Shine";

type Props = {
  title: string;
  onPress?: () => void;
  color?: string;
  hoverColor?: string;
  textWeight?: "normal" | "medium" | "bold";
  fullWidth?: boolean;
  compact?: boolean;
};

export default function PrimaryButton({
  title,
  onPress,
  color = colors.primary,
  hoverColor,
  textWeight = "bold",
  fullWidth = false,
  compact = false,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const [hovered, setHovered] = useState(false);

  const animate = (toValue: number) =>
    Animated.spring(scale, {
      toValue,
      friction: 6,
      tension: 200,
      useNativeDriver: Platform.OS !== "web",
    }).start();

  const handleHoverIn = () => {
    setHovered(true);
    animate(1.04);
  };
  const handleHoverOut = () => {
    setHovered(false);
    animate(1);
  };

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={hoverColor ? handleHoverIn : undefined}
      onHoverOut={hoverColor ? handleHoverOut : undefined}
      onPressIn={() => animate(0.96)}
      onPressOut={() => animate(1)}
      style={{ alignSelf: fullWidth ? "stretch" : "flex-start" }}
    >
      <Animated.View
        style={[
          styles.glow,
          fullWidth && styles.glowFullWidth,
          {
            backgroundColor: hovered && hoverColor ? hoverColor : color,
            shadowColor: hovered && hoverColor ? hoverColor : color,
            transform: [{ scale }],
          },
        ]}
      >
        <View style={compact ? styles.buttonCompact : styles.button}>
        <Shine duration={2200} pause={1800} opacity={0.28} barWidth={34} />
        <Text style={[compact ? styles.textCompact : styles.text, textWeight === "normal" && styles.textNormal, textWeight === "medium" && styles.textMedium]} numberOfLines={1}>{title}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  glow: {
    borderRadius: radius.pill,
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  glowFullWidth: { width: "100%" },
  button: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    paddingHorizontal: 20,
    overflow: "hidden",
    position: "relative",
    borderRadius: radius.pill,
  },
  buttonCompact: { position: "relative", alignItems: "center", justifyContent: "center", paddingVertical: 6, paddingHorizontal: 2, overflow: "hidden", borderRadius: radius.pill },
  text: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.white,
  },
  textCompact: { fontSize: 9, fontWeight: "800", color: colors.white },
  textNormal: { fontWeight: "500" },
  textMedium: { fontWeight: "600" },
});
