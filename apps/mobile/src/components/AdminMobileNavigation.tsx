import React from "react";
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export type AdminPage = "Questions" | "Notifications";

const menuItems = [
  { label: "Dashboard", mark: "D", available: false },
  { label: "Users", mark: "U", available: false },
  { label: "Exams", mark: "E", available: false },
  { label: "Questions", mark: "Q", available: true },
  { label: "Subscriptions", mark: "S", available: false },
  { label: "Offer", mark: "O", available: false },
  { label: "Orders & Payments", mark: "$", available: false },
  { label: "Coupons", mark: "%", available: false },
  { label: "Reports", mark: "R", available: false },
  { label: "Notifications", mark: "N", available: true },
  { label: "Settings & Support", mark: "?", available: false },
];

type Props = {
  activePage: AdminPage;
  onNavigate?: (page: AdminPage) => void;
};

export default function AdminMobileNavigation({ activePage, onNavigate }: Props) {
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const navigate = (page: AdminPage) => {
    setDrawerOpen(false);
    onNavigate?.(page);
  };

  return (
    <>
      <View style={styles.navigation}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Open admin sidebar"
          accessibilityState={{ expanded: drawerOpen }}
          onPress={() => setDrawerOpen(true)}
          style={styles.menuButton}
        >
          <View style={styles.menuIcon}>
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
          </View>
          <Text style={styles.menuText}>Menu</Text>
        </TouchableOpacity>
        <View style={styles.currentPage}>
          <Text style={styles.currentPageText}>{activePage}</Text>
        </View>
      </View>

      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <View style={styles.drawerLayer}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close sidebar" style={styles.scrim} onPress={() => setDrawerOpen(false)} />
          <SafeAreaView style={styles.drawer}>
            <View style={styles.drawerBrand}>
              <View style={styles.brandMark}><Text style={styles.brandMarkText}>E</Text></View>
              <View style={styles.brandCopy}>
                <Text style={styles.brandName}>EXAM<Text style={styles.brandAccent}>HUB</Text></Text>
                <Text style={styles.brandCaption}>ADMIN WORKSPACE</Text>
              </View>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close sidebar" style={styles.closeButton} onPress={() => setDrawerOpen(false)}>
                <Text style={styles.closeText}>{"\u00D7"}</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.drawerMenu} contentContainerStyle={styles.drawerMenuContent} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionLabel}>CONTENT MANAGEMENT</Text>
              {menuItems.map((item) => {
                const active = item.label === activePage;
                return (
                  <TouchableOpacity
                    key={item.label}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active, disabled: !item.available }}
                    disabled={!item.available}
                    onPress={() => navigate(item.label as AdminPage)}
                    style={[styles.drawerItem, active && styles.drawerItemActive, !item.available && styles.drawerItemDisabled]}
                  >
                    <View style={[styles.itemMark, active && styles.itemMarkActive]}>
                      <Text style={[styles.itemMarkText, active && styles.itemMarkTextActive]}>{item.mark}</Text>
                    </View>
                    <Text style={[styles.drawerItemText, active && styles.drawerItemTextActive]}>{item.label}</Text>
                    {active && <View style={styles.activeIndicator} />}
                    {!item.available && <Text style={styles.comingSoon}>SOON</Text>}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={styles.drawerFooter}>
              <Text style={styles.footerTitle}>ExamHub Admin</Text>
              <Text style={styles.footerSubtitle}>Manage your learning content</Text>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  navigation: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 12,
    backgroundColor: "#101D42",
    borderBottomWidth: 1,
    borderBottomColor: "#26375C",
  },
  menuButton: { minHeight: 36, paddingHorizontal: 11, flexDirection: "row", alignItems: "center", gap: 9, borderWidth: 1, borderColor: "#344467", borderRadius: 9, backgroundColor: "#19294a" },
  menuIcon: { width: 17, height: 14, justifyContent: "space-between", paddingVertical: 1 },
  menuLine: { width: 16, height: 2, borderRadius: 2, backgroundColor: "#d6def0" },
  menuText: { color: "#e8edfa", fontSize: 12, fontWeight: "700" },
  currentPage: { flex: 1 },
  currentPageText: { color: "#b8c5dd", fontSize: 12, fontWeight: "600" },
  drawerLayer: { flex: 1, flexDirection: "row", backgroundColor: "#06122999" },
  scrim: { ...StyleSheet.absoluteFillObject },
  drawer: { width: 292, maxWidth: "84%", height: "100%", alignSelf: "stretch", paddingHorizontal: 16, paddingTop: 10, backgroundColor: "#07152d", borderRightWidth: 1, borderRightColor: "#213354", elevation: 18 },
  drawerBrand: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: "#1b2b49" },
  drawerMenu: { flex: 1 },
  drawerMenuContent: { paddingBottom: 10 },
  brandMark: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: "#6957ff" },
  brandMarkText: { color: "#fff", fontSize: 21, fontWeight: "800" },
  brandCopy: { flex: 1 },
  brandName: { color: "#fff", fontSize: 15, fontWeight: "800", letterSpacing: 0.7 },
  brandAccent: { color: "#9b7bff" },
  brandCaption: { marginTop: 4, color: "#94a4c1", fontSize: 9, fontWeight: "600", letterSpacing: 1 },
  closeButton: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: "#152545" },
  closeText: { color: "#d4def0", fontSize: 23, lineHeight: 25 },
  sectionLabel: { marginTop: 24, marginBottom: 10, paddingHorizontal: 9, color: "#8192b1", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  drawerItem: { minHeight: 48, marginBottom: 6, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 11, borderRadius: 10 },
  drawerItemActive: { backgroundColor: "#6957ff" },
  drawerItemDisabled: { opacity: 0.62 },
  itemMark: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 8, backgroundColor: "#152545" },
  itemMarkActive: { backgroundColor: "#ffffff24" },
  itemMarkText: { color: "#b9c6df", fontSize: 13, fontWeight: "800" },
  itemMarkTextActive: { color: "#fff" },
  drawerItemText: { flex: 1, color: "#c5d0e4", fontSize: 14, fontWeight: "600" },
  drawerItemTextActive: { color: "#fff", fontWeight: "700" },
  activeIndicator: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#fff" },
  comingSoon: { color: "#8494b0", fontSize: 8, fontWeight: "700", letterSpacing: 0.4 },
  drawerFooter: { marginTop: "auto", paddingVertical: 17, paddingHorizontal: 9, borderTopWidth: 1, borderTopColor: "#1b2b49" },
  footerTitle: { color: "#dce5f5", fontSize: 12, fontWeight: "700" },
  footerSubtitle: { marginTop: 4, color: "#8192b1", fontSize: 10 },
});
