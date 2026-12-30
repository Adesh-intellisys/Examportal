
// import { StyleSheet } from "react-native";

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: "#F7F6FC",
//   },

//   header: {
//     height: 65,
//     backgroundColor: "#70458F",
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingHorizontal: 15,
//   },

//   brand: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },

//   brandName: {
//     color: "#FFFFFF",
//     fontSize: 21,
//     fontWeight: "800",
//   },

//   headerRight: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 18,
//   },

//   notificationButton: {
//     padding: 5,
//     position: "relative",
//   },

//   notificationDot: {
//     position: "absolute",
//     top: 3,
//     right: 3,
//     width: 8,
//     height: 8,
//     borderRadius: 5,
//     backgroundColor: "#FF8A9B",
//   },

//   accountButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//   },

//   headerAvatar: {
//     width: 39,
//     height: 39,
//     borderRadius: 22,
//     backgroundColor: "#F4EFFA",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   accountMenu: {
//     position: "absolute",
//     top: 65,
//     right: 12,
//     zIndex: 10,
//     elevation: 8,
//     backgroundColor: "#FFFFFF",
//     padding: 12,
//     borderRadius: 12,
//     width: 155,
//   },

//   menuItem: {
//     paddingVertical: 10,
//     color: "#37224D",
//     fontWeight: "600",
//   },

//   scrollView: {
//     flex: 1,
//   },

//   scrollContent: {
//     padding: 16,
//     paddingBottom: 25,
//   },

//   pageHeading: {
//     marginBottom: 18,
//   },

//   pageTitle: {
//     fontSize: 27,
//     fontWeight: "800",
//     color: "#211A38",
//   },

//   pageDescription: {
//     color: "#77718A",
//     fontSize: 13,
//     marginTop: 5,
//     lineHeight: 20,
//   },

//   editButton: {
//     marginTop: 14,
//     alignSelf: "flex-start",
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//     backgroundColor: "#593477",
//     paddingHorizontal: 17,
//     paddingVertical: 11,
//     borderRadius: 25,
//   },

//   editButtonText: {
//     color: "#FFFFFF",
//     fontWeight: "700",
//     fontSize: 13,
//   },

//   identityCard: {
//     backgroundColor: "#F0ECFA",
//     borderRadius: 15,
//     padding: 18,
//     marginBottom: 17,
//     borderWidth: 1,
//     borderColor: "#E8E1F5",
//   },

//   profileTop: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 15,
//   },

//   photoWrap: {
//     position: "relative",
//   },

//   photoPlaceholder: {
//     height: 88,
//     width: 88,
//     borderRadius: 48,
//     backgroundColor: "#9575B0",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   initials: {
//     color: "#FFFFFF",
//     fontSize: 29,
//     fontWeight: "800",
//   },

//   profilePhoto: {
//     height: 88,
//     width: 88,
//     borderRadius: 48,
//   },

//   cameraButton: {
//     position: "absolute",
//     bottom: -2,
//     right: -4,
//     backgroundColor: "#593477",
//     height: 32,
//     width: 32,
//     borderRadius: 17,
//     alignItems: "center",
//     justifyContent: "center",
//     borderWidth: 2,
//     borderColor: "#F0ECFA",
//   },

//   identityDetails: {
//     flex: 1,
//   },

//   studentName: {
//     fontSize: 18,
//     color: "#211A38",
//     fontWeight: "800",
//     marginBottom: 3,
//   },

//   studentRole: {
//     fontSize: 13,
//     color: "#805D9C",
//     marginBottom: 11,
//   },

//   contactLine: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 7,
//     marginBottom: 7,
//   },

//   contactText: {
//     color: "#625B73",
//     fontSize: 11,
//     flexShrink: 1,
//   },

//   card: {
//     backgroundColor: "#FFFFFF",
//     borderRadius: 15,
//     borderWidth: 1,
//     borderColor: "#EAE6F2",
//     padding: 16,
//     marginBottom: 17,
//     elevation: 2,
//     shadowColor: "#44305F",
//     shadowOpacity: 0.04,
//     shadowRadius: 7,
//   },

//   sectionHeading: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//     marginBottom: 17,
//   },

//   sectionTitle: {
//     fontSize: 16,
//     color: "#39234F",
//     fontWeight: "800",
//     flexShrink: 1,
//   },

//   examPanel: {
//     backgroundColor: "#F3F0FB",
//     borderRadius: 12,
//     padding: 13,
//   },

//   infoRow: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//     paddingVertical: 10,
//   },

//   infoLabel: {
//     width: "42%",
//     color: "#77718A",
//     fontSize: 12,
//   },

//   infoColon: {
//     width: 14,
//     color: "#77718A",
//     fontSize: 12,
//   },

//   infoValue: {
//     flex: 1,
//     color: "#51466A",
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   statusBadge: {
//     backgroundColor: "#DDF5EC",
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 20,
//   },

//   statusDot: {
//     height: 7,
//     width: 7,
//     borderRadius: 5,
//     backgroundColor: "#25AD85",
//   },

//   statusText: {
//     color: "#168E70",
//     fontSize: 11,
//     fontWeight: "700",
//   },

//   certificateRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingTop: 15,
//     marginTop: 8,
//     borderTopWidth: 1,
//     borderTopColor: "#E3DDF0",
//     gap: 12,
//   },

//   certificateCopy: {
//     flex: 1,
//   },

//   certificateTitle: {
//     fontSize: 13,
//     fontWeight: "800",
//     color: "#39234F",
//   },

//   certificateSubtitle: {
//     fontSize: 11,
//     color: "#898299",
//     marginTop: 3,
//   },

//   accountHeading: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//     backgroundColor: "#F0ECFA",
//     marginHorizontal: -16,
//     marginTop: -16,
//     padding: 16,
//     borderTopLeftRadius: 15,
//     borderTopRightRadius: 15,
//     marginBottom: 10,
//   },

//   accountInfo: {
//     paddingTop: 4,
//   },

//   actionButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#593477",
//     paddingHorizontal: 15,
//     paddingVertical: 15,
//     borderRadius: 14,
//     marginBottom: 12,
//     gap: 12,
//   },

//   actionText: {
//     flex: 1,
//     color: "#FFFFFF",
//     fontWeight: "700",
//     fontSize: 13,
//   },

//   securityHint: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 7,
//     marginTop: 4,
//   },

//   securityText: {
//     color: "#858095",
//     fontSize: 11,
//     flex: 1,
//   },

//   supportCard: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 16,
//     backgroundColor: "#FFFFFF",
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: "#EAE6F2",
//     marginBottom: 10,
//   },

//   supportCopy: {
//     flex: 1,
//     marginLeft: 12,
//   },

//   supportTitle: {
//     color: "#39234F",
//     fontWeight: "800",
//     fontSize: 14,
//   },

//   supportSubtitle: {
//     color: "#858095",
//     fontSize: 12,
//     marginTop: 3,
//   },

//   bottomNavigation: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     alignItems: "center",
//     backgroundColor: "#FFFFFF",
//     borderTopWidth: 1,
//     borderTopColor: "#ECE8F2",
//     paddingTop: 9,
//     paddingBottom: 7,
//   },

//   bottomNavItem: {
//     flex: 1,
//     alignItems: "center",
//     gap: 4,
//   },

//   bottomNavText: {
//     color: "#85808E",
//     fontSize: 9,
//   },

//   activeBottomNavText: {
//     color: "#70458F",
//     fontWeight: "800",
//   },

//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(22, 15, 35, 0.55)",
//     justifyContent: "center",
//     padding: 17,
//   },

//   modalCard: {
//     backgroundColor: "#FFFFFF",
//     borderRadius: 18,
//     padding: 20,
//     maxHeight: "85%",
//   },

//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     marginBottom: 20,
//   },

//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#281C3E",
//   },

//   modalSubtitle: {
//     color: "#898299",
//     fontSize: 12,
//     marginTop: 5,
//   },

//   closeButton: {
//     padding: 5,
//   },

//   fieldLabel: {
//     color: "#40324F",
//     fontWeight: "700",
//     fontSize: 13,
//     marginBottom: 7,
//     marginTop: 12,
//   },

//   textInput: {
//     borderWidth: 1,
//     borderColor: "#E4DDED",
//     backgroundColor: "#FBFAFD",
//     borderRadius: 10,
//     paddingHorizontal: 13,
//     paddingVertical: 12,
//     color: "#352748",
//     fontSize: 14,
//   },

//   showPasswordButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 7,
//     marginTop: 12,
//   },

//   showPasswordText: {
//     color: "#65418C",
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 25,
//     marginBottom: 5,
//   },

//   cancelButton: {
//     paddingHorizontal: 17,
//     paddingVertical: 12,
//     borderRadius: 9,
//     backgroundColor: "#F0ECF5",
//   },

//   cancelText: {
//     color: "#604A78",
//     fontWeight: "700",
//   },

//   saveButton: {
//     paddingHorizontal: 17,
//     paddingVertical: 12,
//     borderRadius: 9,
//     backgroundColor: "#593477",
//   },

//   saveText: {
//     color: "#FFFFFF",
//     fontWeight: "700",
//   },
// });

// export default styles;
import { StyleSheet } from "react-native";

const COLORS = {
  primaryBg: "#07152D",
  secondaryBg: "#101D42",
  primaryPurple: "#6957FF",
  lightPurple: "#9B7BFF",
  white: "#FFFFFF",
  sectionBg: "#F7F8FF",
  heading: "#102344",
  green: "#00B894",
  orange: "#FFAA24",
  blue: "#1685FF",
  muted: "#71809B",
  border: "#DFE5F2",
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.sectionBg,
  },

  header: {
    height: 65,
    backgroundColor: COLORS.primaryBg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  brandName: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "800",
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },

  notificationButton: {
    padding: 5,
    position: "relative",
  },

  notificationDot: {
    position: "absolute",
    top: 3,
    right: 3,
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: COLORS.orange,
  },

  accountButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  headerAvatar: {
    width: 39,
    height: 39,
    borderRadius: 22,
    backgroundColor: COLORS.secondaryBg,
    alignItems: "center",
    justifyContent: "center",
  },

  accountMenu: {
    position: "absolute",
    top: 65,
    right: 12,
    zIndex: 10,
    elevation: 8,
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 12,
    width: 155,
  },

  menuItem: {
    paddingVertical: 10,
    color: COLORS.heading,
    fontWeight: "600",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 25,
  },

  pageHeading: {
    marginBottom: 18,
  },

  pageTitle: {
    fontSize: 27,
    fontWeight: "800",
    color: COLORS.heading,
  },

  pageDescription: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 5,
    lineHeight: 20,
  },

  editButton: {
    marginTop: 14,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primaryPurple,
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 25,
  },

  editButtonText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: 13,
  },

  identityCard: {
    backgroundColor: COLORS.secondaryBg,
    borderRadius: 15,
    padding: 18,
    marginBottom: 17,
    borderWidth: 1,
    borderColor: COLORS.primaryPurple,
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  photoWrap: {
    position: "relative",
  },

  photoPlaceholder: {
    height: 88,
    width: 88,
    borderRadius: 48,
    backgroundColor: COLORS.lightPurple,
    alignItems: "center",
    justifyContent: "center",
  },

  initials: {
    color: COLORS.white,
    fontSize: 29,
    fontWeight: "800",
  },

  profilePhoto: {
    height: 88,
    width: 88,
    borderRadius: 48,
  },

  cameraButton: {
    position: "absolute",
    bottom: -2,
    right: -4,
    backgroundColor: COLORS.primaryPurple,
    height: 32,
    width: 32,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.secondaryBg,
  },

  identityDetails: {
    flex: 1,
  },

  studentName: {
    fontSize: 18,
    color: COLORS.white,
    fontWeight: "800",
    marginBottom: 3,
  },

  studentRole: {
    fontSize: 13,
    color: COLORS.lightPurple,
    marginBottom: 11,
  },

  contactLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 7,
  },

  contactText: {
    color: "#D5DDF0",
    fontSize: 11,
    flexShrink: 1,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 17,
    elevation: 2,
    shadowColor: COLORS.primaryBg,
    shadowOpacity: 0.06,
    shadowRadius: 7,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 17,
  },

  sectionTitle: {
    fontSize: 16,
    color: COLORS.heading,
    fontWeight: "800",
    flexShrink: 1,
  },

  examPanel: {
    backgroundColor: COLORS.sectionBg,
    borderRadius: 12,
    padding: 13,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 10,
  },

  infoLabel: {
    width: "42%",
    color: COLORS.muted,
    fontSize: 12,
  },

  infoColon: {
    width: 14,
    color: COLORS.muted,
    fontSize: 12,
  },

  infoValue: {
    flex: 1,
    color: COLORS.heading,
    fontSize: 12,
    fontWeight: "600",
  },

  statusBadge: {
    backgroundColor: "#DDF8F0",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  statusDot: {
    height: 7,
    width: 7,
    borderRadius: 5,
    backgroundColor: COLORS.green,
  },

  statusText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "700",
  },

  certificateRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 15,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 12,
  },

  certificateCopy: {
    flex: 1,
  },

  certificateTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.heading,
  },

  certificateSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 3,
  },

  accountHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#EEF0FF",
    marginHorizontal: -16,
    marginTop: -16,
    padding: 16,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    marginBottom: 10,
  },

  accountInfo: {
    paddingTop: 4,
  },

  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primaryPurple,
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderRadius: 14,
    marginBottom: 12,
    gap: 12,
  },

  actionText: {
    flex: 1,
    color: COLORS.white,
    fontWeight: "700",
    fontSize: 13,
  },

  securityHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 4,
  },

  securityText: {
    color: COLORS.muted,
    fontSize: 11,
    flex: 1,
  },

  supportCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },

  supportCopy: {
    flex: 1,
    marginLeft: 12,
  },

  supportTitle: {
    color: COLORS.heading,
    fontWeight: "800",
    fontSize: 14,
  },

  supportSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 3,
  },

  bottomNavigation: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: COLORS.primaryBg,
    borderTopWidth: 1,
    borderTopColor: COLORS.secondaryBg,
    paddingTop: 9,
    paddingBottom: 7,
  },

  bottomNavItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },

  bottomNavText: {
    color: "#AAB5CC",
    fontSize: 9,
  },

  activeBottomNavText: {
    color: COLORS.lightPurple,
    fontWeight: "800",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(7, 21, 45, 0.75)",
    justifyContent: "center",
    padding: 17,
  },

  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 20,
    maxHeight: "85%",
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.heading,
  },

  modalSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },

  closeButton: {
    padding: 5,
  },

  fieldLabel: {
    color: COLORS.heading,
    fontWeight: "700",
    fontSize: 13,
    marginBottom: 7,
    marginTop: 12,
  },

  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.sectionBg,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: COLORS.heading,
    fontSize: 14,
  },

  showPasswordButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 12,
  },

  showPasswordText: {
    color: COLORS.primaryPurple,
    fontSize: 12,
    fontWeight: "600",
  },

  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 25,
    marginBottom: 5,
  },

  cancelButton: {
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: 9,
    backgroundColor: "#EEF0F7",
  },

  cancelText: {
    color: COLORS.heading,
    fontWeight: "700",
  },

  saveButton: {
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: 9,
    backgroundColor: COLORS.primaryPurple,
  },

  saveText: {
    color: COLORS.white,
    fontWeight: "700",
  },
});

export default styles;