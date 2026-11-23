import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet,
  Switch, Text, TextInput, TextInputProps, View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { ALL_EXAMS, Plan } from "../../services/subscriptionService";
import ActionButton from "../common/ActionButton";
import Chip from "../common/Chip";

type FormState = Omit<Plan, "price" | "features" | "mockTests" | "maxExams"> & {
  price: string;
  mockTests: string;
  maxExams: string; // kept in the data, but not shown in the form
  featuresText: string;
};

const emptyForm: FormState = {
  id: null, name: "", icon: "star", price: "0", period: "month", tagline: "",
  featuresText: "", exams: [], active: true, badge: "", mockTests: "0", maxExams: "0",
};

const PERIODS: { key: Plan["period"]; label: string }[] = [
  { key: "", label: "One time / Free" },
  { key: "month", label: "Per month" },
  { key: "year", label: "Per year" },
];

const BADGES: { key: Plan["badge"]; label: string }[] = [
  { key: "", label: "None" },
  { key: "popular", label: "Most Popular" },
  { key: "value", label: "Best Value" },
];

const digits = (t: string) => t.replace(/[^0-9]/g, "");

function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#999"
        {...props}
        style={[styles.input, props.multiline && styles.multi]}
      />
    </View>
  );
}

interface Props {
  plan: Plan | null; // null = closed
  saving: boolean;
  onSave: (plan: Plan) => void;
  onClose: () => void;
}

export default function PlanFormModal({ plan, saving, onSave, onClose }: Props) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (plan) {
      setForm({
        ...plan,
        price: String(plan.price),
        mockTests: String(plan.mockTests ?? 0),
        maxExams: String(plan.maxExams ?? 0),
        featuresText: plan.features.join("\n"),
      });
      setError("");
    }
  }, [plan]);

  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));
  const toggleExam = (name: string) =>
    set({
      exams: form.exams.includes(name) ? form.exams.filter((e) => e !== name) : [...form.exams, name],
    });

  const submit = () => {
    if (!form.name.trim()) return setError("Please enter the plan name.");
    const price = Number(form.price);
    if (form.price.trim() === "" || Number.isNaN(price) || price < 0)
      return setError("Please enter a valid price (0 or more).");
    if (form.exams.length === 0) return setError("Select at least one applicable exam.");

    const { featuresText, price: _price, mockTests, maxExams, ...rest } = form;
    onSave({
      ...rest,
      price,
      mockTests: Number(mockTests || 0),
      maxExams: Number(maxExams || 0),
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      features: featuresText.split("\n").map((l) => l.trim()).filter(Boolean),
    });
  };

  const isNew = !plan?.id;

  return (
    <Modal visible={!!plan} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={styles.sheet}>
            <View style={styles.head}>
              <Text style={styles.title}>{isNew ? "Add New Plan" : `Edit ${plan?.name ?? ""}`}</Text>
              <Pressable onPress={onClose} hitSlop={10}>
                <Ionicons name="close" size={24} color={colors.heading} />
              </Pressable>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Field label="Plan Name" value={form.name} onChangeText={(t) => set({ name: t })} />
              <Field
                label="Price (₹)"
                value={form.price}
                keyboardType="number-pad"
                onChangeText={(t) => set({ price: digits(t) })}
              />

              <Text style={[styles.label, { marginTop: 14 }]}>Billing</Text>
              <View style={styles.chips}>
                {PERIODS.map((p) => (
                  <Chip key={p.label} label={p.label} selected={form.period === p.key} onPress={() => set({ period: p.key })} />
                ))}
              </View>

              <Field label="Short description" value={form.tagline} onChangeText={(t) => set({ tagline: t })} />

              <Field
                label="Mock tests (0 = unlimited)"
                value={form.mockTests}
                keyboardType="number-pad"
                onChangeText={(t) => set({ mockTests: digits(t) })}
              />

              <Text style={[styles.label, { marginTop: 16 }]}>Badge</Text>
              <View style={styles.chips}>
                {BADGES.map((b) => (
                  <Chip key={b.label} check label={b.label} selected={form.badge === b.key} onPress={() => set({ badge: b.key })} />
                ))}
              </View>

              <Field
                label="Features (one per line)"
                value={form.featuresText}
                multiline
                onChangeText={(t) => set({ featuresText: t })}
              />

              <Text style={[styles.label, { marginTop: 16 }]}>Applicable Exams</Text>
              <View style={styles.chips}>
                {ALL_EXAMS.map((name) => (
                  <Chip key={name} check label={name} selected={form.exams.includes(name)} onPress={() => toggleExam(name)} />
                ))}
              </View>

              <View style={styles.switchRow}>
                <Switch
                  value={form.active}
                  onValueChange={(v) => set({ active: v })}
                  trackColor={{ false: "#C7C9E0", true: colors.purple }}
                  thumbColor={colors.text}
                />
                <Text style={styles.switchLabel}>Active</Text>
              </View>

              {!!error && <Text style={styles.error}>{error}</Text>}

              <View style={styles.actions}>
                <ActionButton style={{ flex: 1 }} kind="outline" title="Cancel" onPress={onClose} />
                <ActionButton style={{ flex: 1 }} title="Save Plan" loading={saving} onPress={submit} />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(7,21,45,0.6)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.text, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, maxHeight: "92%",
  },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { ...typography.heading, fontSize: 18, color: colors.heading },
  label: { ...typography.label, color: colors.purple, marginBottom: 6 },
  input: {
    minHeight: 44, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border,
    paddingHorizontal: 14, color: colors.heading, backgroundColor: colors.text,
  },
  multi: { minHeight: 96, paddingTop: 10, textAlignVertical: "top" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 16 },
  switchLabel: { fontSize: 14, fontWeight: "600", color: colors.heading },
  error: { color: colors.danger, fontSize: 13, fontWeight: "600", marginTop: 14 },
  actions: { flexDirection: "row", gap: 10, marginTop: 22, marginBottom: 8 },
});