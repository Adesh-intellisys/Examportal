import { StyleSheet } from 'react-native';
import { COLORS as BASE_COLORS } from './admin-colors';

export const ADMIN_USER_COLORS = { primary: BASE_COLORS.purple, secondary: '#5141DB', background: '#F5F6FA', white: BASE_COLORS.white, text: '#172033', muted: '#64748B', border: '#E2E8F0', green: '#16A34A', red: '#DC2626', lightPurple: '#F0EDFF' } as const;
export const adminUsersTheme = StyleSheet.create({ screen: { flex: 1, backgroundColor: ADMIN_USER_COLORS.background }, panel: { backgroundColor: ADMIN_USER_COLORS.white, borderWidth: 1, borderColor: ADMIN_USER_COLORS.border, borderRadius: 14 }, input: { minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: ADMIN_USER_COLORS.border, borderRadius: 10, color: ADMIN_USER_COLORS.text, backgroundColor: ADMIN_USER_COLORS.white }, chip: { borderRadius: 16, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: ADMIN_USER_COLORS.border } });

const COLORS = ADMIN_USER_COLORS;

export const adminUsersScreenStyles = StyleSheet.create({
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
    fontSize: 21,
    fontWeight: "bold",
    color: COLORS.text,
  },

  subtitle: {
    color: "#7B8495",
    fontSize: 13,
    marginTop: 4,
  },

  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 8,
  },

  addButtonText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 13,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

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
    fontSize: 14,
    fontWeight: "bold",
    color: "#374151",
    marginHorizontal: 16,
    marginTop: 16,
  },

  chipContainer: {
    paddingHorizontal: 16,
    paddingTop: 9,
    paddingBottom: 5,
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
    marginHorizontal: 16,
    marginTop: 22,
    marginBottom: 10,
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

  userCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E8EBF1",
    elevation: 2,
  },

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
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#EDF0F4",
    paddingVertical: 12,
    marginTop: 13,
  },

  detailLabel: {
    fontSize: 11,
    color: "#94A3B8",
    marginBottom: 5,
  },

  detailValue: {
    fontSize: 12,
    color: "#334155",
    fontWeight: "bold",
  },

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
