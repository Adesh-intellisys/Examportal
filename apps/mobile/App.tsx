import React, { useState } from "react";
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
