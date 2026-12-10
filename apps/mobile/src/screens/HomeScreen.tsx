import React from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const colors = {
  background: "#FBFCF8",
  ink: "#172B2A",
  muted: "#687977",
  green: "#176B5B",
  lime: "#D9F078",
  line: "#E8EDE5",
  paleGreen: "#EDF3DF",
  white: "#FFFFFF",
};

export default function HomeScreen({ navigation }: any) {
  const goTo = (screen: string) => {
    navigation?.navigate?.(screen);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.brand}
            activeOpacity={0.8}
            onPress={() => goTo("Home")}
          >
            <View style={styles.brandMark}>
              <Text style={styles.brandLetter}>E</Text>
            </View>
            <Text style={styles.brandName}>examportal</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerButton}
            activeOpacity={0.8}
            onPress={() => goTo("Login")}
          >
            <Text style={styles.headerButtonText}>Log in</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.hero}>
          <View style={styles.eyebrow}>
            <View style={styles.eyebrowDot} />
            <Text style={styles.eyebrowText}>YOUR NEXT CHAPTER STARTS HERE</Text>
          </View>

          <Text style={styles.title}>
            Prepare with{"\n"}
            <Text style={styles.titleAccent}>confidence.</Text>
          </Text>

          <Text style={styles.description}>
            A smarter place to prepare for your exams. Practice, track your
            progress, and move closer to the result you’re working for.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            activeOpacity={0.85}
            onPress={() => goTo("Signup")}
          >
            <Text style={styles.primaryButtonText}>Start preparing</Text>
            <Text style={styles.primaryButtonArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginPrompt}
            activeOpacity={0.7}
            onPress={() => goTo("Login")}
          >
            <Text style={styles.loginPromptText}>
              I already have an account
            </Text>
          </TouchableOpacity>

          <View style={styles.note}>
            <View style={styles.checkCircle}>
              <Text style={styles.check}>✓</Text>
            </View>
            <Text style={styles.noteText}>
              Your preparation, organized in one place
            </Text>
          </View>
        </View>

        <View style={styles.previewArea}>
          <View style={styles.previewGlow} />

          <View style={[styles.floatingLabel, styles.labelTop]}>
            <Text style={styles.labelIcon}>✦</Text>
            <Text style={styles.labelText}>Small steps. Real progress.</Text>
          </View>

          <View style={styles.studyCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardKicker}>YOUR STUDY SPACE</Text>
              <View style={styles.liveDot} />
            </View>

            <View style={styles.progressRing}>
              <View style={styles.ringInner}>
                <Text style={styles.progressValue}>72%</Text>
                <Text style={styles.progressLabel}>PROGRESS</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.statsRow}>
              <View>
                <Text style={styles.statValue}>24</Text>
                <Text style={styles.statLabel}>Tests taken</Text>
              </View>
              <View style={styles.statDivider} />
              <View>
                <Text style={styles.statValue}>08</Text>
                <Text style={styles.statLabel}>Days to exam</Text>
              </View>
            </View>

            <View style={styles.nextStep}>
              <View style={styles.nextIcon}>
                <Text style={styles.nextIconText}>↗</Text>
              </View>
              <View style={styles.nextCopy}>
                <Text style={styles.nextTitle}>Keep your momentum</Text>
                <Text style={styles.nextDescription}>
                  Your next practice session is ready
                </Text>
              </View>
              <Text style={styles.nextArrow}>→</Text>
            </View>
          </View>

          <View style={[styles.floatingLabel, styles.labelBottom]}>
            <Text style={styles.labelIcon}>✦</Text>
            <Text style={styles.labelText}>One focused session at a time</Text>
          </View>
        </View>

        <View style={styles.features}>
          <Text style={styles.sectionEyebrow}>A CLEARER WAY TO PREPARE</Text>
          <Text style={styles.sectionTitle}>
            Everything you need to move forward.
          </Text>
          <Text style={styles.sectionDescription}>
            Make your study time count with tools that help you stay focused
            from your first practice session to exam day.
          </Text>

          <FeatureCard
            number="01"
            icon="✳"
            title="Practice with purpose"
            description="Prepare with focused tests and questions designed around your exam goals."
          />
          <FeatureCard
            number="02"
            icon="↗"
            title="Understand your progress"
            description="Review your results and spot the topics that deserve more attention."
          />
          <FeatureCard
            number="03"
            icon="◷"
            title="Stay on schedule"
            description="Keep your upcoming exams and study plans in one clear place."
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>examportal</Text>
          <Text style={styles.footerText}>
            Make your next step a confident one.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FeatureCard({
  number,
  icon,
  title,
  description,
}: {
  number: string;
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.featureCard}>
      <View style={styles.featureTop}>
        <View style={styles.featureIcon}>
          <Text style={styles.featureIconText}>{icon}</Text>
        </View>
        <Text style={styles.featureNumber}>{number}</Text>
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 22,
    paddingBottom: 24,
  },
  header: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.green,
  },
  brandLetter: {
    color: colors.white,
    fontSize: 17,
    fontWeight: "800",
  },
  brandName: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerButton: {
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  headerButtonText: {
    color: colors.green,
    fontSize: 13,
    fontWeight: "700",
  },
  hero: {
    paddingTop: 42,
  },
  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#82A93D",
  },
  eyebrowText: {
    color: colors.green,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.05,
  },
  title: {
    marginTop: 20,
    color: colors.ink,
    fontSize: 48,
    lineHeight: 52,
    fontWeight: "800",
    letterSpacing: -2,
  },
  titleAccent: {
    color: colors.green,
  },
  description: {
    marginTop: 15,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
  },
  primaryButton: {
    minHeight: 52,
    marginTop: 24,
    paddingHorizontal: 18,
    borderRadius: 9,
    backgroundColor: colors.green,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
  primaryButtonArrow: {
    color: colors.white,
    fontSize: 19,
  },
  loginPrompt: {
    alignSelf: "center",
    paddingVertical: 15,
  },
  loginPromptText: {
    color: "#53635F",
    fontSize: 12,
    fontWeight: "700",
  },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 4,
  },
  checkCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8F1D0",
  },
  check: {
    color: colors.green,
    fontSize: 11,
    fontWeight: "800",
  },
  noteText: {
    color: "#73817C",
    fontSize: 10,
  },
  previewArea: {
    minHeight: 365,
    marginTop: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  previewGlow: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#EDF3DC",
  },
  studyCard: {
    width: "91%",
    padding: 19,
    borderWidth: 1,
    borderColor: "#E5EBDD",
    borderRadius: 17,
    backgroundColor: colors.white,
    shadowColor: "#1B3B31",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardKicker: {
    color: "#798883",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#82A93D",
  },
  progressRing: {
    width: 136,
    height: 136,
    marginVertical: 20,
    alignSelf: "center",
    borderRadius: 68,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.green,
  },
  ringInner: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  progressValue: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -1,
  },
  progressLabel: {
    marginTop: 2,
    color: "#87948E",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
  },
  divider: {
    height: 1,
    backgroundColor: "#EDF0EB",
  },
  statsRow: {
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  statValue: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: "800",
  },
  statLabel: {
    marginTop: 3,
    color: "#82908A",
    fontSize: 9,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.line,
  },
  nextStep: {
    minHeight: 54,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: "#F3F6ED",
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  nextIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DFEAC5",
  },
  nextIconText: {
    color: colors.green,
    fontSize: 15,
    fontWeight: "800",
  },
  nextCopy: {
    flex: 1,
  },
  nextTitle: {
    color: colors.ink,
    fontSize: 10,
    fontWeight: "800",
  },
  nextDescription: {
    marginTop: 3,
    color: "#78857F",
    fontSize: 8,
  },
  nextArrow: {
    color: colors.green,
    fontSize: 16,
  },
  floatingLabel: {
    position: "absolute",
    zIndex: 2,
    paddingVertical: 10,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: "#EDF0E9",
    borderRadius: 9,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    shadowColor: "#1C3931",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  labelTop: {
    top: 6,
    right: 0,
  },
  labelBottom: {
    bottom: 4,
    left: 0,
  },
  labelIcon: {
    color: "#83A742",
    fontSize: 13,
  },
  labelText: {
    color: "#52625D",
    fontSize: 9,
    fontWeight: "700",
  },
  features: {
    paddingTop: 35,
  },
  sectionEyebrow: {
    color: colors.green,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  sectionTitle: {
    marginTop: 11,
    color: colors.ink,
    fontSize: 29,
    lineHeight: 35,
    fontWeight: "800",
    letterSpacing: -1,
  },
  sectionDescription: {
    marginTop: 11,
    marginBottom: 19,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
  },
  featureCard: {
    minHeight: 166,
    marginBottom: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  featureTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paleGreen,
  },
  featureIconText: {
    color: colors.green,
    fontSize: 18,
  },
  featureNumber: {
    color: "#A8B1AB",
    fontSize: 10,
    fontWeight: "800",
  },
  featureTitle: {
    marginTop: 15,
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800",
  },
  featureDescription: {
    marginTop: 7,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  footer: {
    paddingTop: 19,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  footerBrand: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800",
  },
  footerText: {
    marginTop: 6,
    color: "#83908A",
    fontSize: 10,
  },
});