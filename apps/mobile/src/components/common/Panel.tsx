import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { ImageSourcePropType } from "react-native";
import HoverCard from "./HoverCard";
import Reveal from "./Reveal";
import Icon3D from "./Icon3D";
import Shine from "./Shine";
import { colors } from "../../theme/colors";

type Props = {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
  delay?: number;
  color?: string;
  icon?: string;
  iconImage?: ImageSourcePropType;
  flat?: boolean;
  minHeight?: number;
  normalWeight?: boolean;
  children?: React.ReactNode;
};

/** Standard dashboard card: animated entrance + hover lift + header row. */
export default function Panel({ title, subtitle, action, onAction, delay = 0, color, icon, iconImage, flat = false, minHeight, normalWeight = false, children }: Props) {
  return (
    <Reveal delay={delay}>
      <HoverCard color={color} padding={12} radius={17} flat={flat} style={[s.card, minHeight ? { minHeight } : null]}>
        <View style={s.head}>
          {iconImage ? (
            <Image source={iconImage} style={s.imageIcon} resizeMode="contain" accessibilityLabel={`${title} illustration`} />
          ) : icon ? (
            <Icon3D icon={icon} size={16} tileSize={28} radius={9} />
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={[s.title, normalWeight && s.normalWeight]}>{title}</Text>
            {subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}
          </View>
          {action ? (
            <Pressable
              accessibilityRole="button"
              onPress={onAction}
              style={({ pressed }) => [s.linkButton, pressed && s.linkButtonPressed]}
            >
              <Shine duration={2200} pause={1800} opacity={0.24} barWidth={30} />
              <Text style={[s.link, normalWeight && s.normalWeight]}>{action} →</Text>
            </Pressable>
          ) : null}
        </View>
        {children}
      </HoverCard>
    </Reveal>
  );
}

const s = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: "rgba(105,87,255,0.12)",
  },
  head: { flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 8 },
  imageIcon: { width: 28, height: 28, flexShrink: 0 },
  title: { fontSize: 16, fontWeight: "800", color: colors.text },
  normalWeight: { fontWeight: "400" },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  linkButton: { position: "relative", overflow: "hidden", borderRadius: 8 },
  linkButtonPressed: { transform: [{ scale: 0.96 }] },
  link: { paddingHorizontal: 4, paddingVertical: 3, fontSize: 13, fontWeight: "700", color: "#2F6FDE" },
});