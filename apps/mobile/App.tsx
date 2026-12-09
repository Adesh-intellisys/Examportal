<<<<<<< Updated upstream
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
=======
import React from "react";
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
