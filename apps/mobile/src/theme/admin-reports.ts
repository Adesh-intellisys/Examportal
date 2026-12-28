import { StyleSheet } from 'react-native';
import { COLORS } from './admin-colors';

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
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  summaryCard: { flexBasis: '47%', flexGrow: 1, minHeight: 90, padding: 11 },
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
  metric: { flexBasis: '46%', flexGrow: 1, minHeight: 91, padding: 10 },
  metricValue: { color: COLORS.heading, fontSize: 17, fontWeight: '800', marginTop: 7 },
  chart: { height: 167, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', borderBottomWidth: 1, borderColor: COLORS.border, marginTop: 15, paddingHorizontal: 3 },
  chartColumn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  bars: { height: 133, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 8, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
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
