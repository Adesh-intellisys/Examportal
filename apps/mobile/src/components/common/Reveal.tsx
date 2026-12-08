import React, { useEffect, useRef } from "react";
import { Animated, Easing, Platform, StyleProp, ViewStyle } from "react-native";

type Props = {
  delay?: number;
  variant?: "up" | "pop" | "left";
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

/** Entrance animation: fade + slide up / pop / slide from left. */
export default function Reveal({ delay = 0, variant = "up", style, children }: Props) {
  const p = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(p, {
      toValue: 1,
      duration: variant === "pop" ? 480 : 650,
      delay,
      easing: variant === "pop" ? Easing.out(Easing.back(1.6)) : Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [p, delay, variant]);

  const transform =
    variant === "pop"
      ? [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }]
      : variant === "left"
      ? [{ translateX: p.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }]
      : [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [34, 0] }) }];

  return (
    <Animated.View
      style={[
        { flexGrow: 1 },
        style,
        { opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }), transform },
      ]}
    >
      {children}
    </Animated.View>
  );
}
