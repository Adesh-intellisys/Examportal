<<<<<<< HEAD
﻿import React, { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import AdminNotificationsScreen from "./src/screens/admin/AdminNotificationsScreen";
import QuestionsScreen from "./src/screens/admin/AdminQuestionsScreen";
import type { AdminPage } from "./src/components/AdminMobileNavigation";

export default function App() {
  const [activePage, setActivePage] = useState<AdminPage>("Questions");

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, display: activePage === "Questions" ? "flex" : "none" }}>
        <QuestionsScreen onNavigate={setActivePage} />
      </View>
      <View style={{ flex: 1, display: activePage === "Notifications" ? "flex" : "none" }}>
        <AdminNotificationsScreen onNavigate={setActivePage} />
      </View>
    </View>
  );
}
=======
import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import MyScheduleScreen from "./src/screens/student/MyScheduleScreen";
import ScheduleExamScreen from "./src/screens/student/ScheduleExamScreen";
import {
  loadScheduledExams,
  saveScheduledExams,
  type ScheduledExam,
} from "./src/services/scheduleService";

type Page = "schedule" | "my-schedule";

const isInactive = (status: ScheduledExam["status"]) =>
  status === "Canceled" || status === "Completed";

export default function App() {
  const { width } = useWindowDimensions();
  const isCompactWeb = Platform.OS === "web" && width < 760;
  const [activePage, setActivePage] = useState<Page>("my-schedule");
  const [bookings, setBookings] = useState<ScheduledExam[]>([]);
  const [bookingsLoaded, setBookingsLoaded] = useState(false);
  const [storageMessage, setStorageMessage] = useState("");
  const [headerSearch, setHeaderSearch] = useState("");
  const [showExamReminders, setShowExamReminders] = useState(false);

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
    const conflict = bookings.some((existing) => {
      if (isInactive(existing.status)) return false;
      const scheduledDate = new Date(`${existing.date}T${existing.time}:00`);
      return (
        !Number.isNaN(scheduledDate.getTime()) &&
        Math.abs(scheduledDate.getTime() - candidate.getTime()) <
          60 * 60 * 1000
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
      if (status === "Canceled") {
        const cancellationHistoryEntry = cancellation
          ? {
              reason: cancellation.cancellationReason || "Not recorded",
              canceledAt: cancellation.canceledAt,
              refundEligible: cancellation.refundEligible,
            }
          : null;
        return {
          ...booking,
          ...cancellation,
          status,
          cancellationHistory: cancellationHistoryEntry
            ? [
                ...(Array.isArray(booking.cancellationHistory)
                  ? booking.cancellationHistory
                  : []),
                cancellationHistoryEntry,
              ]
            : booking.cancellationHistory,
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
    const conflict = bookings.some((booking) => {
      if (
        booking.id === updatedBooking.id ||
        isInactive(booking.status)
      ) {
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

  const currentScreen =
    activePage === "my-schedule" ? (
      <MyScheduleScreen
        bookings={bookings}
        onStatusChange={updateBookingStatus}
        onUpdate={updateBooking}
        onScheduleAnother={() => setActivePage("schedule")}
        loading={!bookingsLoaded}
        storageMessage={storageMessage}
        showExamReminders={showExamReminders}
        onOpenExamReminders={() => setShowExamReminders(true)}
        onCloseExamReminders={() => setShowExamReminders(false)}
        searchValue={headerSearch}
        onSearchChange={setHeaderSearch}
      />
    ) : (
      <ScheduleExamScreen
        bookings={bookings}
        onSchedule={scheduleExam}
        onViewSchedule={() => setActivePage("my-schedule")}
        searchValue={headerSearch}
        onSearchChange={setHeaderSearch}
      />
    );

  return (
    <View style={styles.app}>
      {Platform.OS === "web" && !isCompactWeb ? (
        <View style={styles.webLayout}>
          <View style={styles.sidebar}>
            <View style={styles.sidebarBrand}>
              <Text style={styles.sidebarBrandIcon}>✦</Text>
              <View>
                <Text style={styles.sidebarBrandName}>EXAM HUB</Text>
                <Text style={styles.sidebarBrandSub}>YOUR EXAM PARTNER</Text>
              </View>
            </View>
            <SidebarLink
              label="▦   My Schedule"
              selected={activePage === "my-schedule"}
              onPress={() => setActivePage("my-schedule")}
            />
            <SidebarLink
              label="＋   Schedule Exam"
              selected={activePage === "schedule"}
              onPress={() => setActivePage("schedule")}
            />
            <SidebarLink label="⌂   Dashboard" onPress={() => setActivePage("my-schedule")} />
          </View>
          <View style={styles.webMain}>
            <View style={styles.webHeader}>
              <View style={styles.headerSearch}>
                <TextInput
                  accessibilityLabel="Search exams"
                  placeholder="Search exams..."
                  placeholderTextColor="#66728C"
                  value={headerSearch}
                  onChangeText={setHeaderSearch}
                  style={styles.headerSearchInput}
                />
                <Text style={styles.searchIcon}>⌕</Text>
              </View>
              <View style={styles.profile}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Exam reminders"
                  onPress={() => {
                    setActivePage("my-schedule");
                    setShowExamReminders(true);
                  }}
                  style={styles.notificationButton}
                >
                  <Text style={styles.notificationIcon}>♧</Text>
                </Pressable>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>A</Text>
                </View>
                <Text style={styles.profileName}>Akash</Text>
                <Text style={styles.profileArrow}>⌄</Text>
              </View>
            </View>
            <View style={styles.screenContainer}>{currentScreen}</View>
          </View>
        </View>
      ) : (
        <>
          <View style={[styles.navigation, isCompactWeb && styles.navigationCompact]}>
            <View style={styles.brand}>
              <Text style={styles.brandMark}>✦</Text>
              <Text style={styles.brandText}>EXAM HUB</Text>
            </View>
            <View style={[styles.navigationLinks, isCompactWeb && styles.navigationLinksCompact]}>
              <PageButton
                label="Schedule Exam"
                selected={activePage === "schedule"}
                onPress={() => setActivePage("schedule")}
                compact={isCompactWeb}
              />
              <PageButton
                label="My Schedule"
                selected={activePage === "my-schedule"}
                onPress={() => setActivePage("my-schedule")}
                compact={isCompactWeb}
              />
            </View>
          </View>
          {currentScreen}
        </>
      )}
    </View>
  );
}

function SidebarLink({
  label,
  selected = false,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.sidebarLink, selected && styles.sidebarLinkSelected]}
    >
      <Text style={[styles.sidebarLinkText, selected && styles.sidebarLinkTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

function PageButton({
  label,
  selected,
  onPress,
  compact = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.navigationButton, compact && styles.navigationButtonCompact, selected && styles.navigationButtonActive]}
    >
      <Text style={[styles.navigationText, compact && styles.navigationTextCompact, selected && styles.navigationTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  app: { backgroundColor: "#F7F8FF", flex: 1 },
  webLayout: { flex: 1, flexDirection: "row" },
  sidebar: { backgroundColor: "#07152D", flexShrink: 0, paddingHorizontal: 15, paddingTop: 28, width: 214 },
  sidebarBrand: { alignItems: "center", flexDirection: "row", gap: 9, marginBottom: 38, marginLeft: 8 },
  sidebarBrandIcon: { color: "#FFFFFF", fontSize: 28 },
  sidebarBrandName: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  sidebarBrandSub: { color: "#D8DDF0", fontSize: 7, fontWeight: "700", marginTop: 3 },
  sidebarLink: { borderRadius: 7, marginBottom: 8, paddingHorizontal: 11, paddingVertical: 13 },
  sidebarLinkSelected: { backgroundColor: "#34425D" },
  sidebarLinkText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  sidebarLinkTextSelected: { color: "#FFFFFF" },
  webMain: { flex: 1, minWidth: 0 },
  webHeader: { alignItems: "center", backgroundColor: "#101D42", flexDirection: "row", height: 62, justifyContent: "space-between", paddingHorizontal: 24 },
  headerSearch: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 20, flexDirection: "row", height: 34, maxWidth: 255, paddingHorizontal: 12, width: "40%" },
  headerSearchInput: { color: "#102344", flex: 1, fontSize: 11 },
  searchIcon: { color: "#102344", fontSize: 18 },
  profile: { alignItems: "center", flexDirection: "row", gap: 10 },
  notificationButton: { marginRight: 2, padding: 5 },
  notificationIcon: { color: "#FFFFFF", fontSize: 22 },
  avatar: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 18, height: 34, justifyContent: "center", width: 34 },
  avatarText: { color: "#6957FF", fontSize: 13, fontWeight: "800" },
  profileName: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  profileArrow: { color: "#FFFFFF", fontSize: 16 },
  screenContainer: { flex: 1, minHeight: 0 },
  navigation: {
    alignItems: "center",
    backgroundColor: "#101D42",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 10,
    paddingHorizontal: 15,
    paddingTop: Platform.OS === "web" ? 10 : 42,
  },
  navigationCompact: { paddingHorizontal: 10, paddingTop: 12 },
  brand: { alignItems: "center", flexDirection: "row", gap: 7 },
  brandMark: { color: "#FFFFFF", fontSize: 24 },
  brandText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800", letterSpacing: 0.6 },
  navigationLinks: { flexDirection: "row", gap: 6 },
  navigationLinksCompact: { flexShrink: 1, gap: 2 },
  navigationButton: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 9 },
  navigationButtonCompact: { paddingHorizontal: 6 },
  navigationButtonActive: { backgroundColor: "#6957FF" },
  navigationText: { color: "#D8DDF0", fontSize: 12, fontWeight: "600" },
  navigationTextCompact: { fontSize: 10 },
  navigationTextActive: { color: "#FFFFFF", fontWeight: "800" },
});
>>>>>>> main
