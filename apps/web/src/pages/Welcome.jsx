import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  StyleSheet,
  useWindowDimensions,
  StatusBar,
  TextInput,
} from 'react-native';

const LinearGradient = ({ colors = [], style, children }) => (
  <View
    style={[
      style,
      {
        backgroundColor: colors[0] || '#2e3fad',
        backgroundImage: `linear-gradient(135deg, ${colors.join(', ')})`,
      },
    ]}
  >
    {children}
  </View>
);

const COLORS = {
  navy: '#101A35',
  navyLight: '#1B2A52',
  purple: '#6859F5',
  purpleLight: '#B6A8FF',
  white: '#FFFFFF',
  background: '#F6F7FC',
  text: '#18223E',
  muted: '#65718B',
  green: '#20C8A1',
  orange: '#F2A75B',
};

const exams = [
  {
    icon: '⚛',
    title: 'JEE Main & Advanced',
    subtitle: 'Engineering Entrance Exam',
    color: '#4F46E5',
    background: '#EEF2FF',
  },
  {
    icon: '⚕',
    title: 'NEET UG',
    subtitle: 'Medical Entrance Exam',
    color: '#10B981',
    background: '#ECFDF5',
  },
  {
    icon: '💊',
    title: 'CET / MHT-CET',
    subtitle: 'State Level Entrance Exam',
    color: '#F59E0B',
    background: '#FFFBEB',
  },
  {
    icon: 'FM',
    title: 'FMGE',
    subtitle: 'Foreign Medical Graduate Exam',
    color: '#EC4899',
    background: '#FDF2F8',
  },
  {
    icon: '📖',
    title: 'Other Exams',
    subtitle: 'Explore more opportunities',
    color: '#2563EB',
    background: '#EFF6FF',
  },
];

const features = [
  {
    icon: '📚',
    title: 'Expert Content',
    description: 'Learn important concepts',
    color: '#4F46E5',
    background: '#EEF2FF',
  },
  {
    icon: '🎯',
    title: 'Smart Practice',
    description: 'Practice topic by topic',
    color: '#10B981',
    background: '#ECFDF5',
  },
  {
    icon: '📈',
    title: 'Performance Analysis',
    description: 'Understand your progress',
    color: '#F59E0B',
    background: '#FFFBEB',
  },
  {
    icon: '🌐',
    title: 'Learn Anywhere',
    description: 'Study on your devices',
    color: '#2563EB',
    background: '#EFF6FF',
  },
];

const WelcomeScreen = ({
  onGetStarted,
  onLogin,
  onSignUp,
  onSelectExam,
  onOpenCoach,
}) => {
  const { width } = useWindowDimensions();

  const isDesktop = width >= 800;

  return (
    <View style={styles.page}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.navy}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HERO SECTION */}

        <LinearGradient
          colors={[COLORS.navy, COLORS.navyLight, '#354A83']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          {/* HEADER */}

          <View
            style={[
              styles.header,
              isDesktop && styles.desktopHeader,
              !isDesktop && styles.mobileHeader,
            ]}
          >
            <Pressable
              onPress={onGetStarted}
              accessibilityRole="button"
              accessibilityLabel="Examportal home"
              style={[
                styles.logoContainer,
                !isDesktop && styles.mobileLogoContainer,
              ]}
            >
              <Text
                style={[
                  styles.logoIcon,
                  !isDesktop && styles.mobileLogoIcon,
                ]}
              >
                🎓
              </Text>

              <Text
                style={[
                  styles.logoText,
                  !isDesktop && styles.mobileLogoText,
                ]}
              >
                Exam
                <Text style={styles.logoAccent}>portal</Text>
              </Text>
            </Pressable>

            <View
              style={[
                styles.headerActions,
                !isDesktop && styles.mobileHeaderActions,
              ]}
            >
              <Pressable
                onPress={onOpenCoach || onGetStarted}
                accessibilityRole="button"
                accessibilityLabel="Open AI Study Coach"
                style={({ pressed }) => [
                  styles.loginButton,
                  !isDesktop && styles.mobileLoginButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.loginText}>✨ AI Coach</Text>
              </Pressable>

              <Pressable
                onPress={onLogin}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.loginButton,
                  !isDesktop && styles.mobileLoginButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.loginText}>Login</Text>
              </Pressable>

              <Pressable
                onPress={onSignUp}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.signupButton,
                  !isDesktop && styles.mobileSignupButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.signupText}>Sign Up</Text>
              </Pressable>
            </View>
          </View>

          {/* HERO CONTENT */}

          <View
            style={[
              styles.heroLayout,
              isDesktop && styles.desktopHeroLayout,
            ]}
          >
            <View
              style={[
                styles.heroContent,
                isDesktop && styles.desktopHeroContent,
              ]}
            >
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  🚀 Your Dream • Our Mission
                </Text>
              </View>

              <Text
                style={[
                  styles.heroTitle,
                  isDesktop ? styles.desktopHeroTitle : styles.mobileHeroTitle,
                ]}
              >
                Prepare Today,{' '}
                <Text style={styles.titleHighlight}>
                  Succeed
                </Text>
                {'\n'}Tomorrow
              </Text>

              <Text style={styles.heroDescription}>
                Your one-stop platform for JEE, NEET, CET
                and more.
                {'\n'}
                Learn, Practice, Test and Improve — all in
                one place.
              </Text>

              {/* GET STARTED BUTTON */}

              <View
                style={[
                  styles.getStartedWrapper,
                ]}
              >
                <Pressable
                  onPress={onGetStarted}
                  accessibilityRole="button"
                  accessibilityLabel="Get Started"
                  style={({ pressed }) => [
                    styles.getStartedButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <LinearGradient
                    colors={['#8C72FF', '#6957F4', '#5947E4']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.buttonGradient}
                  >
                    <Text style={styles.getStartedText}>
                      Get Started
                    </Text>

                    <Text style={styles.arrow}>→</Text>
                  </LinearGradient>
                </Pressable>
              </View>

              {/* QUICK FEATURES */}

              <View style={styles.quickFeatures}>
                {[
                  { icon: '📖', label: 'Expert Content' },
                  { icon: '🎯', label: 'Smart Practice' },
                  { icon: '📊', label: 'Detailed Analysis' },
                ].map((item) => (
                  <View
                    key={item.label}
                    style={styles.quickFeature}
                  >
                    <Text style={styles.quickFeatureIcon}>
                      {item.icon}
                    </Text>

                    <Text style={styles.quickFeatureText}>
                      {item.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* STUDENT VISUAL */}

            <View
              style={[
                styles.studentVisual,
                isDesktop && styles.desktopStudentVisual,
              ]}
            >
              <View
                style={[
                  styles.studentCircle,
                  isDesktop && styles.desktopStudentCircle,
                ]}
              />

              <View
                style={[
                  styles.orbit,
                  isDesktop && styles.desktopOrbit,
                ]}
              />

              <View
                style={[
                  styles.floatingBadge,
                  isDesktop && styles.desktopFloatingBadge,
                ]}
              >
                <Text style={styles.floatingBadgeText}>
                  🎓
                </Text>
              </View>

              <View
                style={[
                  styles.dreamCard,
                  isDesktop && styles.desktopDreamCard,
                ]}
              >
                <Text style={styles.dreamCardTitle}>
                  Big Dreams
                </Text>

                <Text style={styles.dreamCardSubtitle}>
                  Bigger Plans ✨
                </Text>
              </View>

              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=900&auto=format&fit=crop&q=80',
                }}
                style={[
                  styles.studentImage,
                  isDesktop && styles.desktopStudentImage,
                ]}
                resizeMode="cover"
                accessibilityLabel="Student studying for examinations"
              />

              <View
                style={[
                  styles.checklist,
                  isDesktop && styles.desktopChecklist,
                ]}
              >
                {[
                  '✓ Study',
                  '✓ Practice',
                  '✓ Test',
                  '✓ Improve',
                  '✓ Repeat',
                ].map((item, index) => (
                  <Text
                    key={item}
                    style={[
                      styles.checklistItem,
                      isDesktop && styles.desktopChecklistItem,
                    ]}
                  >
                    {item}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* EXAMINATIONS SECTION */}

        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={styles.eyebrow}>
              OUR EXAMINATIONS
            </Text>

            <Text style={styles.sectionTitle}>
              Choose Your Path
            </Text>

            <Text style={styles.sectionDescription}>
              Select your examination and start preparing
              for your goals.
            </Text>
          </View>

          <View style={styles.examGrid}>
            {exams.map((exam) => (
              <Pressable
                key={exam.title}
                onPress={() => onSelectExam?.(exam.title)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.examCard,
                  isDesktop && styles.desktopExamCard,
                  { borderColor: '#E7EAF3', borderWidth: 1, backgroundColor: COLORS.white },
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.examIconContainer,
                    { backgroundColor: exam.color },
                  ]}
                >
                  <Text style={styles.examIcon}>
                    {exam.icon}
                  </Text>
                </View>

                <View style={styles.examCardContent}>
                  <Text style={styles.examTitle}>
                    {exam.title}
                  </Text>

                  <Text style={styles.examSubtitle}>
                    {exam.subtitle}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.examArrow,
                    { color: exam.color },
                  ]}
                >
                  →
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* WHY CHOOSE US */}

        <View style={[styles.section, styles.benefitsSection]}>
          <View style={[styles.sectionHeading, styles.benefitsHeading]}>
            <Text style={styles.eyebrow}>
              WHY CHOOSE US
            </Text>

            <Text style={[styles.sectionTitle, styles.benefitsTitle]}>
              Your Success, Our Priority
            </Text>
          </View>

          <View style={styles.benefitsGrid}>
            {features.map((feature) => (
              <View
                key={feature.title}
                style={[
                  styles.benefitCard,
                  isDesktop && styles.desktopBenefitCard,
                  {
                    backgroundColor: `${feature.color}12`,
                    borderWidth: 1,
                    borderColor: `${feature.color}30`,
                  },
                ]}
              >
                <View
                  style={[
                    styles.benefitIconContainer,
                    { backgroundColor: feature.color },
                  ]}
                >
                  <Text style={styles.benefitIcon}>
                    {feature.icon}
                  </Text>
                </View>

                <Text style={[styles.benefitTitle, { color: feature.color }]}>
                  {feature.title}
                </Text>

                <Text style={styles.benefitDescription}>
                  {feature.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* FINAL CALL TO ACTION */}

        <LinearGradient
          colors={[COLORS.navy, COLORS.navyLight, '#21185A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.journeySection}
        >
          <Text style={styles.journeyEyebrow}>
            ✦ LET'S ACHIEVE YOUR GOALS
          </Text>

          <Text style={styles.journeyTitle}>
            Start Your Journey to{' '}
            <Text style={styles.titleHighlight}>
              Success
            </Text>
          </Text>

          <Text style={styles.journeyDescription}>
            Build confidence with structured learning,
            practice tests and performance insights.
          </Text>

          <Pressable
            onPress={onSignUp}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.createAccountButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.createAccountText}>
              Create Free Account
            </Text>

            <Text style={styles.arrow}>→</Text>
          </Pressable>
        </LinearGradient>

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={[styles.footerColumns, isDesktop && styles.footerColumnsDesktop]}>
            <View style={[styles.footerColumn, isDesktop && styles.footerColumnDesktop, styles.footerBrandColumn, isDesktop && styles.footerBrandColumnDesktop]}>
              <View style={styles.footerBrandRow}>
                <View style={styles.footerBrandMark}><Text style={styles.footerBrandMarkText}>E</Text></View>
                <View><Text style={styles.footerBrandName}>Exam<Text style={styles.footerBrandAccent}>portal</Text></Text><Text style={styles.footerBrandMotto}>Learn | Practice | Succeed</Text></View>
              </View>
              <Text style={styles.footerDescription}>Your trusted platform for exam preparation, practice, and academic success.</Text>
              <View style={styles.socialRow}>{['f', 'IG', 'in', 'X', 'YT'].map((social) => <Pressable key={social} accessibilityRole="link" accessibilityLabel={`${social} social link`} style={styles.socialBadge}><Text style={styles.socialText}>{social}</Text></Pressable>)}</View>
            </View>
            <View style={[styles.footerColumn, isDesktop && styles.footerColumnDesktop]}>
              <Text style={styles.footerHeading}>Quick Links</Text><View style={styles.footerHeadingAccent} />
              {[["H", "Home"], ["E", "Explore Exams"], ["P", "Practice"], ["D", "Dashboard"], ["i", "About Us"]].map(([icon, label]) => <Pressable key={label} onPress={label === 'Dashboard' ? onLogin : onGetStarted} style={styles.footerLink}><Text style={styles.footerLinkIcon}>{icon}</Text><Text style={styles.footerLinkText}>{label}</Text><Text style={styles.footerChevron}>{'>'}</Text></Pressable>)}
            </View>
            <View style={[styles.footerColumn, isDesktop && styles.footerColumnDesktop]}>
              <Text style={styles.footerHeading}>Support</Text><View style={styles.footerHeadingAccent} />
              {[["?", "Help Center"], ["F", "FAQs"], ["C", "Contact Us"], ["P", "Privacy Policy"], ["T", "Terms & Conditions"]].map(([icon, label]) => <Pressable key={label} onPress={label === 'Contact Us' ? onSignUp : onGetStarted} style={styles.footerLink}><Text style={styles.footerLinkIcon}>{icon}</Text><Text style={styles.footerLinkText}>{label}</Text><Text style={styles.footerChevron}>{'>'}</Text></Pressable>)}
            </View>
            <View style={[styles.footerColumn, isDesktop && styles.footerColumnDesktop, styles.footerContactColumn, isDesktop && styles.footerContactColumnDesktop]}>
              <Text style={styles.footerHeading}>Get In Touch</Text><View style={styles.footerHeadingAccent} />
              <Text style={styles.footerDescription}>Need help choosing your path? Create an account and start planning your preparation.</Text>
              <Pressable onPress={onSignUp} style={styles.contactLink}><Text style={styles.footerLinkIcon}>@</Text><Text style={styles.footerLinkText}>Student support</Text></Pressable>
              <Pressable onPress={onGetStarted} style={styles.contactLink}><Text style={styles.footerLinkIcon}>#</Text><Text style={styles.footerLinkText}>Exam guidance</Text></Pressable>
              <View style={styles.newsletterCard}>
                <Text style={styles.newsletterTitle}>Stay Updated</Text>
                <Text style={styles.newsletterCopy}>Get study tips and exam updates with a free account.</Text>
                <View style={styles.newsletterForm}><TextInput accessibilityLabel="Your email address" placeholder="Your email address" placeholderTextColor="#8BA6C8" keyboardType="email-address" autoCapitalize="none" style={styles.newsletterInput} /><Pressable onPress={onSignUp} style={styles.newsletterButton}><Text style={styles.newsletterButtonText}>Create Account</Text></Pressable></View>
              </View>
            </View>
          </View>
          <View style={[styles.footerBottom, isDesktop && styles.footerBottomDesktop]}>
            <Text style={styles.footerText}>(c) 2026 Examportal. All rights reserved.</Text><Text style={styles.footerMadeWith}>Made for better learning.</Text><Text style={styles.footerLegal}>Privacy | Terms</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    flexGrow: 1,
  },

  hero: {
    paddingBottom: 55,
    overflow: 'hidden',
  },

  header: {
    minHeight: 76,
    paddingHorizontal: 22,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  desktopHeader: {
    paddingHorizontal: '6%',
  },

  mobileHeader: {
    flexWrap: 'nowrap',
    paddingHorizontal: 16,
  },

  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  mobileLogoContainer: {
    flexShrink: 1,
  },

  logoIcon: {
    fontSize: 29,
    marginRight: 8,
  },

  mobileLogoIcon: {
    fontSize: 23,
    marginRight: 5,
  },

  logoText: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: '800',
  },

  mobileLogoText: {
    fontSize: 20,
  },

  logoAccent: {
    color: COLORS.purpleLight,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    flexShrink: 0,
  },

  mobileHeaderActions: {
    marginLeft: 8,
  },

  loginButton: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginRight: 8,
  },

  mobileLoginButton: {
    paddingHorizontal: 8,
    paddingVertical: 9,
    marginRight: 4,
  },

  loginText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },

  signupButton: {
    backgroundColor: COLORS.purple,
    borderRadius: 24,
    paddingHorizontal: 19,
    paddingVertical: 11,
  },

  mobileSignupButton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
  },

  signupText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },

  heroLayout: {
    flexDirection: 'column',
    paddingHorizontal: 22,
  },

  desktopHeroLayout: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: '6%',
    paddingTop: 35,
  },

  heroContent: {
    width: '100%',
    paddingTop: 25,
  },

  desktopHeroContent: {
    width: '55%',
    paddingTop: 0,
    paddingRight: 30,
  },

  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(61, 114, 229, 0.17)',
    borderWidth: 1,
    borderColor: 'rgba(165,139,255,0.45)',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 22,
    marginBottom: 23,
  },

  badgeText: {
    color: '#D4CAFF',
    fontSize: 12,
    fontWeight: '700',
  },

  heroTitle: {
    color: COLORS.white,
    fontWeight: '800',
    marginBottom: 19,
  },

  mobileHeroTitle: {
    fontSize: 37,
    lineHeight: 45,
    marginBottom: 16,
  },

  desktopHeroTitle: {
    fontSize: 56,
    lineHeight: 65,
    marginBottom: 22,
  },

  titleHighlight: {
    color: COLORS.purpleLight,
  },

  heroDescription: {
    color: '#D0D8EC',
    fontSize: 16,
    lineHeight: 27,
    marginBottom: 26,
  },

  getStartedWrapper: {
    alignSelf: 'flex-start',
    marginBottom: 27,
  },

  getStartedButton: {
    borderRadius: 30,
    overflow: 'hidden',
  },

  buttonGradient: {
    minWidth: 185,
    minHeight: 52,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
  },

  getStartedText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },

  arrow: {
    color: COLORS.white,
    fontSize: 21,
    marginLeft: 12,
    fontWeight: '700',
  },

  quickFeatures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
  },

  quickFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 17,
    marginBottom: 12,
  },

  quickFeatureIcon: {
    fontSize: 16,
    marginRight: 6,
  },

  quickFeatureText: {
    color: '#E0E5F5',
    fontSize: 11,
    fontWeight: '600',
  },

  studentVisual: {
    height: 340,
    width: '100%',
    marginTop: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  desktopStudentVisual: {
    width: '45%',
    height: 520,
    marginTop: 0,
  },

  studentCircle: {
    position: 'absolute',
    width: 255,
    height: 255,
    borderRadius: 128,
    backgroundColor: 'rgba(120,100,255,0.18)',
  },

  desktopStudentCircle: {
    width: 360,
    height: 360,
    borderRadius: 180,
  },

  orbit: {
    position: 'absolute',
    width: 285,
    height: 285,
    borderRadius: 143,
    borderWidth: 1,
    borderColor: 'rgba(184,165,255,0.45)',
  },

  desktopOrbit: {
    width: 410,
    height: 410,
    borderRadius: 205,
  },

  studentImage: {
    width: 215,
    height: 265,
    borderRadius: 108,
    borderWidth: 5,
    borderColor: 'rgba(255,255,255,0.7)',
  },

  desktopStudentImage: {
    width: 285,
    height: 350,
    borderRadius: 143,
  },

  floatingBadge: {
    position: 'absolute',
    top: 8,
    left: '2%',
    zIndex: 2,
    backgroundColor: COLORS.white,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },

  floatingBadgeText: {
    fontSize: 28,
  },

  dreamCard: {
    position: 'absolute',
    top: 12,
    right: '0%',
    zIndex: 2,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 14,
  },

  dreamCardTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },

  desktopDreamCard: {
    top: 20,
    right: '3%',
    paddingHorizontal: 20,
    paddingVertical: 17,
    borderRadius: 18,
  },

  dreamCardSubtitle: {
    color: '#D4CAFF',
    fontSize: 11,
    marginTop: 4,
  },

  checklist: {
    position: 'absolute',
    right: '0%',
    bottom: 6,
    zIndex: 2,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 14,
    elevation: 5,
  },

  desktopChecklist: {
    right: '1%',
    bottom: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 18,
  },

  checklistItem: {
    color: COLORS.navy,
    fontSize: 12,
    lineHeight: 21,
    fontWeight: '700',
  },

  desktopChecklistItem: {
    fontSize: 15,
    lineHeight: 27,
  },

  section: {
    paddingHorizontal: 22,
    paddingVertical: 48,
    backgroundColor: '#FBFCFF',
  },

  sectionHeading: {
    alignItems: 'center',
    marginBottom: 28,
  },

  eyebrow: {
    color: COLORS.purple,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 10,
    textAlign: 'center',
  },

  sectionTitle: {
                  color: feature.color,
    fontSize: 27,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
  },

  sectionDescription: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 480,
  },

  examGrid: {
    width: '100%',
    maxWidth: 1250,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    justifyContent: 'space-evenly',
    paddingHorizontal: 2,
  },

  examCard: {
    width: '48%',
    flexShrink: 0,
    minHeight: 190,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: COLORS.white,
    shadowColor: '#28396B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },

  desktopExamCard: {
    width: '18%',
    flexShrink: 1,
    marginBottom: 14,
  },

  examIconContainer: {
    width: 66,
    height: 66,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  examIcon: {
    fontSize: 29,
  },

  examCardContent: {
    width: '100%',
    alignItems: 'center',
  },

  examTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
  },

  examSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
  },

  examArrow: {
    fontSize: 25,
    marginTop: 10,
  },

  benefitsSection: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 42,
    backgroundColor: '#F0ECFF',
  },

  benefitsHeading: {
    marginBottom: 54,
  },

  benefitsTitle: {
    fontSize: 32,
    marginBottom: 0,
  },

  benefitsGrid: {
    width: '100%',
    maxWidth: 1500,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 14,
  },

  benefitCard: {
    width: '47%',
    maxWidth: 360,
    minHeight: 225,
    borderRadius: 26,
    borderWidth: 0,
    paddingHorizontal: 20,
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#30245E',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 4,
  },

  desktopBenefitCard: {
    width: '23.5%',
    maxWidth: 360,
    minHeight: 225,
  },

  benefitIconContainer: {
    width: 67,
    height: 67,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  benefitIcon: {
    fontSize: 23,
  },

  benefitTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 9,
  },

  benefitDescription: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },

  journeySection: {
    paddingHorizontal: 25,
    paddingVertical: 48,
    alignItems: 'center',
  },

  journeyEyebrow: {
    color: '#C3B7FF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 15,
    textAlign: 'center',
  },

  journeyTitle: {
    color: COLORS.white,
    fontSize: 28,
    lineHeight: 38,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 14,
  },

  journeyDescription: {
    color: '#D0D8EC',
    fontSize: 14,
    lineHeight: 23,
    maxWidth: 480,
    textAlign: 'center',
    marginBottom: 24,
  },

  createAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.purple,
    borderRadius: 28,
    paddingHorizontal: 23,
    paddingVertical: 14,
  },

  createAccountText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },

  footer: {
    width: '100%',
    backgroundColor: '#06162E',
    borderTopWidth: 1,
    borderTopColor: '#164A80',
    paddingHorizontal: 24,
    paddingTop: 38,
    paddingBottom: 16,
    alignItems: 'center',
  },

  footerColumns: { width: '100%', maxWidth: 1450 },
  footerColumnsDesktop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  footerColumn: { width: '100%', marginBottom: 30 },
  footerColumnDesktop: { width: '19%', flexGrow: 0, marginBottom: 0 },
  footerBrandColumn: { paddingRight: 20 },
  footerBrandColumnDesktop: { width: '26%', flexGrow: 0 },
  footerContactColumn: { marginBottom: 20 },
  footerContactColumnDesktop: { width: '30%', marginBottom: 0 },
  footerBrandRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  footerBrandMark: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#0876E8', alignItems: 'center', justifyContent: 'center', marginRight: 12, borderWidth: 1, borderColor: '#62B8FF' },
  footerBrandMarkText: { color: COLORS.white, fontSize: 32, fontWeight: '900' },
  footerBrandName: { color: COLORS.white, fontSize: 27, fontWeight: '900' },
  footerBrandAccent: { color: '#159BFF' },
  footerBrandMotto: { color: '#C5D5EE', fontSize: 11, marginTop: 3 },
  footerDescription: { color: '#CFD9EA', fontSize: 13, lineHeight: 21, marginBottom: 18, maxWidth: 390 },
  socialRow: { flexDirection: 'row', alignItems: 'center' },
  socialBadge: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#0C4F91', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  socialText: { color: COLORS.white, fontSize: 15, fontWeight: '800' },
  footerHeading: { color: COLORS.white, fontSize: 17, fontWeight: '800', marginBottom: 10 },
  footerHeadingAccent: { width: 42, height: 3, borderRadius: 2, backgroundColor: '#159BFF', marginBottom: 14 },
  footerLink: { minHeight: 38, flexDirection: 'row', alignItems: 'center', paddingVertical: 5 },
  contactLink: { minHeight: 38, flexDirection: 'row', alignItems: 'center' },
  footerLinkIcon: { width: 27, color: '#159BFF', fontSize: 18, fontWeight: '700' },
  footerLinkText: { flex: 1, color: '#E0E8F6', fontSize: 13 },
  footerChevron: { color: '#9DB9DB', fontSize: 20 },
  newsletterCard: { marginTop: 18, padding: 18, borderRadius: 17, borderWidth: 1, borderColor: '#174C83', backgroundColor: '#0D3158' },
  newsletterTitle: { color: COLORS.white, fontSize: 18, fontWeight: '800', marginBottom: 6 },
  newsletterCopy: { color: '#C5D5EE', fontSize: 13, lineHeight: 20, marginBottom: 16 },
  newsletterForm: { minHeight: 46, flexDirection: 'row', borderWidth: 1, borderColor: '#4380BA', borderRadius: 12, overflow: 'hidden' },
  newsletterInput: { flex: 1, minWidth: 0, paddingHorizontal: 13, color: COLORS.white, fontSize: 13 },
  newsletterButton: { justifyContent: 'center', paddingHorizontal: 16, backgroundColor: '#585def' },
  newsletterButtonText: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
  footerBottom: { width: '100%', maxWidth: 1450, borderTopWidth: 1, borderTopColor: '#164A80', paddingTop: 16, marginTop: 10, alignItems: 'center' },
  footerBottomDesktop: { flexDirection: 'row', justifyContent: 'space-between' },
  footerMadeWith: { color: '#E0E8F6', fontSize: 12, marginTop: 8 },
  footerLegal: { color: '#E0E8F6', fontSize: 12, marginTop: 8 },

  footerText: {
    color: '#D0D8EC',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
  },

  pressed: {
    opacity: 0.8,
  },
});

export default WelcomeScreen;
