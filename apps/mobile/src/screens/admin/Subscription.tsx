/* =====================================================
   SUBSCRIPTION SCREENS (mobile): everything in one file
   1. helpers + shared actions   2. plan card / form / delete dialog
   3. subscription row, menu sheet, details
   4. Subscription screen (default export)
   5. All Subscriptions screen (named export: AllSubscriptionsScreen)
   ===================================================== */
import { ComponentProps, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch,
  Text, TextInput, TextInputProps, View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { ToneName, colors, tones } from "../../theme/colors";
import { typography } from "../../theme/typography";
import AdminStatCard from "../../components/admin/AdminStatCard";
import PageBanner from "../../components/admin/PageBanner";
import SectionTitle from "../../components/admin/SectionTitle";
import { ActionButton, Chip, FadeInView, Pill, Skeleton } from "../../components/common/common";
import { useToast } from "../../context/ToastContext";
import {
  ALL_EXAMS, Plan, SubStatus, Subscription, deletePlan, getFreeExamPolicy, getPlans,
  getSubscriptions, restorePlan, saveFreeExamPolicy, savePlan, setPlanActive,
  updateSubscriptionStatuses,
} from "../../services/subscriptionService";
import { confirmAction } from "../../utils/confirm";

type IconName = ComponentProps<typeof Ionicons>["name"];

/* ---------------------------------------------------
   1. HELPERS + SHARED ACTIONS
   --------------------------------------------------- */
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// 485000 -> ₹4,85,000 (Indian digit grouping)
function formatINR(n: number): string {
  const s = Math.round(Number(n)).toString();
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3 : last3;
  return `₹${grouped}`;
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// 2026-10-20 -> 20 OCT 2026
function formatSubDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

const initials = (name: string) =>
  name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

// shared by both screens: the ⋮ sheet, the details pop-up and status changes with Undo
function useSubscriptionActions(reload: () => Promise<void> | void) {
  const toast = useToast();
  const [menuSub, setMenuSub] = useState<Subscription | null>(null);
  const [details, setDetails] = useState<Subscription | null>(null);

  const changeStatus = async (sub: Subscription, status: SubStatus) => {
    const previous = sub.status;
    await updateSubscriptionStatuses([{ id: sub.id, status }]);
    await reload();
    toast(`${sub.student}'s subscription ${status === "Cancelled" ? "cancelled" : "reactivated"}`, {
      actionLabel: "Undo",
      onAction: async () => {
        await updateSubscriptionStatuses([{ id: sub.id, status: previous }]);
        await reload();
      },
    });
  };

  return { menuSub, setMenuSub, details, setDetails, changeStatus };
}

/* ---------------------------------------------------
   2. PLAN CARD
   --------------------------------------------------- */
const PLAN_ICONS: Record<string, IconName> = { crown: "ribbon", star: "star", gem: "diamond", calendar: "calendar" };

const RIBBONS = {
  popular: { label: "Most Popular", icon: "flame" as IconName, colors: ["#FF6A3D", "#FFAA24"] as [string, string] },
  value: { label: "Best Value", icon: "sparkles" as IconName, colors: ["#6957FF", "#9B7BFF"] as [string, string] },
};

// colour + icon are chosen by plan name; any other plan gets a colour from its id
const BY_NAME: Record<string, { tone: ToneName; icon: string }> = {
  free: { tone: "mint", icon: "crown" },
  premium: { tone: "rose", icon: "star" },
  pro: { tone: "sky", icon: "gem" },
  annual: { tone: "peach", icon: "calendar" },
};
const CYCLE: ToneName[] = ["mint", "rose", "sky", "peach"];

function look(plan: Plan): { tone: ToneName; icon: string } {
  const named = BY_NAME[plan.name.trim().toLowerCase()];
  if (named) return named;
  return { tone: CYCLE[Math.abs(Number(plan.id) || 0) % CYCLE.length], icon: plan.icon };
}

const limitText = (n: number) => (Number(n) > 0 ? String(n) : "Unlimited");

interface PlanCardProps {
  plan: Plan;
  index: number;
  removing: boolean;
  students: number;
  savings: number;
  onEdit: (p: Plan) => void;
  onToggle: (p: Plan) => void;
  onDelete: (p: Plan) => void;
}

function PlanCard({ plan, index, removing, students, savings, onEdit, onToggle, onDelete }: PlanCardProps) {
  const float = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;

  // icon floats up and down
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1600, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  // card shrinks and fades when it is being deleted
  useEffect(() => {
    if (removing) Animated.timing(out, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  }, [removing]);

  const { tone, icon } = look(plan);
  const t = tones[tone];
  const ribbon = plan.badge ? RIBBONS[plan.badge] : null;

  return (
    <FadeInView delay={index * 90 + 150}>
      <Animated.View
        style={{
          opacity: out,
          transform: [{ scale: out.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
        }}
      >
        <View style={[planStyles.shadow, { shadowColor: t.fg }, !plan.active && planStyles.off]}>
          <View style={planStyles.card}>
            {/* tinted header + coloured top bar */}
            <LinearGradient colors={[t.from, "#FFFFFF"]} locations={[0, 0.4]} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={t.bar} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={planStyles.topBar} />

            {ribbon && (
              <LinearGradient
                colors={ribbon.colors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={planStyles.ribbon}
              >
                <Ionicons name={ribbon.icon} size={11} color={colors.text} />
                <Text style={planStyles.ribbonText}>{ribbon.label}</Text>
              </LinearGradient>
            )}

            <View style={planStyles.status}>
              <Pill label={plan.active ? "Active" : "Inactive"} />
            </View>

            <View style={[planStyles.body, ribbon && { paddingTop: 38 }]}>
              <View style={planStyles.top}>
                <Animated.View
                  style={[
                    planStyles.icon,
                    {
                      backgroundColor: t.fg,
                      shadowColor: t.fg,
                      transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }],
                    },
                  ]}
                >
                  <Ionicons name={PLAN_ICONS[icon] || "star"} size={22} color={colors.text} />
                </Animated.View>
                <View style={{ flex: 1 }}>
                  <Text style={planStyles.name}>{plan.name}</Text>
                  <Text style={planStyles.price}>
                    {formatINR(plan.price)}
                    {!!plan.period && <Text style={[planStyles.period, { color: t.text }]}> /{plan.period}</Text>}
                  </Text>
                  <Text style={[planStyles.tagline, { color: t.text }]}>{plan.tagline}</Text>
                  {savings > 0 && (
                    <View style={planStyles.save}>
                      <Text style={planStyles.saveText}>Save {savings}% vs monthly</Text>
                    </View>
                  )}
                </View>
              </View>

              <View style={planStyles.students}>
                <Ionicons name="people" size={14} color={t.text} />
                <Text style={[planStyles.studentsText, { color: t.text }]}>
                  {students} active student{students === 1 ? "" : "s"}
                </Text>
              </View>

              <View style={planStyles.limit}>
                <View style={planStyles.limitRow}>
                  <Ionicons name="clipboard-outline" size={13} color={t.text} />
                  <Text style={[planStyles.limitLabel, { color: t.text }]}>Mock tests</Text>
                </View>
                <Text style={planStyles.limitValue}>{limitText(plan.mockTests)}</Text>
              </View>

              <View style={planStyles.features}>
                {plan.features.map((f) => (
                  <View key={f} style={planStyles.feature}>
                    <Ionicons name="checkmark" size={15} color={t.fg} />
                    <Text style={planStyles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>

              <Text style={planStyles.examsLabel}>Applicable Exams</Text>
              <View style={planStyles.exams}>
                {plan.exams.map((e) => (
                  <Pill key={e} label={e} tone="purple" />
                ))}
              </View>

              <View style={planStyles.row}>
                <ActionButton style={{ flex: 1 }} icon="pencil" title="Edit Plan" onPress={() => onEdit(plan)} />
                <ActionButton
                  style={{ flex: 1 }}
                  kind="outline"
                  icon="power"
                  title={plan.active ? "Deactivate" : "Activate"}
                  onPress={() => onToggle(plan)}
                />
              </View>
              <ActionButton
                style={{ marginTop: 8 }}
                kind="danger"
                icon="trash"
                title="Delete Plan"
                onPress={() => onDelete(plan)}
              />
            </View>
          </View>
        </View>
      </Animated.View>
    </FadeInView>
  );
}

const planStyles = StyleSheet.create({
  shadow: {
    borderRadius: 18, backgroundColor: colors.text,
    shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 4,
  },
  card: { borderRadius: 18, borderWidth: 1.5, borderColor: colors.border, overflow: "hidden" },
  off: { opacity: 0.6 },
  topBar: { position: "absolute", top: 0, left: 0, right: 0, height: 5 },
  ribbon: {
    position: "absolute", top: 5, left: 0, zIndex: 2, flexDirection: "row", alignItems: "center",
    gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderBottomRightRadius: 12,
  },
  ribbonText: { color: colors.text, fontSize: 10, fontWeight: "800", letterSpacing: 0.3 },
  status: { position: "absolute", top: 14, right: 12, zIndex: 2 },
  body: { padding: 16, paddingTop: 22 },
  top: { flexDirection: "row", gap: 12 },
  icon: {
    width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center",
    shadowOpacity: 0.4, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  name: { ...typography.heading, color: colors.heading },
  price: { fontSize: 22, fontWeight: "800", color: colors.heading },
  period: { fontSize: 12, fontWeight: "600" },
  tagline: { fontSize: 12, fontWeight: "600" },
  save: {
    alignSelf: "flex-start", marginTop: 6, paddingHorizontal: 10, paddingVertical: 2,
    borderRadius: 10, backgroundColor: "rgba(0,184,148,0.18)",
  },
  saveText: { fontSize: 10, fontWeight: "800", color: "#00876C" },
  students: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14 },
  studentsText: { fontSize: 12, fontWeight: "700" },
  limit: {
    marginTop: 10, padding: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: colors.text,
    borderWidth: 1, borderColor: colors.border,
  },
  limitRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  limitLabel: { fontSize: 10, fontWeight: "600" },
  limitValue: { fontSize: 15, fontWeight: "800", color: colors.heading, marginTop: 2 },
  features: {
    marginTop: 14, paddingVertical: 12, gap: 8,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border,
  },
  feature: { flexDirection: "row", alignItems: "center", gap: 8 },
  featureText: { fontSize: 13, color: colors.heading },
  examsLabel: { fontSize: 11, fontWeight: "600", color: colors.heading, marginTop: 12, marginBottom: 8 },
  exams: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 16 },
  row: { flexDirection: "row", gap: 8 },
});

/* ---------------------------------------------------
   2b. PLAN FORM (add / edit sheet)
   --------------------------------------------------- */
type FormState = Omit<Plan, "price" | "features" | "mockTests" | "maxExams"> & {
  price: string;
  mockTests: string;
  maxExams: string; // kept in the data, not shown in the form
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
      <Text style={formStyles.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#999"
        {...props}
        style={[formStyles.input, props.multiline && formStyles.multi]}
      />
    </View>
  );
}

interface PlanFormProps {
  plan: Plan | null; // null = closed
  saving: boolean;
  onSave: (plan: Plan) => void;
  onClose: () => void;
}

function PlanFormModal({ plan, saving, onSave, onClose }: PlanFormProps) {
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
      <View style={formStyles.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={formStyles.sheet}>
            <View style={formStyles.head}>
              <Text style={formStyles.title}>{isNew ? "Add New Plan" : `Edit ${plan?.name ?? ""}`}</Text>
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

              <Text style={[formStyles.label, { marginTop: 14 }]}>Billing</Text>
              <View style={formStyles.chips}>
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

              <Text style={[formStyles.label, { marginTop: 16 }]}>Badge</Text>
              <View style={formStyles.chips}>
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

              <Text style={[formStyles.label, { marginTop: 16 }]}>Applicable Exams</Text>
              <View style={formStyles.chips}>
                {ALL_EXAMS.map((name) => (
                  <Chip key={name} check label={name} selected={form.exams.includes(name)} onPress={() => toggleExam(name)} />
                ))}
              </View>

              <View style={formStyles.switchRow}>
                <Switch
                  value={form.active}
                  onValueChange={(v) => set({ active: v })}
                  trackColor={{ false: "#C7C9E0", true: colors.purple }}
                  thumbColor={colors.text}
                />
                <Text style={formStyles.switchLabel}>Active</Text>
              </View>

              {!!error && <Text style={formStyles.error}>{error}</Text>}

              <View style={formStyles.actions}>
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

const formStyles = StyleSheet.create({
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

/* ---------------------------------------------------
   2c. DELETE-PLAN WARNING DIALOG
   --------------------------------------------------- */
interface DeleteDialogProps {
  plan: Plan | null; // null = closed
  students: number;
  onDeactivate: () => void;
  onDelete: () => void;
  onClose: () => void;
}

function PlanDeleteDialog({ plan, students, onDeactivate, onDelete, onClose }: DeleteDialogProps) {
  return (
    <Modal visible={!!plan} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={dlgStyles.backdrop} onPress={onClose}>
        <Pressable style={dlgStyles.card} onPress={() => {}}>
          <View style={dlgStyles.icon}>
            <Ionicons name="warning" size={28} color="#B36B00" />
          </View>
          <Text style={dlgStyles.title}>Delete “{plan?.name}”?</Text>
          <Text style={dlgStyles.text}>
            {students} active student{students === 1 ? "" : "s"} {students === 1 ? "is" : "are"} on this
            plan. Deleting it can leave them without a plan.
          </Text>
          {plan?.active && (
            <Text style={dlgStyles.text}>
              Deactivating hides the plan from new students but keeps their access.
            </Text>
          )}

          <View style={dlgStyles.actions}>
            {plan?.active && <ActionButton title="Deactivate instead" onPress={onDeactivate} />}
            <ActionButton kind="danger" icon="trash" title="Delete anyway" onPress={onDelete} />
            <ActionButton kind="outline" title="Cancel" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const dlgStyles = StyleSheet.create({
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

/* ---------------------------------------------------
   3. SUBSCRIPTION ROW, ⋮ SHEET, DETAILS
   --------------------------------------------------- */
interface RowProps {
  sub: Subscription;
  selected?: boolean;
  selecting?: boolean; // true while any card is ticked
  onPress: (s: Subscription) => void;
  onMenu: (s: Subscription) => void;
  onToggleSelect?: (s: Subscription) => void;
}

// tap = details, long-press = start selecting (View All screen only)
function SubscriptionRow({ sub, selected = false, selecting = false, onPress, onMenu, onToggleSelect }: RowProps) {
  const canSelect = !!onToggleSelect;

  return (
    <Pressable
      onPress={() => (selecting && canSelect ? onToggleSelect!(sub) : onPress(sub))}
      onLongPress={() => canSelect && onToggleSelect!(sub)}
      delayLongPress={350}
      style={({ pressed }) => [
        rowStyles.card,
        selected && rowStyles.selected,
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.95 },
      ]}
    >
      <View style={rowStyles.top}>
        {selecting && canSelect ? (
          <Ionicons
            name={selected ? "checkmark-circle" : "ellipse-outline"}
            size={26}
            color={selected ? colors.purple : colors.border}
          />
        ) : (
          <View style={rowStyles.avatar}>
            <Text style={rowStyles.avatarText}>{initials(sub.student)}</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={rowStyles.name} numberOfLines={1}>{sub.student}</Text>
          <Text style={rowStyles.email} numberOfLines={1}>{sub.email}</Text>
        </View>
        {!selecting && (
          <Pressable onPress={() => onMenu(sub)} hitSlop={10} style={rowStyles.menu}>
            <Ionicons name="ellipsis-vertical" size={18} color={colors.heading} />
          </Pressable>
        )}
      </View>

      <View style={rowStyles.pills}>
        <Pill label={sub.plan} />
        <Pill label={sub.exam} />
        <Pill label={sub.status} />
      </View>

      <View style={rowStyles.bottom}>
        <Text style={rowStyles.amount}>{formatINR(sub.amount)}</Text>
        <Text style={rowStyles.date}>Start: {formatSubDate(sub.startDate)}</Text>
      </View>
    </Pressable>
  );
}

const rowStyles = StyleSheet.create({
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

interface SheetProps {
  sub: Subscription | null; // null = closed
  onClose: () => void;
  onView: (s: Subscription) => void;
  onStatus: (s: Subscription, status: SubStatus) => void;
}

function RowActionSheet({ sub, onClose, onView, onStatus }: SheetProps) {
  // close the sheet first, then run the action (avoids two modals overlapping)
  const run = (fn: (s: Subscription) => void) => () => {
    if (!sub) return;
    const current = sub;
    onClose();
    setTimeout(() => fn(current), 250);
  };

  return (
    <Modal visible={!!sub} transparent animationType="slide" onRequestClose={onClose}>
      <View style={sheetStyles.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={sheetStyles.sheet}>
          <Text style={sheetStyles.title} numberOfLines={1}>{sub?.student}</Text>

          <Pressable style={sheetStyles.item} onPress={run(onView)}>
            <Ionicons name="eye-outline" size={20} color={colors.heading} />
            <Text style={sheetStyles.itemText}>View details</Text>
          </Pressable>

          {sub?.status === "Active" ? (
            <Pressable style={sheetStyles.item} onPress={run((s) => onStatus(s, "Cancelled"))}>
              <Ionicons name="ban-outline" size={20} color={colors.danger} />
              <Text style={[sheetStyles.itemText, { color: colors.danger }]}>Cancel subscription</Text>
            </Pressable>
          ) : (
            <Pressable style={sheetStyles.item} onPress={run((s) => onStatus(s, "Active"))}>
              <Ionicons name="refresh-outline" size={20} color={colors.heading} />
              <Text style={sheetStyles.itemText}>Reactivate</Text>
            </Pressable>
          )}

          <Pressable style={[sheetStyles.item, sheetStyles.closeItem]} onPress={onClose}>
            <Text style={[sheetStyles.itemText, { color: colors.purple, textAlign: "center", flex: 1 }]}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const sheetStyles = StyleSheet.create({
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

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={detStyles.row}>
      <Text style={detStyles.rowLabel}>{label}</Text>
      {children}
    </View>
  );
}

function SubscriptionDetailsModal({ sub, onClose }: { sub: Subscription | null; onClose: () => void }) {
  return (
    <Modal visible={!!sub} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={detStyles.backdrop} onPress={onClose}>
        <Pressable style={detStyles.card} onPress={() => {}}>
          {sub && (
            <>
              <View style={detStyles.head}>
                <View style={detStyles.avatar}>
                  <Text style={detStyles.avatarText}>{initials(sub.student)}</Text>
                </View>
                <Text style={detStyles.name} numberOfLines={1}>{sub.student}</Text>
              </View>

              <DetailRow label="Subscription ID"><Text style={detStyles.value}>#SUB-{sub.id}</Text></DetailRow>
              <DetailRow label="Email"><Text style={detStyles.value}>{sub.email}</Text></DetailRow>
              <DetailRow label="Plan"><Pill label={sub.plan} /></DetailRow>
              <DetailRow label="Exam"><Pill label={sub.exam} /></DetailRow>
              <DetailRow label="Amount"><Text style={detStyles.value}>{formatINR(sub.amount)}</Text></DetailRow>
              <DetailRow label="Start Date"><Text style={detStyles.value}>{formatSubDate(sub.startDate)}</Text></DetailRow>
              <DetailRow label="Status"><Pill label={sub.status} /></DetailRow>

              <ActionButton style={{ marginTop: 18 }} kind="outline" title="Close" onPress={onClose} />
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const detStyles = StyleSheet.create({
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

/* ---------------------------------------------------
   4. SUBSCRIPTION SCREEN (default export)
   --------------------------------------------------- */
const blankPlan = (): Plan => ({
  id: null, name: "", icon: "star", price: 0, period: "month",
  tagline: "", features: [], exams: [...ALL_EXAMS], active: true,
  badge: "", mockTests: 0, maxExams: 0,
});

export default function SubscriptionScreen() {
  const navigation = useNavigation<any>();
  const toast = useToast();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [policy, setPolicy] = useState("1");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const firstLoad = useRef(true);

  // the short wait lets the loading skeletons show; remove it once data comes from the API
  const load = useCallback(async () => {
    const [p, s, n] = await Promise.all([
      getPlans(), getSubscriptions(), getFreeExamPolicy(),
      firstLoad.current ? sleep(500) : Promise.resolve(),
    ]);
    setPlans(p);
    setSubs(s);
    setPolicy(String(n));
    setLoading(false);
    firstLoad.current = false;
  }, []);

  // reload every time this screen is shown (e.g. coming back from View All)
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const reloadPlans = async () => setPlans(await getPlans());
  const reloadSubs = async () => setSubs(await getSubscriptions());
  const { menuSub, setMenuSub, details, setDetails, changeStatus } = useSubscriptionActions(reloadSubs);

  const activeStudents = (planName: string) =>
    subs.filter((s) => s.status === "Active" && s.plan === planName).length;

  // "Save 33% vs monthly" for yearly plans, compared with the cheapest paid monthly plan
  const monthlyPrices = plans.filter((p) => p.period === "month" && p.price > 0).map((p) => p.price);
  const cheapestMonthly = monthlyPrices.length ? Math.min(...monthlyPrices) : 0;
  const savingsFor = (p: Plan) =>
    p.period === "year" && cheapestMonthly
      ? Math.max(0, Math.round((1 - p.price / (cheapestMonthly * 12)) * 100))
      : 0;

  /* ---- plans ---- */
  const handleSave = async (plan: Plan) => {
    const isNew = !plan.id;
    setSaving(true);
    await savePlan(plan);
    await reloadPlans();
    setSaving(false);
    setEditing(null);
    toast(isNew ? `"${plan.name}" plan created` : `"${plan.name}" plan updated`);
  };

  const handleToggle = async (plan: Plan) => {
    await setPlanActive(plan.id as number, !plan.active);
    await reloadPlans();
    if (plan.active) {
      toast(`"${plan.name}" deactivated`, {
        actionLabel: "Undo",
        onAction: async () => {
          await setPlanActive(plan.id as number, true);
          await reloadPlans();
        },
      });
    } else {
      toast(`"${plan.name}" activated`);
    }
  };

  const performDelete = async (plan: Plan) => {
    setDeleteTarget(null);
    const index = plans.findIndex((p) => p.id === plan.id);
    setRemovingId(plan.id);
    await sleep(320); // lets the card shrink away first
    await deletePlan(plan.id as number);
    await reloadPlans();
    setRemovingId(null);
    toast(`"${plan.name}" deleted`, {
      actionLabel: "Undo",
      onAction: async () => {
        await restorePlan(plan, index);
        await reloadPlans();
        toast(`"${plan.name}" restored`, { type: "info" });
      },
    });
  };

  // plans with active students get a warning dialog first
  const requestDelete = (plan: Plan) =>
    activeStudents(plan.name) > 0 ? setDeleteTarget(plan) : performDelete(plan);

  /* ---- policy ---- */
  const handlePolicy = async () => {
    const n = Number(policy);
    if (policy.trim() === "" || Number.isNaN(n) || n < 0) {
      toast("Enter a free exam count of 0 or more.", { type: "error" });
      return;
    }
    await saveFreeExamPolicy(n);
    toast("Free exam policy updated");
  };

  const activePlans = plans.filter((p) => p.active).length;
  const recent = [...subs].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, 3);

  return (
    <View style={mainStyles.screen}>
      <ScrollView contentContainerStyle={mainStyles.content} keyboardShouldPersistTaps="handled">
        <FadeInView>
          <PageBanner title="Subscription Management" subtitle="Manage Plans, Pricing and student access" />
        </FadeInView>

        {/* stats */}
        {loading ? (
          <View style={mainStyles.stats}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={mainStyles.statSkel}>
                <Skeleton width={38} height={38} radius={12} />
                <View style={{ flex: 1, gap: 8 }}>
                  <Skeleton width="60%" height={10} />
                  <Skeleton width="40%" height={16} />
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={mainStyles.stats}>
            <AdminStatCard icon="layers" tone="purple" label="Total Plans" value={plans.length} />
            <AdminStatCard icon="people" tone="mint" label="Total Subscribers" value="1,249" delay={80} />
            <AdminStatCard icon="wallet" tone="peach" label="Monthly Revenue" value="₹4,85,000" delay={160} />
            <AdminStatCard icon="shield-checkmark" tone="sky" label="Active Plans" value={activePlans} delay={240} />
          </View>
        )}

        {/* plans */}
        <FadeInView delay={150}>
          <View style={mainStyles.sectionHead}>
            <SectionTitle>Subscription Plans</SectionTitle>
            <ActionButton title="+ Add New plan" onPress={() => setEditing(blankPlan())} />
          </View>
        </FadeInView>

        {loading ? (
          [0, 1].map((i) => (
            <View key={i} style={mainStyles.planSkel}>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Skeleton width={44} height={44} radius={13} />
                <View style={{ flex: 1, gap: 8 }}>
                  <Skeleton width="45%" height={14} />
                  <Skeleton width="65%" height={22} />
                </View>
              </View>
              <Skeleton height={12} style={{ marginTop: 20 }} />
              <Skeleton width="75%" height={12} style={{ marginTop: 10 }} />
              <Skeleton height={36} radius={20} style={{ marginTop: 22 }} />
            </View>
          ))
        ) : plans.length === 0 ? (
          <Text style={mainStyles.empty}>No plans yet. Tap "+ Add New plan" to create one.</Text>
        ) : (
          plans.map((plan, i) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              index={Math.min(i, 4)}
              removing={removingId === plan.id}
              students={activeStudents(plan.name)}
              savings={savingsFor(plan)}
              onEdit={setEditing}
              onToggle={handleToggle}
              onDelete={requestDelete}
            />
          ))
        )}

        {/* recent subscriptions */}
        <FadeInView delay={200}>
          <View style={[mainStyles.sectionHead, { marginTop: 8 }]}>
            <SectionTitle>Recent Subscriptions</SectionTitle>
            <Pressable
              onPress={() => navigation.navigate("AllSubscriptions")}
              style={({ pressed }) => [mainStyles.viewAll, pressed && { opacity: 0.6 }]}
            >
              <Text style={mainStyles.viewAllText}>View All</Text>
              <Ionicons name="arrow-forward" size={15} color={colors.purple} />
            </Pressable>
          </View>
        </FadeInView>

        {loading
          ? [0, 1, 2].map((i) => (
              <View key={i} style={mainStyles.rowSkel}>
                <Skeleton width={36} height={36} radius={18} />
                <View style={{ flex: 1, gap: 8 }}>
                  <Skeleton width="50%" height={12} />
                  <Skeleton width="30%" height={10} />
                </View>
              </View>
            ))
          : recent.map((s) => (
              <SubscriptionRow key={s.id} sub={s} onPress={setDetails} onMenu={setMenuSub} />
            ))}

        {/* free exam policy */}
        <FadeInView delay={250}>
          <LinearGradient
            colors={["#ECE9FF", "#FFFFFF"]}
            locations={[0, 0.65]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.35, y: 1 }}
            style={mainStyles.policyCard}
          >
            <View style={mainStyles.policyHead}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.purple} />
              <Text style={mainStyles.sectionTitle}>Free Exam Policy</Text>
            </View>
            <Text style={mainStyles.label}>Free exams allowed per student</Text>
            <TextInput
              value={policy}
              onChangeText={(t) => setPolicy(t.replace(/[^0-9]/g, ""))}
              keyboardType="number-pad"
              style={mainStyles.policyInput}
            />
            <Text style={mainStyles.policyNote}>
              Students can access {policy || 0} free exam before subscribing to a plan.
            </Text>
            <ActionButton kind="outline" icon="settings-outline" title="Manage Policy" onPress={handlePolicy} />
          </LinearGradient>
        </FadeInView>
      </ScrollView>

      <PlanFormModal plan={editing} saving={saving} onSave={handleSave} onClose={() => setEditing(null)} />
      <PlanDeleteDialog
        plan={deleteTarget}
        students={deleteTarget ? activeStudents(deleteTarget.name) : 0}
        onClose={() => setDeleteTarget(null)}
        onDeactivate={async () => {
          const plan = deleteTarget;
          setDeleteTarget(null);
          if (plan) await handleToggle(plan);
        }}
        onDelete={() => deleteTarget && performDelete(deleteTarget)}
      />
      <RowActionSheet sub={menuSub} onClose={() => setMenuSub(null)} onView={setDetails} onStatus={changeStatus} />
      <SubscriptionDetailsModal sub={details} onClose={() => setDetails(null)} />
    </View>
  );
}

const mainStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sectionBg },
  content: { padding: 16, gap: 14, paddingBottom: 110 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  statSkel: {
    flexBasis: "47%", flexGrow: 1, flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: colors.text, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 12,
  },
  planSkel: {
    backgroundColor: colors.text, borderRadius: 18, borderWidth: 1.5, borderColor: colors.border, padding: 16,
  },
  rowSkel: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.text,
    borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 14,
  },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  sectionTitle: { ...typography.heading, fontSize: 17, color: colors.heading },
  empty: { textAlign: "center", color: colors.heading, opacity: 0.6, paddingVertical: 24 },
  viewAll: { flexDirection: "row", alignItems: "center", gap: 4 },
  viewAllText: { color: colors.purple, fontWeight: "800", fontSize: 14 },
  policyCard: { borderRadius: 18, borderWidth: 1, borderColor: "#D9D3FF", padding: 16 },
  policyHead: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  label: { ...typography.label, color: colors.purple, marginBottom: 6 },
  policyInput: {
    height: 44, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.text,
    textAlign: "center", fontWeight: "700", fontSize: 16, color: colors.heading,
  },
  policyNote: { fontSize: 12, color: colors.purple, marginVertical: 10 },
});

/* ---------------------------------------------------
   5. ALL SUBSCRIPTIONS SCREEN (named export)
   --------------------------------------------------- */
const PAGE_SIZE = 8;
const TABS = ["All", "Active", "Cancelled", "Expired"];
const SORTS = [
  { key: "newest", label: "Newest" },
  { key: "oldest", label: "Oldest" },
  { key: "high", label: "Amount ↓" },
  { key: "low", label: "Amount ↑" },
  { key: "name", label: "Name A–Z" },
];

function FilterRow({ label, options, value, onChange }: {
  label: string;
  options: { key: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={allStyles.filterLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={allStyles.chipRow}>
        {options.map((o) => (
          <Chip key={o.key} label={o.label} selected={value === o.key} onPress={() => onChange(o.key)} />
        ))}
      </ScrollView>
    </View>
  );
}

export function AllSubscriptionsScreen() {
  const navigation = useNavigation<any>();
  const toast = useToast();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState("All");
  const [exam, setExam] = useState("All");
  const [tab, setTab] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const firstLoad = useRef(true);

  // the short wait lets the loading skeleton show; remove it once data comes from the API
  const reload = useCallback(async () => {
    const [list] = await Promise.all([
      getSubscriptions(),
      firstLoad.current ? sleep(500) : Promise.resolve(),
    ]);
    setSubs(list);
    setLoading(false);
    firstLoad.current = false;
  }, []);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  const { menuSub, setMenuSub, details, setDetails, changeStatus } = useSubscriptionActions(reload);

  // back to page 1 and no selection whenever the view changes
  useEffect(() => setPage(1), [query, plan, exam, tab, sort]);
  useEffect(() => setSelected(new Set()), [query, plan, exam, tab, sort, page]);

  const planNames = useMemo(() => [...new Set(subs.map((s) => s.plan))], [subs]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: subs.length, Active: 0, Cancelled: 0, Expired: 0 };
    subs.forEach((s) => { c[s.status] = (c[s.status] || 0) + 1; });
    return c;
  }, [subs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = subs.filter(
      (s) =>
        (tab === "All" || s.status === tab) &&
        (plan === "All" || s.plan === plan) &&
        (exam === "All" || s.exam === exam) &&
        (!q || s.student.toLowerCase().includes(q))
    );
    const by: Record<string, (a: Subscription, b: Subscription) => number> = {
      newest: (a, b) => b.startDate.localeCompare(a.startDate),
      oldest: (a, b) => a.startDate.localeCompare(b.startDate),
      high: (a, b) => b.amount - a.amount,
      low: (a, b) => a.amount - b.amount,
      name: (a, b) => a.student.localeCompare(b.student),
    };
    return [...list].sort(by[sort]);
  }, [subs, query, plan, exam, tab, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const filtersOn = !!query || plan !== "All" || exam !== "All" || tab !== "All" || sort !== "newest";
  const clearFilters = () => {
    setQuery(""); setPlan("All"); setExam("All"); setTab("All"); setSort("newest");
  };

  /* ---- selection (bulk actions) ---- */
  const selecting = selected.size > 0;
  const toggleSelect = (s: Subscription) =>
    setSelected((cur) => {
      const next = new Set(cur);
      next.has(s.id) ? next.delete(s.id) : next.add(s.id);
      return next;
    });

  const picked = subs.filter((s) => selected.has(s.id));
  const cancellable = picked.filter((s) => s.status === "Active");
  const reactivatable = picked.filter((s) => s.status !== "Active");

  const bulkChange = async (list: Subscription[], status: "Active" | "Cancelled", verb: string) => {
    const previous = list.map((s) => ({ id: s.id, status: s.status }));
    await updateSubscriptionStatuses(list.map((s) => ({ id: s.id, status })));
    await reload();
    setSelected(new Set());
    toast(`${list.length} subscription${list.length === 1 ? "" : "s"} ${verb}`, {
      actionLabel: "Undo",
      onAction: async () => {
        await updateSubscriptionStatuses(previous);
        await reload();
      },
    });
  };

  const goBack = () =>
    navigation.canGoBack() ? navigation.goBack() : navigation.navigate("Subscriptions");

  return (
    <View style={allStyles.screen}>
      <ScrollView
        contentContainerStyle={[allStyles.content, { paddingBottom: selecting ? 140 : 110 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={goBack} style={({ pressed }) => [allStyles.back, pressed && { opacity: 0.6 }]}>
          <Ionicons name="arrow-back" size={16} color={colors.purple} />
          <Text style={allStyles.backText}>Back to Subscription Management</Text>
        </Pressable>

        <View>
          <Text style={allStyles.title}>All Subscriptions</Text>
          <Text style={allStyles.subtitle}>Search, filter and manage every student subscription</Text>
          <Text style={allStyles.hint}>Tip: long-press a card to select several at once.</Text>
        </View>

        {/* status tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={allStyles.chipRow}>
          {TABS.map((t) => (
            <Chip key={t} label={`${t} ${counts[t] ?? 0}`} selected={tab === t} onPress={() => setTab(t)} />
          ))}
        </ScrollView>

        {/* filters */}
        <View style={allStyles.panel}>
          <View style={allStyles.search}>
            <Ionicons name="search" size={16} color={colors.purple} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search student name"
              placeholderTextColor="#999"
              autoCorrect={false}
              style={allStyles.searchInput}
            />
          </View>

          <FilterRow
            label="Plan"
            value={plan}
            onChange={setPlan}
            options={[{ key: "All", label: "All plans" }, ...planNames.map((p) => ({ key: p, label: p }))]}
          />
          <FilterRow
            label="Exam"
            value={exam}
            onChange={setExam}
            options={[{ key: "All", label: "All exams" }, ...ALL_EXAMS.map((x) => ({ key: x, label: x }))]}
          />
          <FilterRow label="Sort by" value={sort} onChange={setSort} options={SORTS} />

          <ActionButton
            style={{ marginTop: 14 }}
            kind="outline"
            icon="close-circle-outline"
            title="Clear"
            disabled={!filtersOn}
            onPress={clearFilters}
          />
        </View>

        <Text style={allStyles.resultNote}>
          Showing {rows.length} of {filtered.length} subscription{filtered.length === 1 ? "" : "s"}
        </Text>

        {loading ? (
          [0, 1, 2, 3].map((i) => (
            <View key={i} style={allStyles.rowSkel}>
              <Skeleton width={36} height={36} radius={18} />
              <View style={{ flex: 1, gap: 8 }}>
                <Skeleton width="50%" height={12} />
                <Skeleton width="30%" height={10} />
              </View>
            </View>
          ))
        ) : rows.length === 0 ? (
          <Text style={allStyles.empty}>No subscriptions match your filters.</Text>
        ) : (
          rows.map((s) => (
            <SubscriptionRow
              key={s.id}
              sub={s}
              selected={selected.has(s.id)}
              selecting={selecting}
              onPress={setDetails}
              onMenu={setMenuSub}
              onToggleSelect={toggleSelect}
            />
          ))
        )}

        {/* pagination */}
        {!loading && totalPages > 1 && (
          <View style={allStyles.pagination}>
            <ActionButton
              style={{ flex: 1 }}
              kind="outline"
              icon="chevron-back"
              title="Prev"
              disabled={current === 1}
              onPress={() => setPage(current - 1)}
            />
            <Text style={allStyles.pageText}>Page {current} of {totalPages}</Text>
            <ActionButton
              style={{ flex: 1 }}
              kind="outline"
              title="Next"
              disabled={current === totalPages}
              onPress={() => setPage(current + 1)}
            />
          </View>
        )}
      </ScrollView>

      {/* bulk actions bar */}
      {selecting && (
        <View style={allStyles.bulkBar}>
          <View style={allStyles.bulkTop}>
            <Text style={allStyles.bulkCount}>{selected.size} selected</Text>
            <View style={allStyles.bulkLinks}>
              <Pressable onPress={() => setSelected(new Set(rows.map((r) => r.id)))}>
                <Text style={allStyles.bulkLink}>Select page</Text>
              </Pressable>
              <Pressable onPress={() => setSelected(new Set())}>
                <Text style={allStyles.bulkLink}>Clear</Text>
              </Pressable>
            </View>
          </View>
          <View style={allStyles.bulkActions}>
            <ActionButton
              style={{ flex: 1 }}
              kind="danger"
              icon="ban"
              title={`Cancel (${cancellable.length})`}
              disabled={cancellable.length === 0}
              onPress={() => bulkChange(cancellable, "Cancelled", "cancelled")}
            />
            <ActionButton
              style={{ flex: 1 }}
              icon="refresh"
              title={`Reactivate (${reactivatable.length})`}
              disabled={reactivatable.length === 0}
              onPress={() => bulkChange(reactivatable, "Active", "reactivated")}
            />
          </View>
        </View>
      )}

      <RowActionSheet sub={menuSub} onClose={() => setMenuSub(null)} onView={setDetails} onStatus={changeStatus} />
      <SubscriptionDetailsModal sub={details} onClose={() => setDetails(null)} />
    </View>
  );
}

const allStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sectionBg },
  content: { padding: 16, gap: 14 },
  back: { flexDirection: "row", alignItems: "center", gap: 6 },
  backText: { color: colors.purple, fontWeight: "700", fontSize: 13 },
  title: { ...typography.title, color: colors.heading },
  subtitle: { color: colors.purple, fontSize: 13, marginTop: 2 },
  hint: { color: colors.heading, opacity: 0.55, fontSize: 11, marginTop: 6 },
  chipRow: { gap: 8, paddingRight: 8 },
  panel: {
    backgroundColor: colors.text, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 14,
  },
  search: {
    flexDirection: "row", alignItems: "center", gap: 8, height: 44, borderRadius: 10,
    borderWidth: 1.5, borderColor: colors.border, paddingHorizontal: 12,
  },
  searchInput: { flex: 1, color: colors.heading, fontSize: 14 },
  filterLabel: { ...typography.label, color: colors.purple, marginBottom: 6 },
  resultNote: { fontSize: 12, color: colors.purple },
  rowSkel: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.text,
    borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 14,
  },
  empty: { textAlign: "center", color: colors.heading, opacity: 0.6, paddingVertical: 30 },
  pagination: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  pageText: { fontSize: 12, fontWeight: "700", color: colors.purple },
  bulkBar: {
    position: "absolute", left: 12, right: 12, bottom: 16, backgroundColor: "#F3F1FF",
    borderRadius: 18, borderWidth: 1.5, borderColor: colors.purple, padding: 12, gap: 10,
    shadowColor: colors.purple, shadowOpacity: 0.3, shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 }, elevation: 10,
  },
  bulkTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bulkCount: { fontSize: 14, fontWeight: "800", color: colors.purple },
  bulkLinks: { flexDirection: "row", gap: 16 },
  bulkLink: { fontSize: 13, fontWeight: "800", color: colors.purple },
  bulkActions: { flexDirection: "row", gap: 8 },
});