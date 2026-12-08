import React from "react";
import { View } from "react-native";
import { useLayout } from "../../hooks/useLayout";

/** Responsive row: 1 column on phones, wraps into 2-3 columns on bigger screens. */
export function Row({ children, gap = 16 }: { children: React.ReactNode; gap?: number }) {
  const { cols } = useLayout();
  return (
    <View style={{ flexDirection: cols === 1 ? "column" : "row", flexWrap: "wrap", gap }}>
      {children}
    </View>
  );
}

export function Col({ span = 1, children }: { span?: number; children: React.ReactNode }) {
  const { cols } = useLayout();
  if (cols === 1) return <View>{children}</View>;
  return (
    <View style={{ flexGrow: span, flexBasis: 0, minWidth: cols === 2 ? 300 : 280 }}>
      {children}
    </View>
  );
}