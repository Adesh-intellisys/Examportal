import React, { useEffect, useState } from "react";
import { Animated, Easing, StyleProp, Text, TextStyle } from "react-native";

type Props = { value: number; prefix?: string; suffix?: string; style?: StyleProp<TextStyle>; delay?: number };

export default function CountUp({ value, prefix = "", suffix = "", style, delay = 0 }: Props) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const a = new Animated.Value(0);
    const id = a.addListener(({ value: v }) => setShown(Math.round(v)));
    Animated.timing(a, {
      toValue: value,
      duration: 1100,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => a.removeListener(id);
  }, [value, delay]);

  return <Text style={style}>{prefix}{shown}{suffix}</Text>;
}