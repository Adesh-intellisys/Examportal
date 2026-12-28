import { StyleSheet } from 'react-native';
import { COLORS } from './admin-colors';

export type AdminPlan = {
  id: string;
  name: string;
  icon: 'star' | 'crown' | 'gem' | 'calendar';
  price: number;
  period: 'month' | 'year' | 'one-time';
  tagline: string;
  features: string[];
  exams: string[];
  active: boolean;
  badge: '' | 'popular' | 'value';
  mockTests: number;
};
export type AdminSubscription = { id: string; student: string; plan: string; exam: string; amount: number; startDate: string; status: 'Active' | 'Expired' | 'Cancelled' };

export const ADMIN_SUBSCRIPTION_EXAMS = ['JEE', 'NEET', 'CET', 'FMGE'] as const;
export const ADMIN_SUBSCRIPTION_PERIODS = [
  { value: 'month', label: 'Monthly' },
  { value: 'year', label: 'Yearly' },
  { value: 'one-time', label: 'One time / Free' },
] as const;
export const ADMIN_SUBSCRIPTION_BADGES = [
  { value: '', label: 'None' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'value', label: 'Best Value' },
] as const;
export const ADMIN_SUBSCRIPTION_STATES = ['Active', 'Expired', 'Cancelled'] as const;
export const ADMIN_SUBSCRIPTION_PLANS: AdminPlan[] = [];
export const ADMIN_SUBSCRIPTION_SAMPLES: AdminSubscription[] = [
  { id: 'demo-sub-annual-001', student: 'Priya Varma', plan: 'Annual', exam: 'CET', amount: 3999, startDate: '2026-10-30', status: 'Active' },
  { id: 'demo-sub-pro-002', student: 'Riya Singh', plan: 'Pro', exam: 'NEET', amount: 1499, startDate: '2026-10-24', status: 'Active' },
  { id: 'demo-sub-premium-003', student: 'Rohit Sharma', plan: 'Premium', exam: 'JEE', amount: 499, startDate: '2026-10-20', status: 'Active' },
];

export const adminSubscriptionTheme = StyleSheet.create({
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 14 },
  stat: { flexGrow: 1, flexBasis: '46%', minHeight: 82, justifyContent: 'center' },
  section: { marginBottom: 14 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 },
  planCard: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 15, backgroundColor: COLORS.white, padding: 14, marginBottom: 10 },
  planHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  planCopy: { flex: 1 },
  planName: { color: COLORS.heading, fontSize: 16, fontWeight: '800' },
  planPrice: { color: COLORS.purple, fontSize: 21, fontWeight: '800', marginTop: 5 },
  planTagline: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 9 },
  pill: { borderRadius: 12, backgroundColor: '#F0EDFF', paddingHorizontal: 8, paddingVertical: 5, color: COLORS.purple, fontSize: 10, fontWeight: '700' },
  listRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 9, borderTopWidth: 1, borderTopColor: COLORS.border },
  rowCopy: { flex: 1 },
  rowTitle: { color: COLORS.heading, fontSize: 12, fontWeight: '700' },
  rowMeta: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 9 },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  choice: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 10, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, backgroundColor: COLORS.white },
  choiceActive: { borderColor: COLORS.purple, backgroundColor: '#F0EDFF' },
  choiceText: { color: COLORS.darkGray, fontSize: 11, fontWeight: '700' },
  choiceTextActive: { color: COLORS.purple },
  label: { color: COLORS.darkGray, fontSize: 11, fontWeight: '700', marginTop: 12, marginBottom: 5 },
  multiline: { minHeight: 82, paddingTop: 11, textAlignVertical: 'top' },
  modalLayer: { flex: 1, justifyContent: 'center', padding: 16 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(7,21,45,0.58)' },
  modal: { maxHeight: '94%', padding: 18, borderRadius: 17, backgroundColor: COLORS.white },
  modalTitle: { color: COLORS.heading, fontSize: 20, fontWeight: '800', marginBottom: 8 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 18 },
  cancel: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 13, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10 },
  cancelText: { color: COLORS.darkGray, fontWeight: '700' },
});

export const adminSubscriptionScreenStyles = StyleSheet.create({ loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }, statIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 7 }, statLabel: { color: COLORS.muted, fontSize: 8, fontWeight: '800' }, statValue: { color: COLORS.heading, fontSize: 17, fontWeight: '800', marginTop: 3 }, empty: { alignItems: 'center', paddingVertical: 28, gap: 7 }, emptyTitle: { color: COLORS.heading, fontSize: 14, fontWeight: '800' }, planIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#F0EDFF', alignItems: 'center', justifyContent: 'center' }, period: { color: COLORS.muted, fontSize: 11, fontWeight: '600' }, ribbon: { alignSelf: 'flex-start', marginBottom: 8, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5, backgroundColor: '#FFF2DE', color: '#A66000', fontSize: 10, fontWeight: '800' }, status: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5 }, statusOn: { backgroundColor: '#E4F8EF' }, statusOff: { backgroundColor: '#F1F2F5' }, statusText: { fontSize: 10, fontWeight: '800' }, statusTextOn: { color: COLORS.green }, statusTextOff: { color: COLORS.muted }, studentCount: { color: COLORS.darkGray, fontSize: 10, marginTop: 11 }, limitRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 35, borderBottomWidth: 1, borderBottomColor: COLORS.border }, limitText: { flex: 1, color: COLORS.darkGray, fontSize: 11 }, limitValue: { color: COLORS.heading, fontSize: 11, fontWeight: '800' }, features: { gap: 5, paddingVertical: 9 }, feature: { flexDirection: 'row', alignItems: 'center', gap: 6 }, featureText: { color: COLORS.darkGray, fontSize: 11, flex: 1 }, applies: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8, marginTop: 8 }, action: { minHeight: 38, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9 }, actionText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' }, viewAll: { flexDirection: 'row', alignItems: 'center', gap: 5 }, viewAllText: { color: COLORS.purple, fontSize: 11, fontWeight: '700' }, avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#F0EDFF', alignItems: 'center', justifyContent: 'center' }, avatarText: { color: COLORS.purple, fontSize: 10, fontWeight: '800' }, subAmount: { color: COLORS.heading, fontSize: 11, fontWeight: '800' }, policyHeading: { flexDirection: 'row', alignItems: 'center', gap: 7 }, policyInput: { marginTop: 9, width: 120 }, policyButton: { marginTop: 12, alignSelf: 'flex-start' }, policyLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingTop: 12 }, activeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border }, detailLine: { color: COLORS.darkGray, fontSize: 12, marginTop: 12 }, disabled: { opacity: 0.6 } });
