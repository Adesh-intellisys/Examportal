import { StyleSheet } from 'react-native';
import { COLORS } from './admin-colors';

export const adminNotificationsResponsiveStyles = StyleSheet.create({
  pageContent: { width: '100%', maxWidth: 1600, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 24, gap: 12, paddingBottom: 42 },
  hero: { minHeight: 134, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 13, borderRadius: 18, overflow: 'hidden', shadowColor: '#4131B2', shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.17, shadowRadius: 14, elevation: 4 },
  heroCompact: { minHeight: 0, padding: 16, flexDirection: 'column', alignItems: 'flex-start', gap: 13 },
  heroCopy: { flex: 1 },
  heroEyebrow: { color: '#DAD7FF', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: '#FFFFFF', fontSize: 25, lineHeight: 31, fontWeight: '800', marginTop: 5 },
  heroSubtitle: { color: '#E3E4FF', fontSize: 12, lineHeight: 17, marginTop: 4 },
  heroButton: { minHeight: 44, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderRadius: 10, backgroundColor: '#FFFFFF' },
  heroButtonText: { color: COLORS.purple, fontSize: 11, fontWeight: '800' },
  statsWide: { flexWrap: 'nowrap' },
  statMobile: { width: '48%', flexGrow: 0, flexBasis: '48%', minHeight: 132, padding: 12, alignItems: 'center', justifyContent: 'center', gap: 7 },
  statWide: { width: '24%', flexGrow: 0, flexBasis: '24%', minHeight: 132, alignItems: 'center', justifyContent: 'center', gap: 7 },
  statIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13, elevation: 2 },
  statLabel: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700', textAlign: 'center' },
  searchWrap: { flex: 1, minWidth: 180, minHeight: 44, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#DCE3EF', borderRadius: 10, backgroundColor: '#FFFFFF' },
  searchWrapCompact: { minWidth: 0, width: '100%', flexBasis: '100%' },
  searchInput: { flex: 1, minWidth: 0, borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 3 },
  countBadge: { overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8, color: COLORS.purple, backgroundColor: '#F0EDFF', fontSize: 9, fontWeight: '800' },
  historyPanel: { padding: 0, overflow: 'hidden' },
  historyHead: { minHeight: 68, paddingHorizontal: 18, paddingTop: 13, paddingBottom: 11 },
  filterBar: { marginTop: 0, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#E8ECF4', backgroundColor: '#FAFBFE' },
  audienceFilter: { flex: 1, minWidth: 150, maxWidth: 240 },
  statusFilter: { flex: 1, minWidth: 130, maxWidth: 210 },
  resetFilter: { minHeight: 40, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 10, backgroundColor: '#F0EDFF' },
  resetFilterText: { color: COLORS.purple, fontSize: 10, fontWeight: '800' },
  tableHeader: { minHeight: 44, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 5, borderBottomWidth: 1, borderColor: '#DED9FF', backgroundColor: '#F2F0FF' },
  tableRow: { minHeight: 72, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 5, borderBottomWidth: 1, borderColor: '#E8ECF4' },
  tableIndex: { width: '5%', color: COLORS.muted, fontSize: 10, fontWeight: '700' },
  tableNotification: { width: '32%', paddingRight: 8 },
  tableAudience: { width: '14%' },
  tableWhen: { width: '17%', paddingRight: 6 },
  tableStatus: { width: '11%' },
  tableCreator: { width: '8%' },
  tableActions: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 5 },
  tableLabel: { color: '#4C42A6', fontSize: 8, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.25 },
  tableTitle: { color: COLORS.heading, fontSize: 10, lineHeight: 14, fontWeight: '800' },
  tableMessage: { color: COLORS.muted, fontSize: 9, lineHeight: 13, marginTop: 3 },
  tableValue: { color: COLORS.darkGray, fontSize: 9, lineHeight: 13 },
  audienceBadge: { alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 5, borderRadius: 7, color: '#1555A7', backgroundColor: '#EDF5FF', fontSize: 8, fontWeight: '700' },
  rowStatus: { alignSelf: 'flex-start', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, fontSize: 8, fontWeight: '800' },
  iconAction: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  mobileNotice: { marginHorizontal: 12, marginTop: 10, padding: 12, flexDirection: 'row', alignItems: 'flex-start', gap: 9, borderWidth: 1, borderColor: '#E8EAF3', borderRadius: 12, backgroundColor: '#FFFFFF' },
  mobileCopy: { flex: 1, minWidth: 0 },
  mobileTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  mobileActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 7, marginTop: 9 },
  emptyState: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 5, padding: 20 },
  pagination: { minHeight: 54, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTopWidth: 1, borderColor: '#E8ECF4' },
  pageNumbers: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  pageNumber: { minWidth: 30, height: 30, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 7, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, backgroundColor: '#FFFFFF' },
  pageNumberActive: { borderColor: COLORS.purple, backgroundColor: COLORS.purple },
  pageDisabled: { opacity: 0.4 },
  pageNumberText: { color: COLORS.darkGray, fontSize: 9, fontWeight: '700' },
  pageNumberTextActive: { color: COLORS.white },
});

export type AdminNotificationStatus = 'Draft' | 'Scheduled' | 'Sent';
export type AdminNotificationAudience = 'All Students' | 'JEE Students' | 'NEET Students' | 'CET Students' | 'FMGE Students';
export type AdminNotification = { id: string; title: string; message: string; audience: AdminNotificationAudience; when: string; status: AdminNotificationStatus; createdBy: string };
export const ADMIN_NOTIFICATION_STATUSES = ['Sent', 'Scheduled', 'Draft'] as const;
export const ADMIN_NOTIFICATION_AUDIENCE_FILTERS = ['All Audiences', 'All Students', 'JEE Students', 'NEET Students', 'CET Students', 'FMGE Students'] as const;
export const ADMIN_NOTIFICATION_AUDIENCES: AdminNotificationAudience[] = ['All Students', 'JEE Students', 'NEET Students', 'CET Students', 'FMGE Students'];
export const ADMIN_NOTIFICATION_SAMPLES: AdminNotification[] = [
  { id: '1', title: 'JEE Advanced 2026 Registration Open', message: 'Get ready for JEE Advanced 2026. Registrations are now open.', audience: 'JEE Students', when: 'Oct 5, 2026 · 10:30 AM', status: 'Sent', createdBy: 'Admin' },
  { id: '2', title: 'NEET Advanced 2026 Registration Open', message: 'NEET application dates and registration guidance are now available.', audience: 'NEET Students', when: 'Oct 5, 2026 · 10:30 AM', status: 'Sent', createdBy: 'Admin' },
  { id: '3', title: 'CET Advanced 2026 Registration Open', message: 'Review the latest CET registration information and key dates.', audience: 'CET Students', when: 'Oct 5, 2026 · 10:30 AM', status: 'Sent', createdBy: 'Admin' },
  { id: '4', title: 'JEE Advanced Mock Test Released', message: 'A new full length JEE Advanced mock test is ready to attempt.', audience: 'JEE Students', when: 'Oct 6, 2026 · 9:00 AM', status: 'Sent', createdBy: 'Admin' },
  { id: '5', title: 'NEET Biology Revision Plan', message: "Use this week's focused plan to revise high priority Biology topics.", audience: 'NEET Students', when: 'Oct 6, 2026 · 11:00 AM', status: 'Sent', createdBy: 'Admin' },
  { id: '6', title: 'FMGE 2026 Practice Set Available', message: 'Practice the latest FMGE questions in your student dashboard.', audience: 'FMGE Students', when: 'Oct 7, 2026 · 10:30 AM', status: 'Sent', createdBy: 'Admin' },
  { id: '7', title: 'JEE Mathematics Live Revision', message: 'Join the live session covering calculus and problem solving.', audience: 'JEE Students', when: 'Oct 7, 2026 · 2:00 PM', status: 'Sent', createdBy: 'Admin' },
  { id: '8', title: 'NEET Mock Test Schedule', message: 'Your next full length mock test is scheduled for this weekend.', audience: 'NEET Students', when: 'Oct 8, 2026 · 9:00 AM', status: 'Scheduled', createdBy: 'Admin' },
  { id: '9', title: 'CET Physics Formula Sheet', message: 'Download the updated Physics formula sheet before your next test.', audience: 'CET Students', when: 'Oct 8, 2026 · 12:30 PM', status: 'Sent', createdBy: 'Admin' },
  { id: '10', title: 'October Study Plan', message: 'Your personalized study plan for October is ready in your dashboard.', audience: 'All Students', when: 'Oct 3, 2026 · 8:00 AM', status: 'Sent', createdBy: 'Admin' },
  { id: '11', title: 'FMGE Exam Preparation Webinar', message: 'Save your place for the upcoming exam strategy webinar.', audience: 'FMGE Students', when: 'Oct 11, 2026 · 4:00 PM', status: 'Scheduled', createdBy: 'Admin' },
  { id: '12', title: 'JEE Chemistry Chapter Test', message: 'A new chapter test on organic chemistry is ready for practice.', audience: 'JEE Students', when: 'Oct 9, 2026 · 10:00 AM', status: 'Sent', createdBy: 'Admin' },
  { id: '13', title: 'NEET Previous Year Questions', message: 'Review a curated set of previous year questions this week.', audience: 'NEET Students', when: 'Oct 10, 2026 · 1:00 PM', status: 'Draft', createdBy: 'Admin' },
  { id: '14', title: 'CET Exam Day Checklist', message: 'Check your documents and exam day instructions before you leave.', audience: 'CET Students', when: 'Oct 12, 2026 · 7:00 AM', status: 'Draft', createdBy: 'Admin' },
  { id: '15', title: 'New FMGE Practice Questions', message: 'A fresh set of practice questions has been added to your dashboard.', audience: 'FMGE Students', when: 'Oct 10, 2026 · 12:00 PM', status: 'Draft', createdBy: 'Admin' },
];
export const adminNotificationsTheme = StyleSheet.create({ screen: { flex: 1, backgroundColor: COLORS.background }, statusDraft: { color: COLORS.muted, backgroundColor: '#F1F2F5' }, statusScheduled: { color: '#A66000', backgroundColor: '#FFF4E2' }, statusSent: { color: COLORS.green, backgroundColor: '#E4F8EF' }, noticeCard: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: 14 }, accent: { color: COLORS.purple }, stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }, stat: { flexBasis: '46%', flexGrow: 1, minHeight: 76, padding: 11 }, listRow: { flexDirection: 'row', gap: 9, paddingVertical: 12, borderTopWidth: 1, borderTopColor: COLORS.border }, modalLayer: { flex: 1, justifyContent: 'center', padding: 16 }, scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(7,21,45,0.58)' }, modal: { maxHeight: '94%', backgroundColor: COLORS.white, borderRadius: 17, padding: 18 }, label: { color: COLORS.darkGray, fontSize: 11, fontWeight: '700', marginTop: 13, marginBottom: 5 }, multiline: { minHeight: 95, textAlignVertical: 'top', paddingTop: 11 }, choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, choice: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8 }, choiceActive: { backgroundColor: '#F0EDFF', borderColor: COLORS.purple }, choiceText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' }, choiceTextActive: { color: COLORS.purple }, actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 7, marginTop: 18 }, cancel: { minHeight: 42, paddingHorizontal: 11, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, justifyContent: 'center' } });

export const adminNotificationsScreenStyles = StyleSheet.create({ create: { alignSelf: 'flex-start', marginTop: 13 }, statHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, statIndex: { color: '#C4C9D5', fontSize: 11, fontWeight: '800' }, selectedStat: { borderColor: COLORS.purple, borderWidth: 1.5 }, statValue: { color: COLORS.heading, fontSize: 21, fontWeight: '800' }, toolbar: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 13 }, search: { flex: 1 }, filterButton: { minHeight: 44, maxWidth: 145, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, backgroundColor: COLORS.white }, filterText: { color: COLORS.darkGray, fontSize: 9, fontWeight: '700' }, statusFilters: { gap: 7, paddingVertical: 10 }, chip: { paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: COLORS.border, borderRadius: 17 }, chipActive: { borderColor: COLORS.purple, backgroundColor: '#F0EDFF' }, chipText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' }, chipTextActive: { color: COLORS.purple }, list: { paddingHorizontal: 12 }, listHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 10 }, noticeIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#F0EDFF', alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1 }, title: { color: COLORS.heading, fontSize: 12, fontWeight: '800' }, message: { color: COLORS.darkGray, fontSize: 11, lineHeight: 16, marginTop: 3 }, meta: { color: COLORS.muted, fontSize: 9, marginTop: 5 }, rowActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 11, marginTop: 8 }, action: { color: COLORS.purple, fontSize: 10, fontWeight: '800' }, delete: { color: COLORS.red }, statusBadge: { overflow: 'hidden', borderRadius: 9, paddingHorizontal: 7, paddingVertical: 4, fontSize: 9, fontWeight: '800' }, empty: { textAlign: 'center', padding: 23 }, pagination: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 11, marginTop: 5, gap: 8 }, pageButtons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, pageButton: { paddingHorizontal: 8, paddingVertical: 6 }, pageText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' }, modalTitle: { color: COLORS.heading, fontSize: 19, fontWeight: '800', marginTop: 5 }, counter: { color: COLORS.muted, fontSize: 9, textAlign: 'right', marginTop: 3 }, dateButtons: { flexDirection: 'row', gap: 8 }, dateButton: { flex: 1, minHeight: 41, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9 }, dateText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' }, error: { color: COLORS.red, fontSize: 11, marginTop: 12 }, secondary: { minHeight: 42, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 9 }, secondaryText: { color: COLORS.darkGray, fontSize: 10, fontWeight: '700' }, detailText: { color: COLORS.darkGray, fontSize: 13, lineHeight: 19, marginTop: 12 }, dangerButton: { padding: 11, borderRadius: 9, backgroundColor: COLORS.red }, dangerText: { color: COLORS.white, fontSize: 11, fontWeight: '800' }, toast: { position: 'absolute', bottom: 22, alignSelf: 'center', flexDirection: 'row', gap: 7, alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: COLORS.white, elevation: 6 }, toastText: { color: COLORS.heading, fontSize: 11, fontWeight: '700' } });
