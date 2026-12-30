import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101D42",
    overflow: "hidden",
  },

  keyboardView: {
    flex: 1,
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },

  backgroundCircleOne: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(255,255,255,0.045)",
    top: -130,
    right: -120,
  },

  backgroundCircleTwo: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(255,255,255,0.04)",
    bottom: -130,
    left: -120,
  },

  card: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
    elevation: 12,
    shadowColor: "#000000",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: {
      width: 0,
      height: 8,
    },
  },

  registerIcon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#0755AE",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 12,
    elevation: 4,
  },

  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#101D42",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 13,
    color: "#718096",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 18,
    lineHeight: 19,
  },

  inputGroup: {
    marginBottom: 12,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#14243B",
    marginBottom: 6,
  },

  inputBox: {
    height: 44,
    borderWidth: 1,
    borderColor: "#DCE4EF",
    backgroundColor: "#F8FAFF",
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 9,
  },

  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    color: "#14243B",
    paddingVertical: 7,
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF0F0",
    borderColor: "#FECACA",
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
    gap: 8,
  },

  errorText: {
    flex: 1,
    color: "#DC2626",
    fontSize: 12,
  },

  successBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF3",
    borderColor: "#BBF7D0",
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
    gap: 8,
  },

  successText: {
    flex: 1,
    color: "#15803D",
    fontSize: 12,
  },

  registerButton: {
    width: "85%",
    height: 46,
    alignSelf: "center",
    backgroundColor: "#0755AE",
    borderRadius: 9,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginTop: 2,
    elevation: 3,
  },

  registerButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  backButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginTop: 10,
    padding: 8,
  },

  backButtonText: {
    color: "#0755AE",
    fontSize: 14,
    fontWeight: "600",
  },

  footer: {
    borderTopWidth: 1,
    borderTopColor: "#E8EDF5",
    marginTop: 10,
    paddingTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  footerText: {
    fontSize: 12,
    color: "#718096",
  },
});