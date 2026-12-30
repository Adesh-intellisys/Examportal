import { StyleSheet } from 'react-native';
import { COLORS } from './admin-colors';

export const adminSettingsResponsiveStyles = StyleSheet.create({
  pageContent: { gap: 12, paddingBottom: 36 },
  hero: { minHeight: 148, marginBottom: 1, padding: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderRadius: 19, overflow: 'hidden', shadowColor: '#4131B2', shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.16, shadowRadius: 14, elevation: 4 },
  heroCompact: { minHeight: 132, padding: 16, alignItems: 'flex-start', justifyContent: 'center' },
  heroCopy: { flex: 1 }, heroEyebrow: { color: '#DDD9FF', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 }, heroTitle: { color: '#FFFFFF', fontSize: 24, lineHeight: 30, fontWeight: '800', marginTop: 5 }, heroSubtitle: { color: '#E3E4FF', fontSize: 12, marginTop: 4 },
  heroIcon: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: '#FFFFFF2B' },
  mainTabs: { minHeight: 62, padding: 6, flexDirection: 'row', gap: 7, borderWidth: 1, borderColor: '#DFE5F2', borderRadius: 16, backgroundColor: '#FFFFFF', elevation: 2 },
  mainTab: { flex: 1, minHeight: 49, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 12 },
  mainTabActive: { borderWidth: 1, borderColor: '#B9D6FF', backgroundColor: '#E8F2FF' },
  mainTabText: { color: COLORS.muted, fontSize: 12, fontWeight: '700' }, mainTabTextActive: { color: '#1D5DA8', fontSize: 12, fontWeight: '800' },
  supportCount: { overflow: 'hidden', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 9, color: COLORS.purple, backgroundColor: '#F0EDFF', fontSize: 9, fontWeight: '800' },
  sectionHeading: { color: COLORS.heading, fontSize: 17, fontWeight: '800', marginTop: 3 },
  sectionTabsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingVertical: 0 },
  sectionTabsMobile: { rowGap: 8 }, sectionTabsTablet: { rowGap: 9 }, sectionTabsWide: { rowGap: 10 },
  sectionTabMobile: { width: '48%', minWidth: 0, minHeight: 106, alignItems: 'center', justifyContent: 'center', gap: 7 },
  sectionTabTablet: { width: '31.5%', minWidth: 0, minHeight: 112, alignItems: 'center', justifyContent: 'center', gap: 7 },
  sectionTabWide: { width: '15.7%', minWidth: 0, minHeight: 124, alignItems: 'center', justifyContent: 'center', gap: 8 },
  sectionTabSelected: { borderWidth: 2, borderColor: COLORS.purple, backgroundColor: '#F0EDFF' },
  sectionIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  settingsPanel: { padding: 17, borderTopWidth: 4, borderTopColor: COLORS.purple },
  fieldsGrid: { gap: 10 }, fieldsGridWide: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12, rowGap: 4 },
  settingField: { width: '100%' }, settingFieldWide: { width: '48%' }, settingFieldFull: { width: '100%' },
  saveButton: { minHeight: 42, paddingHorizontal: 11 }, saveButtonText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  saved: { color: COLORS.green, fontSize: 11, fontWeight: '700', marginTop: -4 },
});

export type AdminSettingsKey = 'platformName' | 'websiteUrl' | 'supportEmail' | 'description' | 'language' | 'timezone' | 'maintenanceMode' | 'examDuration' | 'passingScore' | 'negativeMarking' | 'trialPeriod' | 'autoRenew' | 'defaultPlan' | 'currency' | 'paymentGateway' | 'refundsEnabled' | 'emailNotifications' | 'supportAlerts' | 'weeklyReport' | 'twoFactorAuth' | 'sessionTimeout' | 'passwordExpiry';
export type AdminSettingsValues = Record<AdminSettingsKey, string | boolean>;
export type AdminSettingField = { key: AdminSettingsKey; label: string; type: 'text' | 'number' | 'email' | 'url' | 'textarea' | 'select' | 'toggle'; options?: string[]; hint?: string };
export const ADMIN_SETTINGS_INITIAL_VALUES: AdminSettingsValues = {
  platformName: 'Examportal', websiteUrl: 'https://examhub.com', supportEmail: 'support@examhub.com', description: 'Your trusted learning platform for JEE, NEET, CET and more.', language: 'English', timezone: 'Asia/Kolkata', maintenanceMode: false,
  examDuration: '180', passingScore: '40', negativeMarking: true, trialPeriod: '7', autoRenew: true, defaultPlan: 'Premium Annual', currency: 'INR (₹)', paymentGateway: 'Razorpay', refundsEnabled: true,
  emailNotifications: true, supportAlerts: true, weeklyReport: false, twoFactorAuth: true, sessionTimeout: '30', passwordExpiry: '90',
};
export const ADMIN_SETTINGS_SECTIONS: Array<{ id: string; label: string; description: string; icon: string; color: string; fields: AdminSettingField[] }> = [
  { id: 'general', label: 'General Settings', description: 'Basic platform information', icon: 'settings-outline', color: '#2563EB', fields: [
    { key: 'platformName', label: 'Platform Name', type: 'text' }, { key: 'websiteUrl', label: 'Website URL', type: 'url' }, { key: 'description', label: 'Platform Description', type: 'textarea' }, { key: 'supportEmail', label: 'Support Email', type: 'email' }, { key: 'language', label: 'Default Language', type: 'select', options: ['English', 'Hindi'] }, { key: 'timezone', label: 'Timezone', type: 'select', options: ['Asia/Kolkata', 'UTC', 'Asia/Dubai'] }, { key: 'maintenanceMode', label: 'Maintenance Mode', type: 'toggle', hint: 'Temporarily restrict student access while making updates.' },
  ] },
  { id: 'exams', label: 'Exam Settings', description: 'Exam and assessment defaults', icon: 'document-text-outline', color: '#059669', fields: [
    { key: 'examDuration', label: 'Default Exam Duration (minutes)', type: 'number' }, { key: 'passingScore', label: 'Passing Score (%)', type: 'number' }, { key: 'negativeMarking', label: 'Enable Negative Marking', type: 'toggle', hint: 'Apply configured negative marks to incorrect answers.' },
  ] },
  { id: 'subscriptions', label: 'Subscription Settings', description: 'Plans and renewals', icon: 'card-outline', color: '#7C3AED', fields: [
    { key: 'trialPeriod', label: 'Free Trial (days)', type: 'number' }, { key: 'defaultPlan', label: 'Default Subscription Plan', type: 'text' }, { key: 'autoRenew', label: 'Allow Automatic Renewal', type: 'toggle', hint: 'Let students automatically renew an active plan.' },
  ] },
  { id: 'payments', label: 'Payment Settings', description: 'Currency and payment options', icon: 'wallet-outline', color: '#EA580C', fields: [
    { key: 'currency', label: 'Display Currency', type: 'select', options: ['INR (₹)', 'USD ($)', 'AED'] }, { key: 'paymentGateway', label: 'Payment Gateway', type: 'select', options: ['Razorpay', 'Stripe', 'PayPal'] }, { key: 'refundsEnabled', label: 'Enable Refund Requests', type: 'toggle', hint: 'Allow students to submit refund requests from their account.' },
  ] },
  { id: 'notifications', label: 'Notification Settings', description: 'Email and alert preferences', icon: 'notifications-outline', color: '#DB2777', fields: [
    { key: 'supportEmail', label: 'Notification Email', type: 'email' }, { key: 'emailNotifications', label: 'Email Notifications', type: 'toggle', hint: 'Send important account and platform updates by email.' }, { key: 'supportAlerts', label: 'New Support Ticket Alerts', type: 'toggle', hint: 'Notify admins when a student submits a support ticket.' }, { key: 'weeklyReport', label: 'Weekly Admin Summary', type: 'toggle', hint: 'Send a weekly activity report to the admin team.' },
  ] },
  { id: 'security', label: 'Security Settings', description: 'Access and account security', icon: 'shield-checkmark-outline', color: '#0891B2', fields: [
    { key: 'twoFactorAuth', label: 'Two-Factor Authentication', type: 'toggle', hint: 'Require a second verification step for admin accounts.' }, { key: 'sessionTimeout', label: 'Session Timeout (minutes)', type: 'number' }, { key: 'passwordExpiry', label: 'Password Expiry (days)', type: 'number' },
  ] },
];
export const ADMIN_SETTINGS_ITEMS = ADMIN_SETTINGS_SECTIONS.map((section) => section.label);
export const adminSettingsTheme = StyleSheet.create({ sectionTabs: { gap: 8, paddingVertical: 14 }, sectionTab: { minWidth: 128, padding: 11, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, backgroundColor: COLORS.white }, sectionTabActive: { borderColor: COLORS.purple, backgroundColor: '#F0EDFF' }, sectionTitle: { color: COLORS.heading, fontSize: 12, fontWeight: '800' }, sectionHint: { color: COLORS.muted, fontSize: 9, marginTop: 4 }, panel: { marginBottom: 14 }, fieldLabel: { color: COLORS.darkGray, fontSize: 11, fontWeight: '700', marginTop: 14, marginBottom: 5 }, fieldHint: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 3 }, inputArea: { minHeight: 82, textAlignVertical: 'top', paddingTop: 11 }, toggleRow: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 10 }, toggleCopy: { flex: 1, paddingVertical: 8 }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, choice: { paddingHorizontal: 11, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9 }, choiceActive: { borderColor: COLORS.purple, backgroundColor: '#F0EDFF' }, choiceText: { color: COLORS.darkGray, fontSize: 11, fontWeight: '700' }, choiceTextActive: { color: COLORS.purple }, saveRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 14 }, saved: { color: COLORS.green, fontSize: 11, fontWeight: '700' }, supportCard: { marginTop: 2, flexDirection: 'row', alignItems: 'center', gap: 10 } });

export const adminSettingsScreenStyles = StyleSheet.create({ tabHead: { flexDirection: 'row', alignItems: 'center', gap: 6 }, activeTitle: { color: COLORS.purple }, sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 5 }, sectionIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12 }, fieldTitle: { color: COLORS.heading, fontSize: 12, fontWeight: '700' }, supportIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: '#F0EDFF', alignItems: 'center', justifyContent: 'center' }, disabled: { opacity: 0.6 } });
