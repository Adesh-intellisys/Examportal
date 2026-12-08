import { Platform, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import RootNavigator from "./src/navigation/RootNavigator";
import { ToastProvider } from "./src/context/ToastContext";

export default function App() {
  const app = (
    <ToastProvider>
      <RootNavigator />
    </ToastProvider>
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />

      {Platform.OS === "web" ? (
        // browser only: show the app like a phone, centred, instead of stretched wide
        <View style={{ flex: 1, alignItems: "center", backgroundColor: "#E9EAF5" }}>
          <View style={{ flex: 1, width: "100%", maxWidth: 480, backgroundColor: "#F7F8FF", overflow: "hidden" }}>
            {app}
          </View>
        </View>
      ) : (
        // Android / iOS: unchanged
        app
      )}
    </SafeAreaProvider>
  );
}