import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { Subscription } from "../../services/subscriptionService";
import { formatINR, formatSubDate, initials } from "../../utils/format";
import Pill from "../common/Pill";

interface Props {
  sub: Subscription;
  selected?: boolean;
  selecting?: boolean; // true while any card is ticked
  onPress: (s: Subscription) => void;
  onMenu: (s: Subscription) => void;
  onToggleSelect?: (s: Subscription) => void;
}

export default function SubscriptionRow({
  sub, selected = false, selecting = false, onPress, onMenu, onToggleSelect,
}: Props) {
  const canSelect = !!onToggleSelect;

  return (
    <Pressable
      onPress={() => (selecting && canSelect ? onToggleSelect!(sub) : onPress(sub))}
      onLongPress={() => canSelect && onToggleSelect!(sub)}
      delayLongPress={350}
      style={({ pressed }) => [
        styles.card,
        selected && styles.selected,
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.95 },
      ]}
    >
      <View style={styles.top}>
        {selecting && canSelect ? (
          <Ionicons
            name={selected ? "checkmark-circle" : "ellipse-outline"}
            size={26}
            color={selected ? colors.purple : colors.border}
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(sub.student)}</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>{sub.student}</Text>
          <Text style={styles.email} numberOfLines={1}>{sub.email}</Text>
        </View>
        {!selecting && (
          <Pressable onPress={() => onMenu(sub)} hitSlop={10} style={styles.menu}>
            <Ionicons name="ellipsis-vertical" size={18} color={colors.heading} />
          </Pressable>
        )}
      </View>

      <View style={styles.pills}>
        <Pill label={sub.plan} />
        <Pill label={sub.exam} />
        <Pill label={sub.status} />
      </View>

      <View style={styles.bottom}>
        <Text style={styles.amount}>{formatINR(sub.amount)}</Text>
        <Text style={styles.date}>Start: {formatSubDate(sub.startDate)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.text, borderRadius: 16, borderWidth: 1.5, borderColor: colors.border, padding: 14,
  },
  selected: { borderColor: colors.purple, backgroundColor: "#F3F1FF" },
  top: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(105,87,255,0.15)",
  },
  avatarText: { fontSize: 12, fontWeight: "800", color: colors.purple },
  name: { fontSize: 15, fontWeight: "700", color: colors.heading },
  email: { fontSize: 11, color: colors.purple },
  menu: { width: 30, height: 30, alignItems: "center", justifyContent: "center" },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12 },
  bottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  amount: { fontSize: 16, fontWeight: "800", color: colors.heading },
  date: { fontSize: 12, color: colors.purple, fontWeight: "600" },
});