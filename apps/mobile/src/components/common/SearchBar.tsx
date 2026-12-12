import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";

/**
 * Search bar (React Native / Expo web).
 * Same look as your current one (pill, 44px, #DCEBFF) but the icon is on the LEFT.
 * Location: apps/mobile/src/components/common/SearchBar.tsx
 */
type Props = {
  placeholder?: string;
  onSearch?: (query: string) => void;
};

export default function SearchBar({ placeholder = "Search exams, tests, topics...", onSearch }: Props) {
  const [value, setValue] = useState("");

  const submit = () => {
    const q = value.trim();
    if (q && onSearch) onSearch(q);
  };

  return (
    <View style={styles.wrap}>
      <TextInput
        value={value}
        onChangeText={setValue}
        onSubmitEditing={submit}
        placeholder={placeholder}
        placeholderTextColor="#58739B"
        returnKeyType="search"
        style={styles.input}
      />

      {/* icon sits on the LEFT (absolute, left: 7) */}
      <Pressable onPress={submit} accessibilityRole="button" accessibilityLabel="Search" style={styles.icon}>
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#5B3CF0" strokeWidth={2.4} strokeLinecap="round">
          <Circle cx={11} cy={11} r={7} />
          <Line x1={16.5} y1={16.5} x2={21} y2={21} />
        </Svg>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "relative", justifyContent: "center" },
  input: {
    height: 44,
    paddingLeft: 46, // room for the icon on the left (was paddingRight: 46)
    paddingRight: 12,
    fontSize: 13,
    color: "#102344",
    backgroundColor: "#DCEBFF",
    borderWidth: 1,
    borderColor: "#B9D8FF",
    borderRadius: 999,
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null),
  },
  icon: {
    position: "absolute",
    left: 7, // was right: 7
    top: 7,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    shadowColor: "#35438C",
    shadowOpacity: 0.14,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
});
