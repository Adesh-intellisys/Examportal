<<<<<<< HEAD
import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AdminNotificationsScreen from "./src/screens/admin/AdminNotificationsScreen";
import QuestionsScreen from "./src/screens/admin/AdminQuestionsScreen";
import type { AdminPage } from "./src/components/AdminMobileNavigation";
import MyScheduleScreen from "./src/screens/student/MyScheduleScreen";
import ScheduleExamScreen from "./src/screens/student/ScheduleExamScreen";
import {
  loadScheduledExams,
  saveScheduledExams,
  type ScheduledExam,
} from "./src/services/scheduleService";

type Workspace = "student" | "admin";
type StudentPage = "schedule" | "my-schedule";

const isInactive = (status: ScheduledExam["status"]) =>
  status === "Canceled" || status === "Completed";

export default function App() {
  const [workspace, setWorkspace] = useState<Workspace>("student");
  const [studentPage, setStudentPage] = useState<StudentPage>("my-schedule");
  const [adminPage, setAdminPage] = useState<AdminPage>("Questions");
  const [bookings, setBookings] = useState<ScheduledExam[]>([]);
  const [bookingsLoaded, setBookingsLoaded] = useState(false);
  const [storageMessage, setStorageMessage] = useState("");

  useEffect(() => {
    let active = true;

    loadScheduledExams()
      .then((savedBookings) => {
        if (active) setBookings(savedBookings);
      })
      .catch((error: unknown) => {
        console.error("Unable to load saved exams:", error);
        if (active) {
          setStorageMessage("Unable to load saved exams from this device.");
        }
      })
      .finally(() => {
        if (active) setBookingsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const scheduleExam = async (
    booking: ScheduledExam
  ): Promise<string | null> => {
    const candidate = new Date(`${booking.date}T${booking.time}:00`);
    if (Number.isNaN(candidate.getTime())) {
      return "Please select a valid exam date and time.";
    }

    const conflict = bookings.some((existing) => {
      if (isInactive(existing.status)) return false;
      const scheduledDate = new Date(`${existing.date}T${existing.time}:00`);
      return (
        !Number.isNaN(scheduledDate.getTime()) &&
        Math.abs(scheduledDate.getTime() - candidate.getTime()) < 60 * 60 * 1000
      );
    });

    if (conflict) {
      return "Another exam is scheduled within one hour of this time.";
    }

    const updatedBookings = [booking, ...bookings];
    try {
      await saveScheduledExams(updatedBookings);
    } catch (error) {
      console.error("Unable to save scheduled exam:", error);
      const message = "Unable to save your exam. Please try again.";
      setStorageMessage(message);
      return message;
    }

    setBookings(updatedBookings);
    setStorageMessage("");
    setStudentPage("my-schedule");
    return null;
  };

  const updateBookingStatus = async (
    id: string,
    status: ScheduledExam["status"],
    cancellation?: Pick<
      ScheduledExam,
      "cancellationReason" | "refundEligible" | "canceledAt"
    >
  ): Promise<string | null> => {
    const updatedBookings = bookings.map((booking) => {
      if (booking.id !== id) return booking;
      if (status === "Canceled" && cancellation) {
        const cancellationEntry = {
          reason: cancellation.cancellationReason || "Not recorded",
          canceledAt: cancellation.canceledAt,
          refundEligible: cancellation.refundEligible,
        };
        return {
          ...booking,
          ...cancellation,
          status,
          cancellationHistory: [
            ...(Array.isArray(booking.cancellationHistory)
              ? booking.cancellationHistory
              : []),
            cancellationEntry,
          ],
        };
      }

      const {
        cancellationReason: _cancellationReason,
        refundEligible: _refundEligible,
        canceledAt: _canceledAt,
        ...restoredBooking
      } = booking;
      return { ...restoredBooking, status };
    });

    try {
      await saveScheduledExams(updatedBookings);
    } catch (error) {
      console.error("Unable to update saved exam:", error);
      const message = "Unable to update your schedule. Please try again.";
      setStorageMessage(message);
      return message;
    }

    setBookings(updatedBookings);
    setStorageMessage("");
    return null;
  };

  const updateBooking = async (
    updatedBooking: ScheduledExam
  ): Promise<string | null> => {
    const candidate = new Date(
      `${updatedBooking.date}T${updatedBooking.time}:00`
    );
    if (Number.isNaN(candidate.getTime())) {
      return "Please select a valid exam date and time.";
    }

    const conflict = bookings.some((booking) => {
      if (booking.id === updatedBooking.id || isInactive(booking.status)) {
        return false;
      }
      const existing = new Date(`${booking.date}T${booking.time}:00`);
      return (
        !Number.isNaN(existing.getTime()) &&
        Math.abs(existing.getTime() - candidate.getTime()) < 60 * 60 * 1000
      );
    });

    if (conflict) {
      return "Another exam is scheduled within one hour of this time.";
    }

    const updatedBookings = bookings.map((booking) =>
      booking.id === updatedBooking.id ? updatedBooking : booking
    );
    try {
      await saveScheduledExams(updatedBookings);
    } catch (error) {
      console.error("Unable to edit saved exam:", error);
      const message = "Unable to save changes. Please try again.";
      setStorageMessage(message);
      return message;
    }

    setBookings(updatedBookings);
    setStorageMessage("");
    return null;
  };

  const switchButtonStyle = (selected: boolean) => [
    styles.workspaceButton,
    selected && styles.workspaceButtonActive,
  ];
  const switchTextStyle = (selected: boolean) => [
    styles.workspaceButtonText,
    selected && styles.workspaceButtonTextActive,
  ];

  return (
    <View style={styles.app}>
      <StatusBar style="light" />
      <View style={styles.workspaceSwitcher}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: workspace === "student" }}
          onPress={() => setWorkspace("student")}
          style={switchButtonStyle(workspace === "student")}
        >
          <Text style={switchTextStyle(workspace === "student")}>Student</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: workspace === "admin" }}
          onPress={() => setWorkspace("admin")}
          style={switchButtonStyle(workspace === "admin")}
        >
          <Text style={switchTextStyle(workspace === "admin")}>Admin</Text>
        </Pressable>
      </View>
      {workspace === "student" ? (
        studentPage === "my-schedule" ? (
          <MyScheduleScreen
            bookings={bookings}
            onStatusChange={updateBookingStatus}
            onUpdate={updateBooking}
            onScheduleAnother={() => setStudentPage("schedule")}
            loading={!bookingsLoaded}
            storageMessage={storageMessage}
            showExamReminders={false}
          />
        ) : (
          <ScheduleExamScreen
            bookings={bookings}
            onSchedule={scheduleExam}
            onViewSchedule={() => setStudentPage("my-schedule")}
          />
        )
      ) : (
        <View style={styles.adminWorkspace}>
          <View
            style={[
              styles.adminScreen,
              adminPage !== "Questions" && styles.hidden,
            ]}
          >
            <QuestionsScreen onNavigate={setAdminPage} />
          </View>
          <View
            style={[
              styles.adminScreen,
              adminPage !== "Notifications" && styles.hidden,
            ]}
          >
            <AdminNotificationsScreen onNavigate={setAdminPage} />
          </View>
        </View>
      )}
    </View>
=======
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Alert, Modal, Pressable, StatusBar, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import CouponsScreen from "./src/screens/admin/AdminCouponsScreen";
import OrdersPaymentsScreen from "./src/screens/admin/AdminPaymentScreen";

type AdminPage = "Dashboard" | "Users" | "Exams" | "Subscriptions" | "Free Exam Policy" | "Coupons" | "Reports" | "Payments" | "Notifications" | "Settings" | "Support";
type NavItem = { label: AdminPage; icon: keyof typeof Ionicons.glyphMap };

const navigationItems: NavItem[] = [
  { label: "Dashboard", icon: "grid-outline" },
  { label: "Users", icon: "people-outline" },
  { label: "Exams", icon: "document-text-outline" },
  { label: "Subscriptions", icon: "diamond-outline" },
  { label: "Free Exam Policy", icon: "time-outline" },
  { label: "Coupons", icon: "pricetag-outline" },
  { label: "Reports", icon: "bar-chart-outline" },
  { label: "Payments", icon: "card-outline" },
  { label: "Notifications", icon: "notifications-outline" },
  { label: "Settings", icon: "settings-outline" },
  { label: "Support", icon: "help-circle-outline" },
];

export default function App() {
  const { width } = useWindowDimensions();
  const [activePage, setActivePage] = useState<AdminPage>("Payments");
  const [navigationOpen, setNavigationOpen] = useState(false);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.app}>
          <StatusBar barStyle="dark-content" />
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open admin navigation"
              onPress={() => setNavigationOpen(true)}
              style={styles.menuButton}
            >
              <Ionicons name="menu-outline" size={23} color="#172b4d" />
            </Pressable>
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>E</Text>
            </View>
            <View style={styles.brandCopy}>
              <Text style={styles.brand}>ExamPrep</Text>
              <Text style={styles.brandCaption}>ADMIN PORTAL</Text>
            </View>
            <Text style={styles.secureLabel}>Secure admin session</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              onPress={() => Alert.alert("Notifications", "Notifications are not connected in this sample portal.")}
              style={styles.notificationButton}
            >
              <Ionicons name="notifications-outline" size={19} color="#263568" />
              <View style={styles.notificationDot} />
            </Pressable>
            <View style={styles.avatar}><Text style={styles.avatarText}>AD</Text></View>
          </View>

          {activePage === "Coupons" ? <CouponsScreen /> : <OrdersPaymentsScreen />}

          <Modal
            visible={navigationOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setNavigationOpen(false)}
          >
            <View style={styles.navigationBackdrop}>
              <Pressable
                accessibilityLabel="Close navigation"
                onPress={() => setNavigationOpen(false)}
                style={StyleSheet.absoluteFill}
              />
              <View style={[styles.drawer, { width: Math.min(290, width * 0.84) }]}>
                <View style={styles.drawerBrand}>
                  <View style={styles.drawerMark}><Text style={styles.brandMarkText}>E</Text></View>
                  <View>
                    <Text style={styles.brand}>ExamPrep</Text>
                    <Text style={styles.brandCaption}>ADMIN PORTAL</Text>
                  </View>
                  <Pressable accessibilityLabel="Close navigation" onPress={() => setNavigationOpen(false)} style={styles.drawerClose}>
                    <Ionicons name="close" size={20} color="#526078" />
                  </Pressable>
                </View>
                <Text style={styles.navCaption}>MAIN MENU</Text>
                <View style={styles.navigationList}>
                  {navigationItems.map((item) => {
                    const selected = activePage === item.label;
                    return (
                      <Pressable
                        key={item.label}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        onPress={() => {
                          setActivePage(item.label);
                          setNavigationOpen(false);
                        }}
                        style={[styles.navItem, selected && styles.navItemSelected]}
                      >
                        <Ionicons name={item.icon} size={19} color={selected ? "#5f37ed" : "#596894"} />
                        <Text style={[styles.navText, selected && styles.navTextSelected]}>{item.label}</Text>
                        {selected && <View style={styles.navActiveMark} />}
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.drawerFooter}>
                  <View style={styles.supportCard}>
                    <Ionicons name="sparkles-outline" size={22} color="#7048ed" />
                    <View>
                      <Text style={styles.supportTitle}>ExamPrep Pro</Text>
                      <Text style={styles.supportSubtitle}>Smarter Exam Management</Text>
                    </View>
                  </View>
                  <View style={styles.profileRow}>
                    <View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>A</Text></View>
                    <View style={styles.profileCopy}>
                      <Text style={styles.profileName}>Admin</Text>
                      <Text style={styles.profileRole}>Super Admin</Text>
                    </View>
                    <Ionicons name="chevron-down" size={16} color="#596894" />
                  </View>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
>>>>>>> origin/shraddha
  );
}

const styles = StyleSheet.create({
<<<<<<< HEAD
  app: { backgroundColor: "#F7F8FF", flex: 1 },
  workspaceSwitcher: {
    alignItems: "center",
    backgroundColor: "#101D42",
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  workspaceButton: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  workspaceButtonActive: { backgroundColor: "#6957FF" },
  workspaceButtonText: { color: "#D8DDF0", fontSize: 12, fontWeight: "600" },
  workspaceButtonTextActive: { color: "#FFFFFF", fontWeight: "800" },
  adminWorkspace: { flex: 1 },
  adminScreen: { flex: 1 },
  hidden: { display: "none" },
});
=======
  safeArea: { flex: 1, backgroundColor: "#ffffff" },
  app: { flex: 1, backgroundColor: "#f4f6fc" },
  header: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5eaf3",
  },
  menuButton: { width: 34, height: 38, alignItems: "center", justifyContent: "center" },
  brandMark: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#6038f3",
  },
  brandMarkText: { color: "#ffffff", fontSize: 22, fontWeight: "800" },
  brandCopy: { minWidth: 100 },
  brand: { color: "#172b4d", fontSize: 15, fontWeight: "800" },
  brandCaption: { marginTop: 1, color: "#64748b", fontSize: 8, letterSpacing: 1 },
  secureLabel: { flex: 1, textAlign: "right", color: "#526078", fontSize: 9, fontWeight: "700" },
  notificationButton: { width: 32, height: 34, alignItems: "center", justifyContent: "center", position: "relative" },
  notificationDot: { position: "absolute", top: 7, right: 7, width: 6, height: 6, borderRadius: 3, backgroundColor: "#f05b6f" },
  avatar: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 15, backgroundColor: "#e7e5ff" },
  avatarText: { color: "#4933b2", fontSize: 10, fontWeight: "800" },
  navigationBackdrop: { flex: 1, flexDirection: "row", backgroundColor: "rgba(12, 19, 52, .35)" },
  drawer: { height: "100%", paddingTop: 16, paddingHorizontal: 13, backgroundColor: "#ffffff", elevation: 12 },
  drawerBrand: { minHeight: 50, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 4, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: "#edf0f8" },
  drawerMark: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 11, backgroundColor: "#6038f3" },
  drawerClose: { width: 32, height: 32, alignItems: "center", justifyContent: "center", marginLeft: "auto" },
  navCaption: { marginTop: 17, marginBottom: 7, paddingHorizontal: 9, color: "#7a83a1", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  navigationList: { gap: 3 },
  navItem: { minHeight: 42, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 10, borderRadius: 9 },
  navItemSelected: { backgroundColor: "#f1efff" },
  navText: { flex: 1, color: "#33416e", fontSize: 12, fontWeight: "600" },
  navTextSelected: { color: "#5435d1", fontWeight: "800" },
  navActiveMark: { width: 3, height: 23, borderRadius: 2, backgroundColor: "#6542ef" },
  drawerFooter: { marginTop: "auto", paddingBottom: 12, gap: 12 },
  supportCard: { minHeight: 58, flexDirection: "row", alignItems: "center", gap: 9, padding: 10, borderWidth: 1, borderColor: "#e7e1ff", borderRadius: 11, backgroundColor: "#f8f6ff" },
  supportTitle: { color: "#182461", fontSize: 11, fontWeight: "800" },
  supportSubtitle: { marginTop: 2, color: "#657194", fontSize: 9 },
  profileRow: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 9, paddingHorizontal: 5 },
  profileAvatar: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 17, backgroundColor: "#e7e5ff" },
  profileAvatarText: { color: "#4933b2", fontSize: 13, fontWeight: "800" },
  profileCopy: { flex: 1 },
  profileName: { color: "#182461", fontSize: 11, fontWeight: "800" },
  profileRole: { marginTop: 2, color: "#687394", fontSize: 9 },
});
>>>>>>> origin/shraddha
