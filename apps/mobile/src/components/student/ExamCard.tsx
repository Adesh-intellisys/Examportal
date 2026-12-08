import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, Platform, StyleSheet, Text, View } from "react-native";
import PrimaryButton from "../common/PrimaryButton";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import Icon3D from "../common/Icon3D";

type Props = {
  icon: string;
  title: string;
  subtitle: string;
  tint: string;
  buttonColor: string;
  index?: number;
  onPress?: () => void;
  image?: string;
  compact?: boolean;
};

export default function ExamCard({
  icon,
  title,
  subtitle,
  tint,
  buttonColor,
  index = 0,
  onPress,
  image,
  compact = false,
}: Props) {
  const progress = useRef(new Animated.Value(0)).current;
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 500,
      delay: 200 + index * 120,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [progress, index]);

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: tint,
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [24, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={[styles.art, compact && styles.artCompact]}>
        {image && !imageFailed ? (
          <Image source={{ uri: image }} style={styles.artImage} resizeMode="contain" onError={() => setImageFailed(true)} />
        ) : (
          <Text style={styles.artFallback}>{icon}</Text>
        )}
        <Icon3D icon={icon} size={19} tileSize={38} radius={19} style={styles.examBadge} />
      </View>

      <View style={styles.info}>
        <Text style={styles.title}>{title}</Text>
        <Text style={[styles.subtitle, compact && styles.subtitleCompact]} numberOfLines={2}>{subtitle}</Text>
        <PrimaryButton title="Start Now →" color={buttonColor} hoverColor="#123A8C" textWeight="normal" fullWidth compact={compact} onPress={onPress} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    minHeight: 232,
    paddingBottom: spacing.sm,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.9)",
    shadowColor: "#29245A",
    shadowOpacity: 0.12,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  art: {
    position: "relative",
    width: "100%",
    height: 112,
    marginBottom: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,.62)",
  },
  artCompact: { height: 82, marginBottom: 5 },
  examBadge: { position: "absolute", bottom: -16, left: 10, zIndex: 2 },
  artImage: { width: "100%", height: "100%" },
  artFallback: { fontSize: 32 },
  info: { width: "100%", alignItems: "center", gap: 4, paddingHorizontal: spacing.sm },
  title: { fontSize: 15, fontWeight: "400", color: colors.text },
  subtitle: { width: "100%", minHeight: 24, marginBottom: 2, fontSize: 10, lineHeight: 12, textAlign: "center", color: colors.muted },
  subtitleCompact: { minHeight: 22, fontSize: 9, lineHeight: 12 },
});
