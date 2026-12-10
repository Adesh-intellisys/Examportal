import React, { useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import Shine from "./Shine";
import { colors } from "../../theme/colors";
import { radius as radii, spacing } from "../../theme/spacing";

type Props = {
  children: React.ReactNode;
  color?: string;
  padding?: number;
  radius?: number;
  intensity?: number;
  shine?: boolean;
  onPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
};

/** Card with depth shadow that tilts in 3D and sinks when pressed. */
export default function Card3D({
  children,
  color = colors.surface,
  padding = spacing.lg,
  radius = radii.lg,
  intensity = 1,
  shine = false,
  onPress,
  containerStyle,
}: Props) {
  const press = useRef(new Animated.Value(0)).current;

  const animate = (toValue: number) =>
    Animated.spring(press, {
      toValue,
      friction: 7,
      tension: 130,
      useNativeDriver: Platform.OS !== "web",
    }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animate(1)}
      onPressOut={() => animate(0)}
      disabled={!onPress}
      style={containerStyle}
    >
      <Animated.View
        style={[
          styles.shadow,
          { backgroundColor: color, borderRadius: radius },
          {
            transform: [
              { perspective: 800 },
              {
                rotateX: press.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0deg", `${7 * intensity}deg`],
                }),
              },
              {
                rotateY: press.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0deg", `${-5 * intensity}deg`],
                }),
              },
              {
                scale: press.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 0.97],
                }),
              },
            ],
          },
        ]}
      >
        <View style={[styles.face, { borderRadius: radius, padding }]}>
          {children}
          {shine && <Shine delay={600} pause={3200} />}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.24,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  face: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
  },
});
