import { StyleSheet } from 'react-native';
import { COLORS } from './admin-colors';

export const adminLayout = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 18, paddingBottom: 34 },
  eyebrow: { color: COLORS.purple, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: COLORS.heading, fontSize: 27, fontWeight: '800', marginTop: 6 },
  subtitle: { color: COLORS.muted, fontSize: 13, lineHeight: 20, marginTop: 6 },
  card: { backgroundColor: COLORS.white, borderColor: COLORS.border, borderWidth: 1, borderRadius: 16, padding: 16 },
  sectionTitle: { color: COLORS.heading, fontSize: 16, fontWeight: '800' },
  muted: { color: COLORS.muted, fontSize: 12, lineHeight: 18 },
  button: { minHeight: 44, paddingHorizontal: 14, borderRadius: 11, backgroundColor: COLORS.purple, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 7 },
  buttonText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  input: { minHeight: 46, borderWidth: 1, borderColor: COLORS.border, borderRadius: 11, paddingHorizontal: 13, color: COLORS.heading, backgroundColor: COLORS.white },
});
