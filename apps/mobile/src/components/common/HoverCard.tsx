import React, { useRef } from "react";
import { Animated, Platform, Pressable, StyleProp, ViewStyle } from "react-native";
import { colors } from "../../theme/colors";

type Props = {
  children: React.ReactNode;
  color?: string;
  padding?: number;
  radius?: number;
  flat?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const shadow = Platform.select({
  ios: { shadowColor: "#3c2864", shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  android: { elevation: 3 },
  default: { boxShadow: "0 6px 20px rgba(60,40,100,0.10)" } as any,
});

/** Card that lifts on hover (web) and on press (mobile). */
export default function HoverCard({
  children,
  color = colors.surface,
  padding = 16,
  radius = 18,
  flat = false,
  onPress,
  style,
}: Props) {
  const v = useRef(new Animated.Value(0)).current;
  const to = (t: number) =>
    Animated.spring(v, { toValue: t, friction: 7, tension: 150, useNativeDriver: Platform.OS !== "web" }).start();

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={flat ? undefined : () => to(1)}
      onHoverOut={flat ? undefined : () => to(0)}
      onPressIn={flat ? undefined : () => to(1)}
      onPressOut={flat ? undefined : () => to(0)}
      style={{ flexGrow: 1 }}
    >
      <Animated.View
        style={[
          { flexGrow: 1, backgroundColor: color, borderRadius: radius, padding },
          shadow as object,
          !flat && {
            transform: [
              { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) },
              { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] }) },
            ],
          },
          style,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
