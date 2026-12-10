import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  Animated,
  Easing,
  Platform,
  StatusBar,
  useWindowDimensions,
  StyleProp,
  ViewStyle,
  LayoutChangeEvent,
  type ScrollViewInstance,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onSignUp: () => void;
  onScanCode?: () => void;
  onSelectExam?: (exam: string) => void;
}

const NATIVE = Platform.OS !== 'web';

/* ───────────── COLOR SYSTEM ─────────────
   Midnight indigo = trust, violet = brand,
   coral/amber = action, mint = success       */
const COLORS = {
  midnight: '#0B1026',
  indigo: '#1E1B5E',
  violet: '#6D4AFF',
  lavender: '#B9A7FF',
  coral: '#FF6B6B',
  amber: '#FFB443',
  mint: '#2DD4BF',
  sky: '#38BDF8',
  white: '#FFFFFF',
  surface: '#F7F7FF',
  tint: '#EFEBFF',
  text: '#15183A',
  muted: '#626A8A',
  softWhite: '#D5D8F5',
};

const ROTATING_WORDS = ['Succeed', 'Achieve', 'Shine', 'Excel'];

const exams = [
  { icon: '⚛️', title: 'JEE Main & Advanced', subtitle: 'Engineering Entrance', colors: ['#6D4AFF', '#4F8BFF'] },
  { icon: '🩺', title: 'NEET UG', subtitle: 'Medical Entrance', colors: ['#0EA77A', '#2DD4BF'] },
  { icon: '🧪', title: 'CET / MHT-CET', subtitle: 'State Level Entrance', colors: ['#F97316', '#FFB443'] },
  { icon: '🌍', title: 'FMGE', subtitle: 'Foreign Medical Graduate', colors: ['#DB2777', '#FF6B9D'] },
  { icon: '📖', title: 'Other Exams', subtitle: 'Explore opportunities', colors: ['#0369A1', '#38BDF8'] },
] as const;

const features = [
  { icon: '📚', title: 'Expert Content', description: 'Learn important concepts', colors: ['#6D4AFF', '#9F7AFF'] },
  { icon: '🎯', title: 'Smart Practice', description: 'Practice topic by topic', colors: ['#0EA77A', '#2DD4BF'] },
  { icon: '📈', title: 'Performance Analysis', description: 'Understand your progress', colors: ['#F97316', '#FFB443'] },
  { icon: '🌐', title: 'Learn Anywhere', description: 'Study on your devices', colors: ['#0369A1', '#38BDF8'] },
] as const;

const steps = [
  { number: '1', title: 'Pick your exam', text: 'Choose the path that matches your goal.' },
  { number: '2', title: 'Practice daily', text: 'Work through topics at your own pace.' },
  { number: '3', title: 'Track & improve', text: 'Review your results and fix weak areas.' },
];

/* ───────────── ANIMATION HELPERS ───────────── */

// Endless back-and-forth value between 0 and 1
const useLoop = (duration: number, delay = 0) => {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const config = { duration, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE };
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, { ...config, toValue: 1 }),
        Animated.timing(value, { ...config, toValue: 0 }),
      ]),
    );
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [value, duration, delay]);

  return value;
};

// Staggered animation that plays when a section scrolls into view
const useReveal = (
  count: number,
  scrollY: React.MutableRefObject<number>,
  viewportHeight: number,
) => {
  const anims = useRef(Array.from({ length: count }, () => new Animated.Value(0))).current;
  const sectionY = useRef(Number.MAX_SAFE_INTEGER);
  const done = useRef(false);

  const check = () => {
    if (done.current || scrollY.current + viewportHeight < sectionY.current + 80) return;
    done.current = true;
    Animated.stagger(
      120,
      anims.map((a) =>
        Animated.spring(a, { toValue: 1, friction: 7, tension: 45, useNativeDriver: NATIVE }),
      ),
    ).start();
  };

  const onLayout = (e: LayoutChangeEvent) => {
    sectionY.current = e.nativeEvent.layout.y;
    check();
  };

  return { anims, check, onLayout };
};

const riseIn = (value: Animated.Value, distance = 30) => ({
  opacity: value,
  transform: [
    { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) },
    { scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) },
  ],
});

// Button/card that springs down when pressed
const Bouncy: React.FC<{
  onPress?: () => void;
  label?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}> = ({ onPress, label, style, children }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const springTo = (toValue: number) =>
    Animated.spring(scale, { toValue, friction: 4, tension: 120, useNativeDriver: NATIVE }).start();

  return (
    <Animated.View style={[style, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => springTo(0.97)}
        onPressOut={() => springTo(1)}
        onHoverIn={() => springTo(1.04)}
        onHoverOut={() => springTo(1)}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={label}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
};

// Headline word that changes every few seconds
const RotatingWord: React.FC<{ size: number }> = ({ size }) => {
  const [index, setIndex] = useState(0);
  const anim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const timer = setInterval(() => {
      Animated.timing(anim, { toValue: 0, duration: 280, useNativeDriver: NATIVE }).start(
        ({ finished }) => {
          if (!finished) return;
          setIndex((i) => (i + 1) % ROTATING_WORDS.length);
          Animated.spring(anim, { toValue: 1, friction: 6, useNativeDriver: NATIVE }).start();
        },
      );
    }, 2400);
    return () => {
      clearInterval(timer);
      anim.stopAnimation();
    };
  }, [anim]);

  return (
    <Animated.Text
      style={[
        styles.rotatingWord,
        { fontSize: size, lineHeight: size * 1.25 },
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
        },
      ]}
    >
      {ROTATING_WORDS[index]} ✨
    </Animated.Text>
  );
};

const SectionHeading: React.FC<{ eyebrow: string; title: string; text?: string }> = ({
  eyebrow,
  title,
  text,
}) => (
  <View style={styles.sectionHeading}>
    <View style={styles.eyebrowPill}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
    </View>
    <Text style={styles.sectionTitle}>{title}</Text>
    {text ? <Text style={styles.sectionDescription}>{text}</Text> : null}
  </View>
);

/* ───────────── SCREEN ───────────── */

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onGetStarted,
  onLogin,
  onSignUp,
  onScanCode,
  onSelectExam,
}) => {
  const { width, height } = useWindowDimensions();
  const isDesktop = width >= 800;
  const heroTitleSize = isDesktop ? 56 : 36;

  const scrollRef = useRef<ScrollViewInstance>(null);
  const scrollY = useRef(0);
  const scrollAnim = useRef(new Animated.Value(0)).current;
  const [contentHeight, setContentHeight] = useState(0);
  const [showTop, setShowTop] = useState(false);

  // Hero entrance: header, badge, title, text, button, chips, visual
  const intro = useRef(Array.from({ length: 7 }, () => new Animated.Value(0))).current;
  const spin = useRef(new Animated.Value(0)).current;
  const shimmer = useRef(new Animated.Value(0)).current;

  const floatA = useLoop(2200);
  const floatB = useLoop(2600, 400);
  const floatC = useLoop(3000, 800);
  const glow = useLoop(1500);
  const drift = useLoop(6000);

  const examReveal = useReveal(exams.length, scrollY, height);
  const featureReveal = useReveal(features.length, scrollY, height);
  const stepReveal = useReveal(steps.length, scrollY, height);
  const ctaReveal = useReveal(1, scrollY, height);

  useEffect(() => {
    const entrance = Animated.stagger(
      130,
      intro.map((a) =>
        Animated.spring(a, { toValue: 1, friction: 8, tension: 40, useNativeDriver: NATIVE }),
      ),
    );
    const rotation = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 14000,
        easing: Easing.linear,
        useNativeDriver: NATIVE,
      }),
    );
    const shine = Animated.loop(
      Animated.sequence([
        Animated.delay(1200),
        Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: NATIVE }),
        Animated.timing(shimmer, { toValue: 0, duration: 0, useNativeDriver: NATIVE }),
      ]),
    );

    entrance.start();
    rotation.start();
    shine.start();

    return () => {
      entrance.stop();
      rotation.stop();
      shine.stop();
    };
  }, [intro, spin, shimmer]);

  const floating = (v: Animated.Value, distance: number) => ({
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, distance] }) }],
  });

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const maxScroll = Math.max(contentHeight - height, 1);
  const orbitSize = isDesktop ? 410 : 280;
  const circleSize = isDesktop ? 360 : 250;
  const photo = isDesktop ? { width: 285, height: 350 } : { width: 200, height: 245 };

  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { y: scrollAnim } } }], {
    useNativeDriver: NATIVE,
    listener: (e: any) => {
      scrollY.current = e.nativeEvent.contentOffset.y;
      setShowTop(scrollY.current > 500);
      examReveal.check();
      featureReveal.check();
      stepReveal.check();
      ctaReveal.check();
    },
  });

  return (
    <View style={styles.page}>
      <StatusBar barStyle="light-content" />

      <Animated.ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onContentSizeChange={(_: number, h: number) => setContentHeight(h)}
      >
        {/* ───── HERO ───── */}
        <LinearGradient
          colors={[COLORS.midnight, COLORS.indigo, '#4C2A9E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          {/* Drifting background glows */}
          <Animated.View
            style={[
              styles.blob,
              styles.blobCoral,
              { transform: [{ translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [0, 60] }) }] },
            ]}
          />
          <Animated.View style={[styles.blob, styles.blobMint, floating(drift, -70)]} />

          {/* Header */}
          <Animated.View
            style={[styles.header, isDesktop && styles.desktopSide, riseIn(intro[0], -20)]}
          >
            <Pressable onPress={onGetStarted} style={styles.row} accessibilityLabel="Examportal home">
              <LinearGradient colors={[COLORS.violet, COLORS.coral]} style={styles.logoMark}>
                <Text style={styles.logoIcon}>🎓</Text>
              </LinearGradient>
              <Text style={styles.logoText}>
                Exam<Text style={styles.logoAccent}>portal</Text>
              </Text>
            </Pressable>

            <View style={styles.row}>
              {onScanCode ? (
                <Pressable onPress={onScanCode} style={styles.loginButton} accessibilityRole="button" accessibilityLabel="Scan QR code">
                  <Text style={styles.loginText}>Scan</Text>
                </Pressable>
              ) : null}
              <Pressable onPress={onLogin} style={styles.loginButton} accessibilityRole="button">
                <Text style={styles.loginText}>Login</Text>
              </Pressable>
              <Bouncy onPress={onSignUp}>
                <View style={styles.signupButton}>
                  <Text style={styles.signupText}>Sign Up</Text>
                </View>
              </Bouncy>
            </View>
          </Animated.View>

          <View style={[styles.heroLayout, isDesktop && styles.desktopHeroLayout]}>
            {/* Hero text */}
            <View style={isDesktop ? styles.desktopHeroContent : styles.heroContent}>
              <Animated.View style={[styles.badge, riseIn(intro[1])]}>
                <Text style={styles.badgeText}>🚀 Your Dream • Our Mission</Text>
              </Animated.View>

              <Animated.View style={riseIn(intro[2])}>
                <Text
                  style={[styles.heroTitle, { fontSize: heroTitleSize, lineHeight: heroTitleSize * 1.2 }]}
                >
                  Prepare Today,{'\n'}Tomorrow You
                </Text>
                <RotatingWord size={heroTitleSize + 4} />
              </Animated.View>

              <Animated.Text style={[styles.heroDescription, riseIn(intro[3])]}>
                Your one-stop platform for JEE, NEET, CET and more. Learn, practice, test and
                improve, all in one place.
              </Animated.Text>

              <Animated.View style={[styles.ctaRow, riseIn(intro[4])]}>
                <Bouncy onPress={onGetStarted} label="Get Started" style={styles.ctaItem}>
                  <LinearGradient
                    colors={[COLORS.coral, '#FF8E53', COLORS.amber]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.primaryButton}
                  >
                    <Animated.View
                      pointerEvents="none"
                      style={[
                        styles.shimmer,
                        {
                          transform: [
                            { translateX: shimmer.interpolate({ inputRange: [0, 1], outputRange: [-80, 260] }) },
                            { rotate: '20deg' },
                          ],
                        },
                      ]}
                    />
                    <Text style={styles.primaryText}>Get Started</Text>
                    <Animated.Text
                      style={[
                        styles.arrow,
                        { transform: [{ translateX: glow.interpolate({ inputRange: [0, 1], outputRange: [0, 6] }) }] },
                      ]}
                    >
                      →
                    </Animated.Text>
                  </LinearGradient>
                </Bouncy>

                <Bouncy onPress={onLogin} style={styles.ctaItem}>
                  <View style={styles.ghostButton}>
                    <Text style={styles.primaryText}>I have an account</Text>
                  </View>
                </Bouncy>
              </Animated.View>

              <Animated.View style={[styles.chipRow, riseIn(intro[5])]}>
                {['📖 Expert Content', '🎯 Smart Practice', '📊 Detailed Analysis'].map((chip) => (
                  <View key={chip} style={styles.chip}>
                    <Text style={styles.chipText}>{chip}</Text>
                  </View>
                ))}
              </Animated.View>
            </View>

            {/* Hero visual with parallax */}
            <Animated.View
              style={[
                styles.visual,
                isDesktop && styles.desktopVisual,
                {
                  opacity: intro[6],
                  transform: [
                    {
                      translateY: scrollAnim.interpolate({
                        inputRange: [0, 500],
                        outputRange: [0, 70],
                        extrapolate: 'clamp',
                      }),
                    },
                    { scale: intro[6].interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
                  ],
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.glowCircle,
                  {
                    width: circleSize,
                    height: circleSize,
                    borderRadius: circleSize / 2,
                    opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.55] }),
                    transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.08] }) }],
                  },
                ]}
              />

              <Animated.View
                style={[
                  styles.orbit,
                  { width: orbitSize, height: orbitSize, borderRadius: orbitSize / 2, transform: [{ rotate }] },
                ]}
              >
                <View style={[styles.orbitDot, styles.orbitDotTop]} />
                <View style={[styles.orbitDot, styles.orbitDotBottom]} />
              </Animated.View>

              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=900&auto=format&fit=crop&q=80',
                }}
                style={[styles.photo, photo, { borderRadius: photo.width / 2 }]}
                resizeMode="cover"
                accessibilityLabel="Student studying for examinations"
              />

              <Animated.View style={[styles.floatCard, styles.floatTopLeft, floating(floatA, 12)]}>
                <Text style={styles.floatEmoji}>🏆</Text>
                <Text style={styles.floatText}>Aim High</Text>
              </Animated.View>

              <Animated.View style={[styles.floatCard, styles.floatTopRight, floating(floatB, -12)]}>
                <Text style={styles.floatEmoji}>💡</Text>
                <Text style={styles.floatText}>Big Dreams</Text>
              </Animated.View>

              <Animated.View style={[styles.floatCard, styles.floatBottom, floating(floatC, 10)]}>
                <Text style={styles.floatEmoji}>✅</Text>
                <Text style={styles.floatText}>Study • Test • Improve</Text>
              </Animated.View>
            </Animated.View>
          </View>
        </LinearGradient>

        {/* ───── EXAMS ───── */}
        <View style={styles.section} onLayout={examReveal.onLayout}>
          <SectionHeading
            eyebrow="OUR EXAMINATIONS"
            title="Choose Your Path"
            text="Select your examination and start preparing for your goals."
          />
          <View style={styles.grid}>
            {exams.map((exam, i) => (
              <Animated.View
                key={exam.title}
                style={[styles.examWrap, isDesktop && styles.desktopExamWrap, riseIn(examReveal.anims[i], 45)]}
              >
                <Bouncy onPress={() => onSelectExam?.(exam.title)} label={exam.title}>
                  <LinearGradient
                    colors={exam.colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.examCard}
                  >
                    <View style={styles.examBubble} />
                    <View style={styles.examIconBox}>
                      <Text style={styles.examIcon}>{exam.icon}</Text>
                    </View>
                    <View>
                      <Text style={styles.examTitle}>{exam.title}</Text>
                      <Text style={styles.examSubtitle}>{exam.subtitle}</Text>
                    </View>
                    <Text style={styles.examLink}>Explore →</Text>
                  </LinearGradient>
                </Bouncy>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* ───── FEATURES ───── */}
        <View style={[styles.section, styles.tintSection]} onLayout={featureReveal.onLayout}>
          <SectionHeading eyebrow="WHY CHOOSE US" title="Your Success, Our Priority" />
          <View style={styles.grid}>
            {features.map((f, i) => (
              <Animated.View
                key={f.title}
                style={[styles.featureWrap, isDesktop && styles.desktopFeatureWrap, riseIn(featureReveal.anims[i])]}
              >
                <Bouncy>
                  <View
                    style={[
                      styles.featureCard,
                      {
                        backgroundColor: `${f.colors[0]}12`,
                        borderColor: `${f.colors[0]}30`,
                      },
                    ]}
                  >
                    <LinearGradient colors={f.colors} style={styles.featureIconBox}>
                      <Text style={styles.featureIcon}>{f.icon}</Text>
                    </LinearGradient>
                    <Text style={[styles.featureTitle, { color: f.colors[0] }]}>{f.title}</Text>
                    <Text style={styles.featureText}>{f.description}</Text>
                  </View>
                </Bouncy>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* ───── HOW IT WORKS ───── */}
        <View style={styles.section} onLayout={stepReveal.onLayout}>
          <SectionHeading eyebrow="HOW IT WORKS" title="Three Simple Steps" />
          <View style={styles.stepList}>
            {steps.map((s, i) => (
              <Animated.View
                key={s.number}
                style={[
                  {
                    opacity: stepReveal.anims[i],
                    transform: [
                      { translateX: stepReveal.anims[i].interpolate({ inputRange: [0, 1], outputRange: [-60, 0] }) },
                    ],
                  },
                ]}
              >
                <Bouncy style={styles.stepCard}>
                  <LinearGradient colors={[COLORS.violet, COLORS.coral]} style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{s.number}</Text>
                  </LinearGradient>
                  <View style={styles.flex}>
                    <Text style={styles.stepTitle}>{s.title}</Text>
                    <Text style={styles.stepText}>{s.text}</Text>
                  </View>
                </Bouncy>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* ───── CALL TO ACTION ───── */}
        <View style={styles.ctaSection} onLayout={ctaReveal.onLayout}>
          <Animated.View style={[styles.ctaWrap, riseIn(ctaReveal.anims[0], 50)]}>
            <LinearGradient
              colors={[COLORS.violet, '#9B4DFF', COLORS.coral]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaCard}
            >
              <Animated.Text style={[styles.rocket, floating(floatA, -10)]}>🚀</Animated.Text>
              <Text style={styles.ctaTitle}>Start Your Journey to Success</Text>
              <Text style={styles.ctaText}>
                Build confidence with structured learning, practice tests and performance insights.
              </Text>
              <Bouncy onPress={onSignUp}>
                <View style={styles.whiteButton}>
                  <Text style={styles.whiteButtonText}>Create Free Account →</Text>
                </View>
              </Bouncy>
            </LinearGradient>
          </Animated.View>
        </View>

        {/* ───── FOOTER ───── */}
        <LinearGradient colors={[COLORS.midnight, '#15124A']} style={styles.footer}>
          <View style={[styles.footerColumns, isDesktop && styles.footerColumnsDesktop]}>
            <View style={[styles.footerColumn, isDesktop && styles.footerColumnDesktop]}>
              <Text style={styles.logoText}>
                Exam<Text style={styles.logoAccent}>portal</Text>
              </Text>
              <Text style={styles.footerMotto}>Learn • Practice • Succeed</Text>
              <Text style={styles.footerText}>
                Your trusted platform for exam preparation, practice, and academic success.
              </Text>
              <View style={styles.socialRow}>
                {['f', 'IG', 'in', 'X', 'YT'].map((s) => (
                  <View key={s} style={styles.social} accessible accessibilityLabel={`${s} social link`}>
                    <Text style={styles.socialText}>{s}</Text>
                  </View>
                ))}
              </View>
            </View>

            {[
              { heading: 'Quick Links', links: ['Home', 'Explore Exams', 'Practice', 'Dashboard', 'About Us'] },
              { heading: 'Support', links: ['Help Center', 'FAQs', 'Contact Us', 'Privacy Policy', 'Terms & Conditions'] },
            ].map((column) => (
              <View key={column.heading} style={[styles.footerColumn, isDesktop && styles.footerColumnDesktop]}>
                <Text style={styles.footerHeading}>{column.heading}</Text>
                <LinearGradient
                  colors={[COLORS.coral, COLORS.amber]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.footerAccent}
                />
                {column.links.map((link) => (
                  <Pressable
                    key={link}
                    onPress={link === 'Dashboard' ? onLogin : link === 'Contact Us' ? onSignUp : onGetStarted}
                    style={({ pressed }) => [styles.footerLink, pressed && styles.footerLinkPressed]}
                  >
                    <Text style={styles.footerLinkText}>{link}</Text>
                    <Text style={styles.footerChevron}>›</Text>
                  </Pressable>
                ))}
              </View>
            ))}
          </View>
          <Text style={styles.copyright}>© 2026 Examportal. All rights reserved.</Text>
        </LinearGradient>
      </Animated.ScrollView>

      {/* Scroll progress bar */}
      <View style={styles.progressTrack} pointerEvents="none">
        <Animated.View
          style={[
            styles.progressBar,
            {
              transform: [
                {
                  translateX: scrollAnim.interpolate({
                    inputRange: [0, maxScroll],
                    outputRange: [-width, 0],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            },
          ]}
        />
      </View>

      {/* Back to top */}
      {showTop && (
        <Bouncy
          style={styles.topButton}
          label="Back to top"
          onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
        >
          <LinearGradient colors={[COLORS.violet, COLORS.coral]} style={styles.topButtonInner}>
            <Text style={styles.topButtonText}>↑</Text>
          </LinearGradient>
        </Bouncy>
      )}
    </View>
  );
};

const shadow = {
  shadowColor: '#2A2470',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.14,
  shadowRadius: 16,
  elevation: 5,
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  page: { flex: 1, backgroundColor: COLORS.surface },

  hero: { paddingBottom: 60, overflow: 'hidden' },
  blob: { position: 'absolute', borderRadius: 200 },
  blobCoral: { width: 260, height: 260, top: -80, left: -90, backgroundColor: 'rgba(255,107,107,0.18)' },
  blobMint: { width: 300, height: 300, bottom: -60, right: -120, backgroundColor: 'rgba(45,212,191,0.16)' },

  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.select({ ios: 54, android: (StatusBar.currentHeight ?? 24) + 12, default: 18 }),
    paddingBottom: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  desktopSide: { paddingHorizontal: '6%' },
  logoMark: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  logoIcon: { fontSize: 21 },
  logoText: { color: COLORS.white, fontSize: 22, fontWeight: '900' },
  logoAccent: { color: COLORS.lavender },
  loginButton: { paddingHorizontal: 12, paddingVertical: 10, marginRight: 4 },
  loginText: { color: COLORS.white, fontSize: 14, fontWeight: '600' },
  signupButton: { backgroundColor: COLORS.white, borderRadius: 22, paddingHorizontal: 17, paddingVertical: 10 },
  signupText: { color: COLORS.indigo, fontSize: 14, fontWeight: '800' },

  heroLayout: { paddingHorizontal: 22 },
  desktopHeroLayout: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: '6%', paddingTop: 30 },
  heroContent: { width: '100%', paddingTop: 24 },
  desktopHeroContent: { width: '55%', paddingRight: 30 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(185,167,255,0.5)',
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 20,
  },
  badgeText: { color: COLORS.lavender, fontSize: 12, fontWeight: '700' },
  heroTitle: { color: COLORS.white, fontWeight: '900' },
  rotatingWord: { color: COLORS.amber, fontWeight: '900', marginBottom: 16 },
  heroDescription: { color: COLORS.softWhite, fontSize: 16, lineHeight: 26, marginBottom: 24, maxWidth: 540 },

  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  ctaItem: { marginRight: 12, marginBottom: 12 },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 28,
    borderRadius: 28,
    overflow: 'hidden',
  },
  shimmer: { position: 'absolute', left: 0, top: -20, width: 34, height: 100, backgroundColor: 'rgba(255,255,255,0.3)' },
  primaryText: { color: COLORS.white, fontSize: 15, fontWeight: '800' },
  arrow: { color: COLORS.white, fontSize: 20, fontWeight: '800', marginLeft: 10 },
  ghostButton: {
    minHeight: 52,
    paddingHorizontal: 22,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  chip: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, paddingHorizontal: 11, paddingVertical: 7, marginRight: 8, marginBottom: 8 },
  chipText: { color: COLORS.softWhite, fontSize: 11, fontWeight: '600' },

  visual: { width: '100%', height: 360, marginTop: 20, alignItems: 'center', justifyContent: 'center' },
  desktopVisual: { width: '45%', height: 520, marginTop: 0 },
  glowCircle: { position: 'absolute', backgroundColor: COLORS.violet },
  orbit: { position: 'absolute', borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(185,167,255,0.6)' },
  orbitDot: { position: 'absolute', width: 16, height: 16, borderRadius: 8, alignSelf: 'center' },
  orbitDotTop: { top: -9, backgroundColor: COLORS.amber },
  orbitDotBottom: { bottom: -9, backgroundColor: COLORS.mint },
  photo: { borderWidth: 5, borderColor: 'rgba(255,255,255,0.85)' },
  floatCard: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...shadow,
  },
  floatTopLeft: { top: 30, left: 0 },
  floatTopRight: { top: 75, right: 0 },
  floatBottom: { bottom: 14 },
  floatEmoji: { fontSize: 18, marginRight: 7 },
  floatText: { color: COLORS.text, fontSize: 12, fontWeight: '800' },

  section: { paddingHorizontal: 18, paddingVertical: 48, backgroundColor: COLORS.surface },
  tintSection: { backgroundColor: COLORS.tint },
  sectionHeading: { alignItems: 'center', marginBottom: 28 },
  eyebrowPill: { backgroundColor: 'rgba(109,74,255,0.12)', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 6, marginBottom: 12 },
  eyebrow: { color: COLORS.violet, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 },
  sectionTitle: { color: COLORS.text, fontSize: 28, fontWeight: '900', textAlign: 'center', marginBottom: 10 },
  sectionDescription: { color: COLORS.muted, fontSize: 14, lineHeight: 22, textAlign: 'center', maxWidth: 460 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: 1250, alignSelf: 'center' },

  examWrap: { width: '50%', padding: 6 },
  desktopExamWrap: { width: '20%' },
  examCard: { minHeight: 200, borderRadius: 24, padding: 16, justifyContent: 'space-between', overflow: 'hidden' },
  examBubble: { position: 'absolute', width: 110, height: 110, borderRadius: 55, top: -35, right: -30, backgroundColor: 'rgba(255,255,255,0.18)' },
  examIconBox: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  examIcon: { fontSize: 26 },
  examTitle: { color: COLORS.white, fontSize: 15, fontWeight: '900', marginBottom: 5 },
  examSubtitle: { color: 'rgba(255,255,255,0.9)', fontSize: 12 },
  examLink: { color: COLORS.white, fontSize: 13, fontWeight: '800', marginTop: 14 },

  featureWrap: { width: '50%', maxWidth: 300, padding: 6 },
  desktopFeatureWrap: { width: '25%' },
  featureCard: { minHeight: 180, backgroundColor: COLORS.white, borderRadius: 22, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 24, alignItems: 'center', ...shadow },
  featureIconBox: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  featureIcon: { fontSize: 25 },
  featureTitle: { color: COLORS.text, fontSize: 14, fontWeight: '800', textAlign: 'center', marginBottom: 7 },
  featureText: { color: COLORS.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },

  stepList: { width: '100%', maxWidth: 620, alignSelf: 'center' },
  stepCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 20, padding: 16, marginBottom: 14, ...shadow },
  stepNumber: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  stepNumberText: { color: COLORS.white, fontSize: 19, fontWeight: '900' },
  stepTitle: { color: COLORS.text, fontSize: 15, fontWeight: '800', marginBottom: 4 },
  stepText: { color: COLORS.muted, fontSize: 13, lineHeight: 19 },

  ctaSection: { paddingHorizontal: 18, paddingBottom: 48, backgroundColor: COLORS.surface },
  ctaWrap: { width: '100%', maxWidth: 900, alignSelf: 'center' },
  ctaCard: { borderRadius: 28, paddingHorizontal: 22, paddingVertical: 36, alignItems: 'center' },
  rocket: { fontSize: 44, marginBottom: 10 },
  ctaTitle: { color: COLORS.white, fontSize: 26, lineHeight: 34, fontWeight: '900', textAlign: 'center', marginBottom: 10 },
  ctaText: { color: COLORS.white, fontSize: 14, lineHeight: 22, textAlign: 'center', maxWidth: 460, marginBottom: 22 },
  whiteButton: { backgroundColor: COLORS.white, borderRadius: 28, paddingHorizontal: 24, paddingVertical: 14 },
  whiteButtonText: { color: COLORS.violet, fontSize: 14, fontWeight: '900' },

  footer: { paddingHorizontal: 24, paddingTop: 38, paddingBottom: 22 },
  footerColumns: { width: '100%', maxWidth: 1250, alignSelf: 'center' },
  footerColumnsDesktop: { flexDirection: 'row', justifyContent: 'space-between' },
  footerColumn: { width: '100%', marginBottom: 28 },
  footerColumnDesktop: { width: '28%' },
  footerMotto: { color: COLORS.amber, fontSize: 12, fontWeight: '700', marginTop: 4, marginBottom: 12 },
  footerText: { color: COLORS.softWhite, fontSize: 13, lineHeight: 21, marginBottom: 16 },
  socialRow: { flexDirection: 'row' },
  social: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(109,74,255,0.4)', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  socialText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  footerHeading: { color: COLORS.white, fontSize: 16, fontWeight: '800', marginBottom: 8 },
  footerAccent: { width: 42, height: 3, borderRadius: 2, marginBottom: 10 },
  footerLink: { minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerLinkPressed: { opacity: 0.6, transform: [{ translateX: 6 }] },
  footerLinkText: { color: COLORS.softWhite, fontSize: 13 },
  footerChevron: { color: COLORS.lavender, fontSize: 20 },
  copyright: { color: COLORS.softWhite, fontSize: 12, textAlign: 'center', borderTopWidth: 1, borderTopColor: 'rgba(185,167,255,0.25)', paddingTop: 18 },

  progressTrack: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, overflow: 'hidden' },
  progressBar: { width: '100%', height: 4, backgroundColor: COLORS.amber },
  topButton: { position: 'absolute', right: 18, bottom: 24 },
  topButtonInner: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  topButtonText: { color: COLORS.white, fontSize: 22, fontWeight: '900' },
});

export default WelcomeScreen;
