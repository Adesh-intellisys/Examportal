import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Exam from "../components/student/Exam";
import ProfileScreen from "../components/student/ProfileScreen";

export type RootStackParamList = {
  Exam: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Exam" screenOptions={{ headerShown: false }}>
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
