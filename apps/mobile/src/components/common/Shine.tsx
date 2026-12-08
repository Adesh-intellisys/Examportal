import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";

type Props = {
  duration?: number;
  pause?: number;
  delay?: number;
  barWidth?: number;
  opacity?: number;
};

/** A light bar that sweeps across its parent. Parent needs overflow: "hidden". */
export default function Shine({
  duration = 1600,
  pause = 2400,
  delay = 0,
  barWidth = 36,
  opacity = 0.35,
}: Props) {
  const [width, setWidth] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!width) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(progress, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.delay(pause),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [width, delay, duration, pause, progress]);

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <Animated.View
        style={[
          styles.bar,
          {
            width: barWidth,
            backgroundColor: `rgba(255,255,255,${opacity})`,
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-barWidth * 2, width + barWidth],
                }),
              },
              { rotate: "20deg" },
            ],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    top: -40,
    bottom: -40,
  },
});
