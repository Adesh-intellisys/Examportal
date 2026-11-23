import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";
import { Subscription } from "../../services/subscriptionService";
import { formatINR, formatSubDate, initials } from "../../utils/format";
import ActionButton from "../common/ActionButton";
import Pill from "../common/Pill";

interface Props {
  sub: Subscription | null; // null = closed
  onClose: () => void;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {children}
    </View>
  );
}

export default function SubscriptionDetailsModal({ sub, onClose }: Props) {
  return (
    <Modal visible={!!sub} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          {sub && (
            <>
              <View style={styles.head}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials(sub.student)}</Text>
                </View>
                <Text style={styles.name} numberOfLines={1}>{sub.student}</Text>
              </View>

              <Row label="Subscription ID"><Text style={styles.value}>#SUB-{sub.id}</Text></Row>
              <Row label="Email"><Text style={styles.value}>{sub.email}</Text></Row>
              <Row label="Plan"><Pill label={sub.plan} /></Row>
              <Row label="Exam"><Pill label={sub.exam} /></Row>
              <Row label="Amount"><Text style={styles.value}>{formatINR(sub.amount)}</Text></Row>
              <Row label="Start Date"><Text style={styles.value}>{formatSubDate(sub.startDate)}</Text></Row>
              <Row label="Status"><Pill label={sub.status} /></Row>

              <ActionButton style={{ marginTop: 18 }} kind="outline" title="Close" onPress={onClose} />
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(7,21,45,0.6)", justifyContent: "center", padding: 20 },
  card: { backgroundColor: colors.text, borderRadius: 22, padding: 20 },
  head: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  avatar: {
    width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(105,87,255,0.15)",
  },
  avatarText: { fontSize: 13, fontWeight: "800", color: colors.purple },
  name: { flex: 1, fontSize: 18, fontWeight: "800", color: colors.heading },
  row: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  rowLabel: { fontSize: 12, fontWeight: "600", color: colors.purple },
  value: { fontSize: 14, fontWeight: "700", color: colors.heading, flexShrink: 1, textAlign: "right", marginLeft: 12 },
});