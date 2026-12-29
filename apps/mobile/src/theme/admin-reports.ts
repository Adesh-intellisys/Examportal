import { StyleSheet } from 'react-native';
import { COLORS } from './admin-colors';

export const adminReportsResponsiveStyles = StyleSheet.create({
  mobileRecord: { marginTop: 8, padding: 11, flexDirection: 'row', flexWrap: 'wrap', gap: 9, borderWidth: 1, borderColor: '#E4E8F1', borderRadius: 11, backgroundColor: '#FAFBFF' },
  mobileRecordCell: { width: '47%', minWidth: 0 },
  mobileRecordPrimary: { width: '100%' },
  mobileRecordLabel: { color: COLORS.muted, fontSize: 9, fontWeight: '700' },
  mobileRecordValue: { marginTop: 3, color: COLORS.darkGray, fontSize: 11, fontWeight: '600' },
  mobileUser: { padding: 12, marginTop: 8, borderWidth: 1, borderColor: '#E7EAF3', borderRadius: 13, backgroundColor: '#FFFFFF' },
  mobileUserTop: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  avatar: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: '#EEE9FF' },
  avatarText: { color: COLORS.purple, fontSize: 11, fontWeight: '800' },
  mobileUserName: { color: COLORS.heading, fontSize: 12, fontWeight: '800' },
  mobileUserEmail: { color: COLORS.muted, fontSize: 10, marginTop: 2 },
  mobileUserMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 9, marginTop: 9, borderTopWidth: 1, borderTopColor: '#EEF0F5' },
  mobileUserLabel: { color: COLORS.muted, fontSize: 10 },
  mobileUserExam: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' },
});

export type AdminReportId = 'users' | 'subscriptions' | 'revenue';
export type AdminReportRange = 'Last 1 day' | 'Last 1 week' | 'Last 1 month' | 'Last 30 days' | 'Last 3 months' | 'Last 6 months' | 'Last 1 year';
export type AdminReportMetric = { title: string; value: string; note: string; icon: string; color: string; color2: string };
export const ADMIN_REPORT_RANGES: AdminReportRange[] = ['Last 1 day', 'Last 1 week', 'Last 1 month', 'Last 30 days', 'Last 3 months', 'Last 6 months', 'Last 1 year'];
export const ADMIN_REPORT_GROUPS: Array<{ id: AdminReportId; title: string; description: string; icon: string; color: string; metrics: AdminReportMetric[] }> = [
  { id: 'users', title: 'User Reports', description: 'Understand your growing learner community', icon: 'people-outline', color: '#2563EB', metrics: [
    { title: 'Total Users', value: '2,540', note: 'All registered users', icon: 'people-outline', color: '#2563EB', color2: '#60A5FA' }, { title: 'New Users', value: '500+', note: 'Registered in last 30 days', icon: 'person-add-outline', color: '#059669', color2: '#34D399' }, { title: 'Active Users', value: '1,259', note: 'Logged in last 30 days', icon: 'person-circle-outline', color: '#7C3AED', color2: '#C084FC' }, { title: 'Exam Wise Users', value: '1,359', note: 'Users who took last exam', icon: 'document-text-outline', color: '#EA580C', color2: '#FBBF24' },
  ] },
  { id: 'subscriptions', title: 'Subscription Reports', description: 'Monitor plans, renewals and active members', icon: 'card-outline', color: '#7C3AED', metrics: [
    { title: 'JEE Subscription', value: '1,280', note: 'JEE plan users', icon: 'grid-outline', color: '#059669', color2: '#34D399' }, { title: 'NEET Subscription', value: '980', note: 'NEET plan users', icon: 'grid-outline', color: '#2563EB', color2: '#60A5FA' }, { title: 'CET Subscription', value: '620', note: 'CET plan users', icon: 'grid-outline', color: '#0891B2', color2: '#22D3EE' }, { title: 'Total Subscriptions', value: '3,560', note: 'All subscriptions', icon: 'card-outline', color: '#7C3AED', color2: '#C084FC' }, { title: 'Active Subscription', value: '2,980', note: 'Currently active', icon: 'checkmark-circle-outline', color: '#DB2777', color2: '#F472B6' }, { title: 'Expired Subscription', value: '580', note: 'Expired plans', icon: 'time-outline', color: '#EA580C', color2: '#FBBF24' },
  ] },
  { id: 'revenue', title: 'Revenue Reports', description: 'Keep track of your platform performance', icon: 'cash-outline', color: '#059669', metrics: [
    { title: 'Total Revenue', value: '₹4,85,000', note: 'All time revenue', icon: 'cash-outline', color: '#2563EB', color2: '#60A5FA' }, { title: 'JEE Revenue', value: '₹1,92,000', note: 'JEE plan revenue', icon: 'cash-outline', color: '#059669', color2: '#34D399' }, { title: 'NEET Revenue', value: '₹1,46,000', note: 'NEET plan revenue', icon: 'cash-outline', color: '#9333EA', color2: '#D8B4FE' }, { title: 'CET Revenue', value: '₹98,000', note: 'CET plan revenue', icon: 'cash-outline', color: '#EA580C', color2: '#FBBF24' }, { title: 'Daily Revenue', value: '₹28,500', note: "Today's revenue", icon: 'cash-outline', color: '#7C3AED', color2: '#A78BFA' }, { title: 'Monthly Revenue', value: '₹3,12,000', note: "This month's revenue", icon: 'cash-outline', color: '#0891B2', color2: '#22D3EE' }, { title: 'Yearly Revenue', value: '₹28,76,000', note: "This year's revenue", icon: 'cash-outline', color: '#16A34A', color2: '#A3E635' },
  ] },
];
export const ADMIN_REPORT_SUMMARY: AdminReportMetric[] = [
  { title: 'Total Users', value: '12,850', note: '+12%', icon: 'people-outline', color: '#6D28D9', color2: '#A78BFA' }, { title: 'Exam Attempts', value: '8,240', note: '+18%', icon: 'document-text-outline', color: '#1D4ED8', color2: '#38BDF8' }, { title: 'Successful Attempts', value: '6,730', note: '+15%', icon: 'checkmark-circle-outline', color: '#047857', color2: '#34D399' }, { title: 'Total Revenue', value: '₹4,85,000', note: '+20%', icon: 'cash-outline', color: '#C2410C', color2: '#FBBF24' },
];
export const ADMIN_REPORT_CHARTS: Record<AdminReportRange, { labels: string[]; first: number[]; second: number[]; total: string; categories: number[] }> = {
  'Last 1 day': { labels: ['6a', '9a', '12p', '3p', '6p', '9p'], first: [24, 38, 58, 72, 88, 49], second: [18, 29, 46, 61, 72, 38], total: '126', categories: [42, 28, 18, 12] },
  'Last 1 week': { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], first: [48, 62, 76, 82, 94, 104, 115], second: [37, 52, 66, 71, 84, 96, 110], total: '1,940', categories: [36, 29, 21, 14] },
  'Last 1 month': { labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'], first: [52, 76, 91, 112], second: [39, 63, 78, 96], total: '8,240', categories: [35, 30, 20, 15] },
  'Last 30 days': { labels: ['1-6', '7-12', '13-18', '19-24', '25-30'], first: [42, 67, 84, 105, 116], second: [33, 54, 71, 89, 98], total: '8,240', categories: [35, 30, 20, 15] },
  'Last 3 months': { labels: ['Sep', 'Oct', 'Nov'], first: [67, 91, 116], second: [54, 76, 98], total: '22,460', categories: [34, 31, 20, 15] },
  'Last 6 months': { labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], first: [50, 63, 76, 88, 102, 116], second: [42, 52, 64, 74, 86, 98], total: '41,820', categories: [33, 31, 21, 15] },
  'Last 1 year': { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], first: [40, 48, 56, 64, 70, 78, 83, 91, 98, 105, 112, 120], second: [32, 39, 45, 51, 59, 64, 72, 78, 82, 88, 95, 102], total: '82,560', categories: [32, 31, 22, 15] },
};
export const ADMIN_REPORT_RECORDS: Record<AdminReportId, string[][]> = {
  users: [['Aarav Sharma', 'aarav.sharma@email.com', 'JEE Main', 'Active'], ['Ananya Patel', 'ananya.patel@email.com', 'NEET UG', 'Active'], ['Vihaan Kumar', 'vihaan.k@email.com', 'CET', 'New'], ['Diya Shah', 'diya.shah@email.com', 'JEE Advanced', 'Active']],
  subscriptions: [['JEE Pro · 12 months', 'Aarav Sharma', '12 Jan 2026', 'Active'], ['NEET Plus · 6 months', 'Ananya Patel', '04 Feb 2026', 'Active'], ['CET Starter · 3 months', 'Vihaan Kumar', '19 Feb 2026', 'Expiring soon'], ['JEE Pro · 12 months', 'Diya Shah', '28 Jan 2026', 'Active']],
  revenue: [['JEE Pro subscription', 'Aarav Sharma', '04 Nov 2026', '₹4,999'], ['NEET Plus subscription', 'Ananya Patel', '03 Nov 2026', '₹3,499'], ['CET Starter subscription', 'Vihaan Kumar', '02 Nov 2026', '₹1,999'], ['JEE Pro subscription', 'Diya Shah', '01 Nov 2026', '₹4,999']],
};
export const adminReportsTheme = StyleSheet.create({
  page: { maxWidth: 1600, width: '100%', alignSelf: 'center', paddingHorizontal: 20, paddingTop: 22, paddingBottom: 38, gap: 10 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 12 },
  summaryGridWide: { flexWrap: 'nowrap' },
  summaryCard: { flexBasis: '47%', flexGrow: 1, minHeight: 126, overflow: 'hidden', borderWidth: 1, borderColor: '#FFFFFF60', borderRadius: 22, padding: 0, backgroundColor: '#FFFFFF', shadowColor: '#273455', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  summaryFill: { minHeight: 126, flex: 1, padding: 16, justifyContent: 'space-between' },
  summaryCardWide: { flexBasis: '23%', flexGrow: 1 },
  trendBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 16, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: '#FFFFFFD9' },
  hero: { minHeight: 200, marginBottom: 12, padding: 24, justifyContent: 'center', borderRadius: 22, overflow: 'hidden', shadowColor: '#4031B4', shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.17, shadowRadius: 14, elevation: 4 },
  heroCopy: { flex: 1, paddingRight: 55 }, heroEyebrow: { color: '#C9C2E3', fontSize: 10, fontWeight: '800', letterSpacing: 1.1 }, heroTitle: { color: '#FFFFFF', fontSize: 27, lineHeight: 33, fontWeight: '800', marginTop: 5 }, heroSubtitle: { color: '#E6E4FF', fontSize: 12, lineHeight: 18, marginTop: 4 },
  heroIcon: { position: 'absolute', top: 27, right: 22, width: 54, height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: '#FFFFFF2B' },
  heroCircleOne: { position: 'absolute', width: 185, height: 185, top: -52, right: -5, borderRadius: 100, backgroundColor: '#FFFFFF14' },
  heroCircleTwo: { position: 'absolute', width: 118, height: 118, bottom: -80, right: 65, borderRadius: 60, backgroundColor: '#15A9D928' },
  heroRange: { height: 42, alignSelf: 'flex-start', minWidth: 152, marginTop: 13, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderRadius: 13, backgroundColor: '#FFFFFF' },
  rangeSelected: { color: COLORS.heading, fontSize: 11, fontWeight: '700' },
  metricValue: { color: COLORS.heading, fontSize: 26, fontWeight: '800', marginTop: 0 },
  performanceCard: { padding: 18, borderRadius: 22 },
  chartWrap: { minHeight: 205, position: 'relative', marginTop: 10 },
  chartGridLines: { position: 'absolute', left: 0, right: 0, top: 9, bottom: 25, justifyContent: 'space-between' },
  gridLine: { height: 1, backgroundColor: '#E9EDF5' },
  chartTooltip: { position: 'absolute', top: 3, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6E2F8', elevation: 2 }, chartTooltipText: { color: COLORS.heading, fontSize: 10, fontWeight: '700' },
  detailGrid: { gap: 12 }, detailGridWide: { flexDirection: 'row', alignItems: 'stretch' },
  detailPanel: { flex: 1, padding: 16, marginBottom: 0, borderRadius: 20 },
  panelTitle: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  viewAll: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#F1EBFF' },
  viewAllText: { color: COLORS.purple, fontSize: 10, fontWeight: '800' },
  examHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: '#F8F7FD' },
  examHeaderName: { flex: 1, color: COLORS.muted, fontSize: 9, fontWeight: '700' }, examHeaderCount: { width: 56, color: COLORS.muted, textAlign: 'right', fontSize: 9, fontWeight: '700' }, examHeaderRate: { width: 100, color: COLORS.muted, textAlign: 'right', fontSize: 9, fontWeight: '700' },
  examNameWrap: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 5 },
  rateWrap: { width: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 5 }, rateTrack: { width: 42, height: 6, overflow: 'hidden', borderRadius: 4, backgroundColor: '#E8ECF3' }, rateFill: { height: 6, borderRadius: 4, backgroundColor: '#36C99A' },
  activityIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  recentUsers: { padding: 0, overflow: 'hidden', borderRadius: 20, marginBottom: 4 },
  recentHeader: { padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  filterButton: { minHeight: 34, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 18, backgroundColor: '#F1EBFF' }, filterButtonText: { color: COLORS.purple, fontSize: 10, fontWeight: '700' },
  recentTableHead: { minHeight: 36, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F2EFFF', borderTopWidth: 1, borderColor: '#EEEAF9' },
  recentTableHeading: { flex: 1, color: COLORS.purple, fontSize: 9, fontWeight: '800', textTransform: 'uppercase' },
  recentTableRow: { minHeight: 47, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: '#E9ECF4' }, recentTableAlternate: { backgroundColor: '#FAF9FE' },
  recentTableCell: { flex: 1, color: COLORS.muted, fontSize: 10 }, recentUserName: { color: COLORS.heading, fontWeight: '800' },
  userStatus: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 }, statusDot: { width: 7, height: 7, borderRadius: 4 }, userStatusText: { fontSize: 10, fontWeight: '700' },
  emptyText: { color: COLORS.muted, fontSize: 12, textAlign: 'center', padding: 18 },
  modalOverlay: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#11182770' }, rangeModal: { width: '100%', maxWidth: 440, alignSelf: 'center', padding: 18, borderRadius: 18, backgroundColor: COLORS.white }, modalTitle: { color: COLORS.heading, fontSize: 17, fontWeight: '800', marginBottom: 12 },
  rangeOption: { minHeight: 40, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 9 }, rangeOptionActive: { backgroundColor: '#F1EDFF' }, rangeOptionText: { color: COLORS.darkGray, fontSize: 12 }, rangeOptionTextActive: { color: COLORS.purple, fontWeight: '800' },
  filterLabel: { color: COLORS.darkGray, fontSize: 11, fontWeight: '700', marginTop: 8, marginBottom: 6 }, searchInput: { minHeight: 42, paddingHorizontal: 11, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, color: COLORS.heading, fontSize: 12 }, statusChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, statusChoice: { paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border, borderRadius: 18 }, statusChoiceActive: { backgroundColor: '#F0EDFF', borderColor: COLORS.purple }, statusChoiceText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '600' }, statusChoiceTextActive: { color: COLORS.purple }, filterModalActions: { marginTop: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, clearFilters: { color: COLORS.purple, fontSize: 11, fontWeight: '700' },
  reportTabs: { gap: 7, paddingVertical: 14 },
  tab: { minHeight: 36, paddingHorizontal: 12, borderWidth: 1, borderColor: COLORS.border, borderRadius: 18, backgroundColor: COLORS.white, justifyContent: 'center' },
  tabActive: { backgroundColor: COLORS.purple, borderColor: COLORS.purple },
  tabText: { color: COLORS.darkGray, fontSize: 11, fontWeight: '700' },
  tabTextActive: { color: COLORS.white },
  filters: { gap: 6, paddingVertical: 10 },
  filter: { paddingHorizontal: 9, paddingVertical: 7, borderWidth: 1, borderColor: COLORS.border, borderRadius: 15 },
  filterActive: { backgroundColor: '#F0EDFF', borderColor: COLORS.purple },
  filterText: { color: COLORS.darkGray, fontSize: 9, fontWeight: '700' },
  filterTextActive: { color: COLORS.purple },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metricGridWide: { justifyContent: 'space-between' },
  metric: { flexBasis: '46%', flexGrow: 1, minHeight: 91, padding: 10 },
  metricValue: { color: COLORS.heading, fontSize: 17, fontWeight: '800', marginTop: 7 },
  chart: { height: 205, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', borderBottomWidth: 1, borderColor: COLORS.border, marginTop: 15, paddingHorizontal: 3 },
  chartColumn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  bars: { height: 170, flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  bar: { width: 11, borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  chartLabel: { color: COLORS.muted, fontSize: 8, marginTop: 6, marginBottom: 5 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 14, paddingTop: 11 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: COLORS.darkGray, fontSize: 9 },
  tableHead: { flexDirection: 'row', gap: 5, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tableRow: { flexDirection: 'row', gap: 5, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tableCell: { flex: 1, color: COLORS.darkGray, fontSize: 9 },
  tableHeadText: { flex: 1, color: COLORS.heading, fontSize: 9, fontWeight: '800' },
});

export const adminReportsScreenStyles = StyleSheet.create({ metricHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, iconBox: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, metricNote: { color: COLORS.green, fontSize: 9, fontWeight: '800' }, metricTitle: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700', marginTop: 7 }, reportCard: { marginBottom: 12 }, reportHead: { flexDirection: 'row', alignItems: 'center', gap: 9 }, reportCopy: { flex: 1 }, share: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#F0EDFF' }, rangeTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }, sectionLabel: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 }, total: { color: COLORS.heading, fontSize: 11, fontWeight: '800' }, metricPanel: { marginBottom: 12 }, panelHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 }, metricCard: { borderColor: COLORS.border, backgroundColor: '#FAFBFF' }, records: { marginBottom: 16 }, export: { minHeight: 34, paddingHorizontal: 9, borderWidth: 1, borderColor: '#E3DFFF', borderRadius: 9, flexDirection: 'row', alignItems: 'center', gap: 4 }, exportText: { color: COLORS.purple, fontSize: 10, fontWeight: '700' }, firstCell: { color: COLORS.heading, fontWeight: '700' }, amountCell: { color: COLORS.heading, fontWeight: '800', textAlign: 'right' }, breadcrumb: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 }, breadcrumbText: { color: COLORS.purple, fontSize: 11, fontWeight: '700' }, rangePicker: { marginTop: 13 }, groupHeading: { color: COLORS.heading, fontSize: 15, fontWeight: '800', marginTop: 18, marginBottom: 10 }, groupCard: { padding: 12, marginBottom: 12 }, detailCard: { padding: 14, marginBottom: 12 }, detailValue: { color: COLORS.heading, fontSize: 28, fontWeight: '800', marginTop: 12 }, examRow: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 7, borderTopWidth: 1, borderTopColor: COLORS.border }, examName: { flex: 1, color: COLORS.darkGray, fontSize: 10 }, examAttempts: { width: 48, color: COLORS.heading, textAlign: 'right', fontSize: 10, fontWeight: '700' }, examRate: { width: 34, color: COLORS.green, textAlign: 'right', fontSize: 10, fontWeight: '800' }, activity: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, borderTopWidth: 1, borderTopColor: COLORS.border }, activityTitle: { color: COLORS.heading, fontSize: 11, fontWeight: '700' } });
