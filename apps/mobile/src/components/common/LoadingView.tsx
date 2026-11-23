import { View, ActivityIndicator } from "react-native";
import { colors } from "../../theme/colors";

export default function LoadingView() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator size="large" color={colors.purple} />
    </View>
  );
}