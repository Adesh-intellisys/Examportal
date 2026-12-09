import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MockTestScreen from "../screens/student/MockTestScreen";
import ResultsScreen from "../screens/student/ResultsScreen";

export type RootStackParamList = {
  MockTest: undefined;
  Results: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="MockTest">
      <Stack.Screen
        name="MockTest"
        component={MockTestScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Results"
        component={ResultsScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

