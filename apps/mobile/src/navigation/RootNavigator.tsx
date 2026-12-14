import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Exam from "../screens/student/Exam";
import ProfileScreen from "../screens/student/ProfileScreen";

export type RootStackParamList = {
  Exam: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator id="root" initialRouteName="Exam" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Exam">
          {({ navigation }) => (
            <Exam onNavigate={(route) => navigation.navigate(route)} />
          )}
        </Stack.Screen>
        <Stack.Screen name="Profile">
          {({ navigation }) => (
            <ProfileScreen onNavigateToExam={() => navigation.navigate("Exam")} />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
