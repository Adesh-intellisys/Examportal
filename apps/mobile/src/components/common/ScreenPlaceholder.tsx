import React, { useEffect, useRef } from "react";
import { Animated, Easing, Platform, ScrollView, StyleSheet, Text } from "react-native";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";

type Props = {
  icon: string;
  title: string;
  description: string;
};

export default function ScreenPlaceholder({ icon, title, description }: Props) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 550,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [progress]);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View
        style={[
          styles.card,
          {
            opacity: progress,
            transform: [
              {
                scale: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.9, 1],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.text}>{description}</Text>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg },
  card: {
    alignItems: "center",
    padding: spacing.xxl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  icon: { fontSize: 48, marginBottom: spacing.md },
  title: { ...typography.title, color: colors.text, textAlign: "center" },
  text: {
    ...typography.body,
    marginTop: spacing.sm,
    color: colors.muted,
    textAlign: "center",
  },
});
