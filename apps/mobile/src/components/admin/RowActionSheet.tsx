import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { Subscription, SubStatus } from "../../services/subscriptionService";

interface Props {
  sub: Subscription | null; // null = closed
  onClose: () => void;
  onView: (s: Subscription) => void;
  onStatus: (s: Subscription, status: SubStatus) => void;
}

export default function RowActionSheet({ sub, onClose, onView, onStatus }: Props) {
  // close the sheet first, then run the action (avoids two modals overlapping)
  const run = (fn: (s: Subscription) => void) => () => {
    if (!sub) return;
    const current = sub;
    onClose();
    setTimeout(() => fn(current), 250);
  };

  return (
    <Modal visible={!!sub} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={styles.sheet}>
          <Text style={styles.title} numberOfLines={1}>{sub?.student}</Text>

          <Pressable style={styles.item} onPress={run(onView)}>
            <Ionicons name="eye-outline" size={20} color={colors.heading} />
            <Text style={styles.itemText}>View details</Text>
          </Pressable>

          {sub?.status === "Active" ? (
            <Pressable style={styles.item} onPress={run((s) => onStatus(s, "Cancelled"))}>
              <Ionicons name="ban-outline" size={20} color={colors.danger} />
              <Text style={[styles.itemText, { color: colors.danger }]}>Cancel subscription</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.item} onPress={run((s) => onStatus(s, "Active"))}>
              <Ionicons name="refresh-outline" size={20} color={colors.heading} />
              <Text style={styles.itemText}>Reactivate</Text>
            </Pressable>
          )}

          <Pressable style={[styles.item, styles.closeItem]} onPress={onClose}>
            <Text style={[styles.itemText, { color: colors.purple, textAlign: "center", flex: 1 }]}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(7,21,45,0.55)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.text, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 16, paddingBottom: 28,
  },
  title: { fontSize: 16, fontWeight: "800", color: colors.heading, marginBottom: 8, paddingHorizontal: 8 },
  item: {
    flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 8,
    borderRadius: 12,
  },
  itemText: { fontSize: 15, fontWeight: "600", color: colors.heading },
  closeItem: { marginTop: 4, backgroundColor: colors.sectionBg },
});