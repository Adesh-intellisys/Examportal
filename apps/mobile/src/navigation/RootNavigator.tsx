import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminHeader from "../components/layout/AdminHeader";
import ExamScreen from "../screens/admin/Exam";
import SubscriptionScreen, { AllSubscriptionsScreen } from "../screens/admin/Subscription";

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
        <Stack.Screen name="ManageExams" component={ExamScreen} />
        <Stack.Screen name="Subscriptions" component={SubscriptionScreen} />
        <Stack.Screen name="AllSubscriptions" component={AllSubscriptionsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}