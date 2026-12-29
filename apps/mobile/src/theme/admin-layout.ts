import { StyleSheet } from 'react-native';
import { COLORS } from './admin-colors';

export const adminLayout = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F6FD' },
  content: { width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 17, paddingBottom: 38 },
  eyebrow: { color: COLORS.purple, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: '#17264B', fontSize: 28, fontWeight: '800', marginTop: 5, letterSpacing: -0.45 },
  subtitle: { color: '#71809A', fontSize: 13, lineHeight: 20, marginTop: 5 },
  card: { backgroundColor: COLORS.white, borderColor: '#DFE5F2', borderWidth: 1, borderRadius: 18, padding: 16, shadowColor: '#17264B', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.045, shadowRadius: 12, elevation: 2 },
  sectionTitle: { color: '#1B2C52', fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  muted: { color: COLORS.muted, fontSize: 12, lineHeight: 18 },
  button: { minHeight: 44, paddingHorizontal: 15, borderRadius: 11, backgroundColor: COLORS.purple, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 7, shadowColor: COLORS.purple, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.16, shadowRadius: 6, elevation: 2 },
  buttonText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  input: { minHeight: 46, borderWidth: 1, borderColor: '#DCE3EF', borderRadius: 11, paddingHorizontal: 13, color: COLORS.heading, backgroundColor: COLORS.white, fontSize: 13 },
});
