import { StyleSheet } from 'react-native';
import { COLORS } from './admin-colors';

export const adminHeaderStyles = StyleSheet.create({
  header: { minHeight: 72, paddingHorizontal: 12, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: COLORS.secondary, borderBottomWidth: 1, borderBottomColor: '#26385F' },
  menuButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: COLORS.purple },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  logo: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: COLORS.purple },
  brandCopy: { maxWidth: 82 },
  brandName: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
  brandAccent: { color: COLORS.lightPurple },
  brandCaption: { marginTop: 2, color: '#A9B4D0', fontSize: 8 },
  welcome: { flex: 1, color: COLORS.white, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  notification: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#F4F7FF' },
  avatar: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#D78AF1', borderRadius: 18, backgroundColor: '#8E59D6' },
  avatarText: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
});
