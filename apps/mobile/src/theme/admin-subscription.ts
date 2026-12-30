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

export function normalizeAdminSubscriptions(value: unknown, fallback: AdminSubscription[] = []): AdminSubscription[] {
  if (!Array.isArray(value)) return fallback;
  return value.flatMap((raw, index): AdminSubscription[] => {
    if (!raw || typeof raw !== 'object') return [];
    const item = raw as Record<string, unknown>;
    const rawStatus = String(item.status ?? '').toLowerCase();
    const status: AdminSubscription['status'] = rawStatus === 'active' ? 'Active' : rawStatus === 'cancelled' ? 'Cancelled' : 'Expired';
    const date = item.startDate ?? item.createdAt ?? item.date;
    const id = item.id ?? item.subscriptionId ?? `subscription-${index + 1}`;
    return [{
      id: String(id),
      student: String(item.student ?? item.name ?? item.email ?? 'Unknown student'),
      plan: String(item.plan ?? item.planName ?? 'Subscription'),
      exam: String(item.exam ?? item.examName ?? '—'),
      amount: Number.isFinite(Number(item.amount)) ? Number(item.amount) : 0,
      startDate: typeof date === 'string' ? date.slice(0, 10) : '—',
      status,
    }];
  });
}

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
export const ADMIN_SUBSCRIPTION_PLANS: AdminPlan[] = [
  { id: 'plan-free', name: 'Free', icon: 'crown', price: 0, period: 'one-time', tagline: 'Try the basics', features: ['3 exams', 'basic score report', '3 mock tests'], exams: ['JEE', 'NEET', 'CET', 'FMGE'], active: true, badge: '', mockTests: 3 },
  { id: 'plan-premium', name: 'Premium', icon: 'star', price: 499, period: 'month', tagline: 'Access to 10 mock tests', features: ['Basic Fully Material', 'Performance Analysis', '10 Full Length Tests'], exams: ['JEE', 'NEET', 'CET', 'FMGE'], active: true, badge: 'popular', mockTests: 10 },
  { id: 'plan-pro', name: 'Pro', icon: 'gem', price: 1499, period: 'month', tagline: 'Advanced Learning & Practice', features: ['Previous Year Paper', 'Priority Support', 'All Mock Test'], exams: ['JEE', 'NEET', 'CET', 'FMGE'], active: true, badge: '', mockTests: 0 },
  { id: 'plan-annual', name: 'Annual', icon: 'calendar', price: 3999, period: 'year', tagline: 'Best Value For Long Term', features: ['All Pro Feature', 'Unlimited Mock Test'], exams: ['JEE', 'NEET', 'CET', 'FMGE'], active: true, badge: 'value', mockTests: 0 },
];
export const ADMIN_SUBSCRIPTION_SAMPLES: AdminSubscription[] = [
  { id: 'demo-sub-annual-001', student: 'Priya Varma', plan: 'Annual', exam: 'CET', amount: 3999, startDate: '2026-10-30', status: 'Active' },
  { id: 'demo-sub-pro-002', student: 'Riya Singh', plan: 'Pro', exam: 'NEET', amount: 1499, startDate: '2026-10-24', status: 'Active' },
  { id: 'demo-sub-premium-003', student: 'Rohit Sharma', plan: 'Premium', exam: 'JEE', amount: 499, startDate: '2026-10-20', status: 'Active' },
];

export const ADMIN_SUBSCRIPTION_PLAN_TONES = [
  { backgroundColor: '#F0FCF8', gradient: ['#DDF7EF', '#FFFFFF'], borderColor: '#C7EFE2', borderTopColor: '#00B99A' },
  { backgroundColor: '#FFF3F7', gradient: ['#FFE3EE', '#FFFFFF'], borderColor: '#F6D4E0', borderTopColor: '#EF4D86' },
  { backgroundColor: '#F0F7FF', gradient: ['#DCEEFF', '#FFFFFF'], borderColor: '#CFE2FF', borderTopColor: '#2585F6' },
  { backgroundColor: '#FFF7E9', gradient: ['#FFEFD6', '#FFFFFF'], borderColor: '#F5E0B8', borderTopColor: '#F6A500' },
] as const;

export const adminSubscriptionTheme = StyleSheet.create({
  page: { maxWidth: 1600, paddingHorizontal: 22, paddingTop: 24, paddingBottom: 42, gap: 12 },
  hero: { minHeight: 114, marginBottom: 2, padding: 20, justifyContent: 'center', borderRadius: 18, overflow: 'hidden', shadowColor: '#4131B2', shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.16, shadowRadius: 13, elevation: 4 },
  heroCopy: { flex: 1 }, heroEyebrow: { color: '#D9D7FF', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 }, heroTitle: { color: '#FFFFFF', fontSize: 24, lineHeight: 30, fontWeight: '800', marginTop: 6 }, heroSubtitle: { color: '#E3E4FF', fontSize: 12, marginTop: 5 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 2 },
  statsWide: { flexWrap: 'nowrap', justifyContent: 'space-between' },
  stat: { flexGrow: 1, flexBasis: '46%', minHeight: 80, paddingHorizontal: 11, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 10 },
  statDecoration: { position: 'absolute', width: 92, height: 92, top: -22, right: -20, borderRadius: 50, opacity: 0.5 },
  statWide: { width: '24%', flexGrow: 0, flexBasis: '24%' },
  statCopy: { flex: 1, minWidth: 0 },
  section: { marginBottom: 14 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 },
  sectionSubtitle: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  planGrid: { gap: 10 }, planGridTablet: { flexDirection: 'row', flexWrap: 'wrap' }, planGridWide: { justifyContent: 'space-between' },
  planCard: { position: 'relative', width: '100%', minHeight: 440, borderWidth: 1, borderTopWidth: 4, borderColor: COLORS.border, borderRadius: 18, padding: 18, marginBottom: 1, overflow: 'hidden' },
  planCardBadged: { paddingTop: 36 },
  statusPosition: { position: 'absolute', top: 10, right: 10 },
  ribbonPosition: { position: 'absolute', top: 4, left: 0, zIndex: 2, marginBottom: 0, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
  planCardTablet: { width: '48%' }, planCardWide: { width: '24%', minHeight: 490 },
  planHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  planCopy: { flex: 1, paddingTop: 8 },
  planName: { color: COLORS.heading, fontSize: 16, fontWeight: '800' },
  planPrice: { color: COLORS.heading, fontSize: 22, fontWeight: '800', marginTop: 8 },
  planTagline: { color: COLORS.darkGray, fontSize: 12, fontWeight: '600', marginTop: 20 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 9 },
  pill: { borderRadius: 12, backgroundColor: '#EAE7FF', paddingHorizontal: 8, paddingVertical: 5, color: COLORS.purple, fontSize: 10, fontWeight: '700' },
  listRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 9, borderTopWidth: 1, borderTopColor: COLORS.border },
  rowCopy: { flex: 1 },
  rowTitle: { color: COLORS.heading, fontSize: 12, fontWeight: '700' },
  rowMeta: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  subRight: { alignItems: 'flex-end', gap: 5 },
  bottomGrid: { gap: 0 },
  bottomGridWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  recentSection: { minWidth: 0 },
  recentSectionWide: { flex: 1, marginBottom: 14 },
  policySection: { minWidth: 0 },
  policySectionWide: { width: 300, flexGrow: 0, flexShrink: 0, marginBottom: 14 },
  policyAction: { minHeight: 42, marginTop: 14, flexDirection: 'row', gap: 7, borderWidth: 1, borderColor: '#D9D3FF', borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  plansPanelWide: { padding: 20 },
  addPlanButton: { minHeight: 38, paddingHorizontal: 13 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 9 },
  limitBox: { flexDirection: 'column', alignItems: 'flex-start', gap: 2, minHeight: 54, marginTop: 4, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, backgroundColor: COLORS.white },
  limitLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  studentCountText: { color: COLORS.darkGray, fontSize: 11, fontWeight: '700', marginTop: 14 },
  savingsChip: { alignSelf: 'flex-start', marginTop: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, color: '#00876C', backgroundColor: '#D2F2E8', fontSize: 9, fontWeight: '800' },
  actionHalf: { width: '48%' },
  actionFull: { width: '100%', borderColor: '#FFE0E3' },
  editAction: { borderColor: COLORS.purple, backgroundColor: COLORS.purple },
  editActionText: { color: COLORS.white },
  ribbonValue: { backgroundColor: '#8B6BFF', color: COLORS.white },
  tableHeader: { minHeight: 34, paddingHorizontal: 7, flexDirection: 'row', alignItems: 'center', borderRadius: 8, backgroundColor: '#F1EFFF' },
  tableRow: { minHeight: 58, paddingHorizontal: 7, flexDirection: 'row', alignItems: 'center', gap: 5, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tableLabel: { color: COLORS.purple, fontSize: 8, fontWeight: '800', textTransform: 'uppercase' },
  tableValue: { color: COLORS.heading, fontSize: 9 },
  studentCell: { width: '25%' }, planCell: { width: '12%' }, examCell: { width: '10%' }, amountCell: { width: '13%' }, dateCell: { width: '19%' }, statusCell: { width: '13%' }, actionCell: { flex: 1, alignItems: 'center' },
  tableStatus: { alignItems: 'flex-start' }, tableStatusText: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10, fontSize: 9 },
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

export const adminSubscriptionScreenStyles = StyleSheet.create({ loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }, statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, statLabel: { color: COLORS.muted, fontSize: 9, fontWeight: '800' }, statValue: { color: COLORS.heading, fontSize: 18, fontWeight: '800', marginTop: 3 }, empty: { alignItems: 'center', paddingVertical: 28, gap: 7 }, emptyTitle: { color: COLORS.heading, fontSize: 14, fontWeight: '800' }, planIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#FFFFFFB0', alignItems: 'center', justifyContent: 'center' }, period: { color: COLORS.muted, fontSize: 11, fontWeight: '600' }, ribbon: { alignSelf: 'flex-start', marginBottom: 8, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5, backgroundColor: '#FFF2DE', color: '#A66000', fontSize: 10, fontWeight: '800' }, status: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5 }, statusOn: { backgroundColor: '#E4F8EF' }, statusOff: { backgroundColor: '#F1F2F5' }, statusText: { fontSize: 10, fontWeight: '800' }, statusTextOn: { color: COLORS.green }, statusTextOff: { color: COLORS.muted }, studentCount: { color: COLORS.darkGray, fontSize: 10, marginTop: 11 }, limitRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 35, borderBottomWidth: 1, borderBottomColor: COLORS.border }, limitText: { flex: 1, color: COLORS.darkGray, fontSize: 11 }, limitValue: { color: COLORS.heading, fontSize: 11, fontWeight: '800' }, features: { gap: 5, paddingVertical: 9 }, feature: { flexDirection: 'row', alignItems: 'center', gap: 6 }, featureText: { color: COLORS.darkGray, fontSize: 11, flex: 1 }, applies: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8, marginTop: 8 }, action: { minHeight: 38, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9 }, actionText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' }, viewAll: { flexDirection: 'row', alignItems: 'center', gap: 5 }, viewAllText: { color: COLORS.purple, fontSize: 11, fontWeight: '700' }, avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#F0EDFF', alignItems: 'center', justifyContent: 'center' }, avatarText: { color: COLORS.purple, fontSize: 10, fontWeight: '800' }, subAmount: { color: COLORS.heading, fontSize: 11, fontWeight: '800' }, policyHeading: { flexDirection: 'row', alignItems: 'center', gap: 7 }, policyInput: { marginTop: 9, width: 120 }, policyButton: { marginTop: 12, alignSelf: 'flex-start' }, policyLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingTop: 12 }, activeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border }, detailLine: { color: COLORS.darkGray, fontSize: 12, marginTop: 12 }, disabled: { opacity: 0.6 } });

export const adminAllSubscriptionsStyles = StyleSheet.create({
  statusTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 16, marginBottom: 12 }, statusTab: { minHeight: 37, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 9, backgroundColor: '#EEF1F6' }, statusTabActive: { backgroundColor: COLORS.purple }, statusTabText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' }, statusTabTextActive: { color: COLORS.white }, tabCount: { color: COLORS.muted }, tabCountActive: { color: COLORS.white },
  filtersCard: { padding: 13, marginBottom: 12 }, search: { marginBottom: 3 }, filterLabel: { marginTop: 10, marginBottom: 5, color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 }, filterRow: { flexDirection: 'row', gap: 6 }, filterChip: { paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, backgroundColor: COLORS.white }, filterChipActive: { borderColor: COLORS.purple, backgroundColor: '#F0EDFF' }, filterChipText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' }, filterChipTextActive: { color: COLORS.purple }, clearButton: { alignSelf: 'flex-start', marginTop: 9, paddingVertical: 4 }, clearText: { color: COLORS.purple, fontSize: 10, fontWeight: '800' },
  bulkBar: { padding: 11, marginBottom: 10, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, borderRadius: 10, backgroundColor: '#F0EDFF' }, bulkCount: { color: COLORS.heading, fontSize: 11, fontWeight: '800' }, bulkCancel: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 7, backgroundColor: '#FCE9EB' }, bulkCancelText: { color: COLORS.red, fontSize: 9, fontWeight: '800' }, bulkReactivate: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 7, backgroundColor: '#E4F8EF' }, bulkReactivateText: { color: COLORS.green, fontSize: 9, fontWeight: '800' },
  recordsCard: { padding: 13 }, recordHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }, selectAll: { color: COLORS.purple, fontSize: 10, fontWeight: '700' }, resultText: { color: COLORS.muted, fontSize: 10, marginTop: 7 }, sortRow: { marginTop: 12, paddingVertical: 8, flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.border }, sortButton: { flex: 1 }, sortText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '800' }, record: { paddingVertical: 12, flexDirection: 'row', alignItems: 'flex-start', gap: 7, borderBottomWidth: 1, borderBottomColor: COLORS.border }, checkbox: { width: 19, height: 19, marginTop: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 5 }, checkboxOn: { borderColor: COLORS.purple, backgroundColor: COLORS.purple }, checkboxText: { color: COLORS.white, fontSize: 12, fontWeight: '800' }, avatar: { width: 31, height: 31, marginTop: 2, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0EDFF' }, avatarText: { color: COLORS.purple, fontSize: 9, fontWeight: '800' }, recordCopy: { flex: 1, minWidth: 0 }, student: { color: COLORS.heading, fontSize: 11, fontWeight: '800' }, recordMeta: { marginTop: 3, color: COLORS.muted, fontSize: 9 }, pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 }, pill: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8, overflow: 'hidden', color: COLORS.purple, backgroundColor: '#F0EDFF', fontSize: 8, fontWeight: '800' }, recordRight: { alignItems: 'flex-end', gap: 5 }, amount: { color: COLORS.heading, fontSize: 10, fontWeight: '800' }, status: { fontSize: 9, fontWeight: '800' }, active: { color: COLORS.green }, cancelled: { color: COLORS.red }, expired: { color: COLORS.orange }, rowAction: { paddingHorizontal: 7, paddingVertical: 5, borderWidth: 1, borderColor: COLORS.border, borderRadius: 6 }, rowActionText: { color: COLORS.darkGray, fontSize: 8, fontWeight: '700' }, empty: { padding: 24, color: COLORS.muted, fontSize: 12, textAlign: 'center' }, pagination: { paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, paginationButtons: { flexDirection: 'row', gap: 6 }, pageButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 8 }, pageDisabled: { opacity: 0.4 }, pageText: { color: COLORS.heading, fontSize: 20 },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#07152D99' }, detailModal: { padding: 18, borderRadius: 16, backgroundColor: COLORS.white }, detailHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }, detailKicker: { color: COLORS.purple, fontSize: 9, fontWeight: '800', letterSpacing: 1 }, detailTitle: { color: COLORS.heading, fontSize: 18, fontWeight: '800', marginTop: 4 }, close: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: '#EEF1F6' }, closeText: { color: COLORS.darkGray, fontSize: 22 }, detailLine: { paddingVertical: 11, flexDirection: 'row', justifyContent: 'space-between', gap: 12, borderTopWidth: 1, borderTopColor: COLORS.border }, detailLabel: { color: COLORS.muted, fontSize: 11 }, detailValue: { color: COLORS.heading, fontSize: 11, fontWeight: '700', textAlign: 'right', flexShrink: 1 }, doneButton: { minHeight: 42, marginTop: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: COLORS.purple }, doneText: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
});
