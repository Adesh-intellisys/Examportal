

import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import BookmarksScreen from "./src/screens/student/BookmarksScreen";

export default function App() {
  return (
    <SafeAreaProvider>
      <BookmarksScreen />
    </SafeAreaProvider>
  );
}
