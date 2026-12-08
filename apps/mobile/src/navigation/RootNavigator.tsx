import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminOffersScreen from "../screens/admin/AdminOffersScreen";

type RootStackParamList = {
  AdminOffers: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="AdminOffers"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen component={AdminOffersScreen} name="AdminOffers" />
      </Stack.Navigator>
    </NavigationContainer>
  );
}