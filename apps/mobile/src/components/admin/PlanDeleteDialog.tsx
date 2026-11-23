import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { Plan } from "../../services/subscriptionService";
import ActionButton from "../common/ActionButton";

interface Props {
  plan: Plan | null; // null = closed
  students: number;
  onDeactivate: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function PlanDeleteDialog({ plan, students, onDeactivate, onDelete, onClose }: Props) {
  return (
    <Modal visible={!!plan} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.icon}>
            <Ionicons name="warning" size={28} color="#B36B00" />
          </View>
          <Text style={styles.title}>Delete “{plan?.name}”?</Text>
          <Text style={styles.text}>
            {students} active student{students === 1 ? "" : "s"} {students === 1 ? "is" : "are"} on this
            plan. Deleting it can leave them without a plan.
          </Text>
          {plan?.active && (
            <Text style={styles.text}>
              Deactivating hides the plan from new students but keeps their access.
            </Text>
          )}

          <View style={styles.actions}>
            {plan?.active && <ActionButton title="Deactivate instead" onPress={onDeactivate} />}
            <ActionButton kind="danger" icon="trash" title="Delete anyway" onPress={onDelete} />
            <ActionButton kind="outline" title="Cancel" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(7,21,45,0.6)", justifyContent: "center", padding: 22 },
  card: { backgroundColor: colors.text, borderRadius: 22, padding: 22, alignItems: "center" },
  icon: {
    width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(255,170,36,0.2)", marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: "800", color: colors.heading, textAlign: "center" },
  text: { fontSize: 13, color: colors.heading, textAlign: "center", marginTop: 8, lineHeight: 19 },
  actions: { alignSelf: "stretch", gap: 10, marginTop: 20 },
});