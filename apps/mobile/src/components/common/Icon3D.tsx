import React from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import Float from "./Float";

type Props = {
  icon: string;
  size?: number;
  tileSize?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

export default function Icon3D({
  icon,
  size = 20,
  tileSize = 36,
  radius = 11,
  style,
}: Props) {
  return (
    <Float distance={2} duration={2400} style={style}>
      <View
        style={[
          styles.tile,
          {
            width: tileSize,
            height: tileSize,
            borderRadius: radius,
          },
        ]}
      >
        <Text style={{ fontSize: size }} accessible={false}>{icon}</Text>
      </View>
    </Float>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    shadowColor: "#29245A",
    shadowOpacity: 0.18,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
    transform: [
      { perspective: 260 },
      { rotateX: "7deg" },
      { rotateY: "-8deg" },
    ],
  },
});
