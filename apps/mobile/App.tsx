<<<<<<< Updated upstream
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
﻿import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "react-native";
import RootNavigator from "./src/navigation/RootNavigator";

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#07152D" />
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
>>>>>>> Stashed changes
  );
}

const styles = StyleSheet.create({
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
