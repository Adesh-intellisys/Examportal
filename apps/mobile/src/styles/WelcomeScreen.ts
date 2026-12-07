import { StyleSheet } from 'react-native';

export const COLORS = {
  navy: '#07152C',
  navyLight: '#101D48',
  purple: '#7864FF',
  purpleLight: '#A58BFF',
  text: '#10203F',
  muted: '#68758D',
  white: '#FFFFFF',
  background: '#F6F7FF',
  green: '#08A982',
  orange: '#F49B10',
  blue: '#1681ED',
  pink: '#EF4E72',
};

export const welcomeStyles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  hero: {
    backgroundColor: COLORS.navy,
    overflow: 'hidden',
  },

  header: {
    width: '100%',
    minHeight: 72,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 5,
  },

  logo: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  logoIcon: {
    fontSize: 29,
    marginRight: 6,
  },

  logoText: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.8,
  },

  logoAccent: {
    color: COLORS.purple,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  loginButton: {
    minHeight: 37,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D9E1F8',
  },

  signupButton: {
    minHeight: 37,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.purple,
  },

  headerButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
  },

  heroContent: {
    paddingHorizontal: 22,
    paddingTop: 22,
  },

  missionBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 25,
    backgroundColor: '#087768',
    marginBottom: 17,
  },

  missionText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },

  heroTitle: {
    color: COLORS.white,
    fontSize: 43,
    lineHeight: 51,
    fontWeight: '900',
    letterSpacing: -1.5,
  },

  gradientTitle: {
    color: COLORS.purpleLight,
  },

  description: {
    marginTop: 14,
    color: '#DDE5F6',
    fontSize: 13,
    lineHeight: 21,
  },

  buttonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    marginBottom: 5,
    width: '100%',
  },

  getStartedButton: {
    minWidth: 176,
    minHeight: 48,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderRadius: 30,
    backgroundColor: COLORS.purple,
    elevation: 8,
    shadowColor: COLORS.purple,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 5,
    },
  },

  getStartedText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '900',
  },

  getStartedArrow: {
    color: COLORS.white,
    fontSize: 20,
  },

  features: {
    flexDirection: 'row',
    marginTop: 28,
    marginBottom: 10,
    gap: 8,
  },

  visual: {
    width: '100%',
    height: 330,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
    overflow: 'hidden',
  },

  studentCircle: {
    position: 'absolute',
    bottom: -5,
    width: 265,
    height: 275,
    borderRadius: 140,
    backgroundColor: '#6849E8',
  },

  studentImage: {
    width: 275,
    height: 315,
    resizeMode: 'contain',
  },

  section: {
    paddingHorizontal: 20,
    paddingVertical: 34,
  },

  sectionHeading: {
    alignItems: 'center',
    marginBottom: 24,
  },

  eyebrow: {
    color: COLORS.purple,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },

  sectionTitle: {
    marginTop: 8,
    color: COLORS.text,
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.6,
  },

  sectionDescription: {
    marginTop: 8,
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
  },

  examGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  benefits: {
    backgroundColor: '#F0F2FF',
  },

  benefitItem: {
    width: '48%',
    alignItems: 'center',
    paddingHorizontal: 7,
    marginBottom: 25,
  },

  benefitIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  benefitTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 5,
  },

  benefitDescription: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
  },

  journey: {
    paddingHorizontal: 22,
    paddingVertical: 32,
    backgroundColor: COLORS.navyLight,
    overflow: 'hidden',
    position: 'relative',
  },

  journeyEyebrow: {
    color: COLORS.purpleLight,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },

  journeyTitle: {
    marginTop: 10,
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '900',
    lineHeight: 31,
  },

  journeyAccent: {
    color: COLORS.purpleLight,
  },

  journeyDescription: {
    marginTop: 8,
    marginBottom: 18,
    color: '#D7DEEF',
    fontSize: 12,
    lineHeight: 19,
  },

  footer: {
    padding: 18,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
  },

  footerText: {
    color: '#9AA8C3',
    fontSize: 10,
    textAlign: 'center',
  },
});