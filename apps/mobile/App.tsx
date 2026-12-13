import React from "react";
<<<<<<< HEAD
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import RootNavigator from "./src/navigation/RootNavigator";
=======
import { StatusBar } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
>>>>>>> origin/vedika

import RootNavigator from "./src/navigation/RootNavigator";

/**
 * App.tsx (project root).
 * Do NOT wrap RootNavigator in your own <NavigationContainer>: RootNavigator already has one.
 * If you have providers (AuthProvider, etc.), keep them around <RootNavigator />.
 */
export default function App() {
  return (
    <SafeAreaProvider>
<<<<<<< HEAD
      <StatusBar style="light" />
=======
      <StatusBar barStyle="light-content" />
>>>>>>> origin/vedika
      <RootNavigator />
    </SafeAreaProvider>
  );
}