import React from "react";
import { StatusBar } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import RootNavigator from "./src/navigation/RootNavigator";

/**
 * App.tsx (project root).
 * Do NOT wrap RootNavigator in your own <NavigationContainer>: RootNavigator already has one.
 * If you have providers (AuthProvider, etc.), keep them around <RootNavigator />.
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}