import { StyleSheet } from 'react-native';
import { COLORS as BASE_COLORS } from './admin-colors';

export const ADMIN_USER_COLORS = { primary: BASE_COLORS.purple, secondary: '#5141DB', background: BASE_COLORS.background, white: BASE_COLORS.white, text: BASE_COLORS.heading, muted: BASE_COLORS.muted, border: '#DFE5F2', green: '#16A34A', red: '#DC2626', lightPurple: '#F0EDFF' } as const;
export const adminUsersTheme = StyleSheet.create({ screen: { flex: 1, backgroundColor: ADMIN_USER_COLORS.background }, panel: { backgroundColor: ADMIN_USER_COLORS.white, borderWidth: 1, borderColor: ADMIN_USER_COLORS.border, borderRadius: 16, shadowColor: '#17264B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.045, shadowRadius: 10, elevation: 2 }, input: { minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: ADMIN_USER_COLORS.border, borderRadius: 10, color: ADMIN_USER_COLORS.text, backgroundColor: ADMIN_USER_COLORS.white }, chip: { borderRadius: 16, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: ADMIN_USER_COLORS.border } });

const COLORS = ADMIN_USER_COLORS;

export const adminUsersScreenStyles = StyleSheet.create({
  pageContent: { width: '100%', maxWidth: 1320, alignSelf: 'center', padding: 13, paddingBottom: 34, gap: 12 },
  hero: { minHeight: 130, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderRadius: 18, overflow: 'hidden', shadowColor: '#4131B2', shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.17, shadowRadius: 14, elevation: 4 },
  heroCompact: { minHeight: 0, padding: 16, flexDirection: 'column', alignItems: 'flex-start', gap: 13 },
  heroWide: { minHeight: 118, paddingHorizontal: 25 },
  heroCopy: { flex: 1 },
  heroTitle: { color: '#FFFFFF', fontSize: 25, lineHeight: 31, fontWeight: '800', letterSpacing: -0.4 },
  heroSubtitle: { marginTop: 5, color: '#E3E4FF', fontSize: 12, lineHeight: 18 },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    gap: 8,
  },

  headerInfo: {
    flex: 1,
  },

  title: {
    fontSize: 25,
    lineHeight: 31,
    fontWeight: "800",
    letterSpacing: -0.4,
    color: "#FFFFFF",
  },

  subtitle: {
    color: "#E3E4FF",
    fontSize: 13,
    marginTop: 4,
  },

  addButton: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    borderRadius: 11,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },

  addButtonText: {
    color: COLORS.primary,
    fontWeight: "bold",
    fontSize: 13,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    width: '100%',
    minHeight: 46,
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filtersPanel: { padding: 11, gap: 9, borderWidth: 1, borderColor: '#DFE5F2', borderRadius: 16, backgroundColor: '#FFFFFF', shadowColor: '#17264B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
  filtersWide: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end' },
  searchWide: { flex: 1.5, minWidth: 230 },
  filterGroup: { flexGrow: 1, minWidth: 150 },
  resetButton: { minHeight: 40, minWidth: 82, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, paddingHorizontal: 10, borderWidth: 1, borderColor: '#DFE5F2', borderRadius: 10, backgroundColor: '#FFFFFF' },
  resetText: { color: COLORS.text, fontSize: 11, fontWeight: '700' },

  searchIcon: {
    fontSize: 25,
    color: COLORS.muted,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    height: 46,
    color: COLORS.text,
    fontSize: 14,
  },

  filterHeading: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.3,
    color: COLORS.muted,
    marginBottom: 2,
  },

  chipContainer: {
    paddingHorizontal: 0,
    paddingTop: 3,
    paddingBottom: 2,
    gap: 8,
  },

  chip: {
    borderWidth: 1,
    borderColor: "#D8DEE9",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.white,
  },

  selectedChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  chipText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "500",
  },

  selectedChipText: {
    color: COLORS.white,
  },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 3,
    marginBottom: 0,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },

  countText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  listSubtitle: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  countBadge: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 11, backgroundColor: '#EDEAFF' },

  userCard: {
    backgroundColor: COLORS.white,
    width: '100%',
    marginBottom: 0,
    padding: 13,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#DFE5F2",
    shadowColor: '#17264B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  userCardWide: { padding: 17 },

  userTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E8E4FF",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
  },

  avatarText: {
    color: COLORS.primary,
    fontWeight: "bold",
    fontSize: 18,
  },

  userInfo: {
    flex: 1,
    marginLeft: 11,
  },

  userName: {
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.text,
  },

  userEmail: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },

  userMobile: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },

  moreButton: {
    width: 35,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
  },

  moreText: {
    fontSize: 27,
    color: "#475569",
  },

  userDetails: {
    flexDirection: "row",
    flexWrap: 'wrap',
    justifyContent: "space-between",
    gap: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#EDF0F4",
    paddingVertical: 12,
    marginTop: 13,
  },

  detailLabel: {
    fontSize: 8,
    color: COLORS.muted,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 5,
  },

  detailValue: {
    fontSize: 12,
    color: "#334155",
    fontWeight: "bold",
  },
  detailCell: { minWidth: '21%', flexGrow: 1 },
  lastActiveCell: { minWidth: '21%', flexGrow: 1, justifyContent: 'center' },
  detailPill: { alignSelf: 'flex-start', overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 7, fontSize: 10, fontWeight: '800' },
  examJee: { color: '#2558C9', backgroundColor: '#E7EEFF' },
  examNeet: { color: '#087F5B', backgroundColor: '#DDF8EA' },
  examCet: { color: '#B66A00', backgroundColor: '#FFF0D8' },
  examFmge: { color: '#3464CC', backgroundColor: '#E6F0FF' },
  premiumPill: { color: '#5946D9', backgroundColor: '#EFEDFF' },
  freePill: { color: '#53627D', backgroundColor: '#EEF1F5' },
  expiredPill: { color: '#C23E4F', backgroundColor: '#FFF0F1' },
  statusBadge: { alignSelf: 'flex-start', minHeight: 26, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 15 },
  statusActive: { backgroundColor: '#E8F7EF' },
  statusInactive: { backgroundColor: '#F1F2F5' },
  statusDot: { width: 6, height: 6, borderRadius: 4 },
  statusDotActive: { backgroundColor: '#1BA56C' },
  statusDotInactive: { backgroundColor: '#A5ADBA' },
  userMobileIcon: { color: COLORS.primary, fontWeight: '800' },

  statusText: {
    fontSize: 12,
    fontWeight: "bold",
  },

  activeText: {
    color: COLORS.green,
  },

  inactiveText: {
    color: COLORS.red,
  },

  lastActive: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 10,
  },

  emptyContainer: {
    padding: 35,
    alignItems: "center",
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 25,
  },

  pageButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 7,
  },

  disabledButton: {
    backgroundColor: "#A5B4C9",
  },

  pageButtonText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 12,
  },

  pageNumber: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "600",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },

  actionModal: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 20,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.text,
  },

  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF0F4",
  },

  actionIcon: {
    fontSize: 19,
    width: 35,
    color: "#475569",
  },

  actionText: {
    fontSize: 15,
    color: "#334155",
    fontWeight: "500",
  },

  deleteText: {
    fontSize: 15,
    color: COLORS.red,
    fontWeight: "500",
  },

  // View modal
  formModal: {
    width: "100%",
    maxWidth: 430,
    maxHeight: "90%",
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
  },

  viewProfile: {
    alignItems: "center",
    paddingVertical: 15,
  },

  viewProfileName: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text,
    marginTop: 10,
  },

  viewProfileEmail: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },

  viewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF0F4",
  },

  viewLabel: {
    fontSize: 13,
    color: COLORS.muted,
  },

  viewValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "600",
    maxWidth: "60%",
    textAlign: "right",
  },

  // Form modal overlay
  formOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.50)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 20,
  },

  keyboardContainer: {
    width: "100%",
    flex: 1,
    justifyContent: "center",
  },

  userFormModal: {
    width: "100%",
    maxWidth: 460,
    maxHeight: "100%",
    alignSelf: "center",
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: "hidden",
    paddingTop: 20,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },

  modalSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 5,
  },

  closeButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },

  closeIcon: {
    fontSize: 20,
    color: COLORS.muted,
  },

  formScroll: {
    flexGrow: 0,
  },

  formScrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },

  // Profile picture section
  profileUploadSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F7FF",
    borderWidth: 1,
    borderColor: "#DDE3F5",
    borderRadius: 12,
    padding: 13,
    marginBottom: 20,
    gap: 14,
  },

  profilePreview: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: "#E8E4FF",
    borderWidth: 2,
    borderColor: "#E7A83E",
    justifyContent: "center",
    alignItems: "center",
    overflow: "visible",
  },

  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 39,
  },

  profileInitial: {
    fontSize: 29,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  cameraBadge: {
    position: "absolute",
    bottom: -3,
    right: -3,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },

  cameraText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "bold",
  },

  profileUploadInfo: {
    flex: 1,
  },

  profileTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.text,
  },

  profileSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 5,
    lineHeight: 16,
  },

  photoButtons: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 9,
    gap: 8,
  },

  chooseImageButton: {
    backgroundColor: COLORS.lightPurple,
    borderWidth: 1,
    borderColor: "#D9D2FF",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
  },

  chooseImageText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "bold",
  },

  removeImageButton: {
    paddingHorizontal: 7,
    paddingVertical: 7,
  },

  removeImageText: {
    color: COLORS.red,
    fontSize: 11,
    fontWeight: "600",
  },

  // Form fields
  fieldContainer: {
    marginBottom: 15,
  },

  fieldLabel: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "bold",
    marginBottom: 8,
  },

  input: {
    height: 46,
    borderWidth: 1,
    borderColor: "#D8DEE9",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },

  formGroup: {
    marginBottom: 14,
  },

  // Form buttons
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 12,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "bold",
  },

  cancelButton: {
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 5,
  },

  cancelText: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: "600",
  },
});
