import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminHeader from "../components/layout/AdminHeader";
import ManageExamsScreen from "../screens/admin/ManageExamsScreen";
import SubscriptionsScreen from "../screens/admin/SubscriptionsScreen";
import AllSubscriptionsScreen from "../screens/admin/AllSubscriptionsScreen";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="ManageExams"
        screenOptions={{
          animation: "fade",
          header: ({ navigation, route }) => (
            <AdminHeader
              navigation={navigation}
              active={route.name === "ManageExams" ? "exams" : "subscriptions"}
            />
          ),
        }}
      >
        <Stack.Screen name="ManageExams" component={ManageExamsScreen} />
        <Stack.Screen name="Subscriptions" component={SubscriptionsScreen} />
        <Stack.Screen name="AllSubscriptions" component={AllSubscriptionsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}