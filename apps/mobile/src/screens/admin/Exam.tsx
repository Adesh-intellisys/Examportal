/* =====================================================
   EXAM SCREEN (mobile): everything for the Exams screen
   1. helpers   2. list item   3. form   4. screen
   ===================================================== */
import { ComponentProps, useEffect, useRef, useState } from "react";
import {
  Animated, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Tone, ToneName, colors, tones } from "../../theme/colors";
import { typography } from "../../theme/typography";
import AdminStatCard from "../../components/admin/AdminStatCard";
import PageBanner from "../../components/admin/PageBanner";
import SectionTitle from "../../components/admin/SectionTitle";
import {
  ActionButton, Chip, FadeInView, FormField, PrimaryButton, Pill, Skeleton,
} from "../../components/common/common";
import { useToast } from "../../context/ToastContext";
import usePolling from "../../hooks/usePolling";
import {
  API_URL, Availability, Exam, ExamMode, createExam, deleteExam, getExams, updateExam,
} from "../../services/examService";
import { confirmAction } from "../../utils/confirm";

type IconName = ComponentProps<typeof Ionicons>["name"];

/* ---------------------------------------------------
   1. HELPERS
   --------------------------------------------------- */
const BY_CODE: Record<string, ToneName> = { JEE: "purple", NEET: "mint", CET: "peach", FMGE: "sky" };
const CYCLE: ToneName[] = ["purple", "mint", "peach", "sky", "rose"];

interface Named {
  code: string;
  name: string;
}

// a fixed colour per exam: known exams have their own, others get one from the list
function examTone(exam: Named): ToneName {
  const key = (exam.code || exam.name || "").trim().toUpperCase();
  if (BY_CODE[key]) return BY_CODE[key];
  const n = [...key].reduce((a, c) => a + c.charCodeAt(0), 0);
  return CYCLE[n % CYCLE.length];
}

const examLabel = (e: Named) => (e.code && e.code !== "NEW" ? e.code : e.name);
const examInitials = (e: Named) => (examLabel(e) || "?").trim().slice(0, 2).toUpperCase();

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}
const fmtShort = (iso: string) => fmtDate(iso).toLowerCase(); // "10 oct 2026"

function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// exam rules are 0 = "not set" for exams saved before these fields existed
type FormExam = Exam & { duration: number; totalMarks: number; negativeMarking: number };
const withDefaults = (e: Exam): FormExam => ({ duration: 0, totalMarks: 0, negativeMarking: 0, ...e });

const NEGATIVE_OPTIONS = [
  { value: 0, label: "None" },
  { value: 0.25, label: "¼ mark" },
  { value: 0.33, label: "⅓ mark" },
  { value: 0.5, label: "½ mark" },
];
const negativeLabel = (v: number) =>
  NEGATIVE_OPTIONS.find((o) => o.value === Number(v))?.label ?? `${v} mark`;

// 180 -> "3h", 90 -> "1h 30m", 45 -> "45 min"
function formatDuration(min: number): string {
  const m = Number(min);
  if (!m) return "";
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!h) return `${r} min`;
  return r ? `${h}h ${r}m` : `${h}h`;
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type PhaseTone = "purple" | "green" | "orange" | "blue" | "red";

// where the exam is right now, based on its schedule
function examPhase(exam: Exam): { label: string; tone: PhaseTone; live: boolean } {
  if (exam.availability === "always") return { label: "Always on", tone: "green", live: true };
  if (exam.availability === "weekly") return { label: "Weekly", tone: "purple", live: false };
  if (!exam.startDate || !exam.endDate) return { label: "Not scheduled", tone: "purple", live: false };
  const today = todayISO();
  if (today < exam.startDate) return { label: "Upcoming", tone: "blue", live: false };
  if (today > exam.endDate) return { label: "Ended", tone: "orange", live: false };
  return { label: "Live", tone: "green", live: true };
}

const MODE_LABEL: Record<string, string> = { timed: "Timed Test", sectional: "Sectional" };

const MODES: { key: ExamMode; label: string; icon: IconName }[] = [
  { key: "timed", label: "Timed Test", icon: "timer-outline" },
  { key: "sectional", label: "Sectional", icon: "layers-outline" },
];

const AVAILABILITY: { key: Availability; label: string; icon: IconName }[] = [
  { key: "always", label: "Always", icon: "infinite" },
  { key: "dateRange", label: "Date Range", icon: "calendar-outline" },
  { key: "weekly", label: "Weekly", icon: "repeat" },
];

function subtitle(e: Exam) {
  if (e.availability === "always") return "Always Available";
  if (e.availability === "weekly") return "Weekly";
  if (e.startDate && e.endDate) return `${fmtShort(e.startDate)} - ${fmtShort(e.endDate)}`;
  return "Not scheduled";
}

function availabilityNote(f: Exam) {
  if (f.availability === "always") return "Available to students all the time.";
  if (f.availability === "weekly") return "Repeats every week.";
  if (f.startDate && f.endDate) return `Open from ${fmtDate(f.startDate)} to ${fmtDate(f.endDate)}.`;
  return "Pick a start date and an end date.";
}

/* ---------------------------------------------------
   2. LIST ITEM
   --------------------------------------------------- */
function ExamListItem({ exam, selected, onPress }: { exam: Exam; selected: boolean; onPress: () => void }) {
  const t = tones[examTone(exam)];
  const phase = examPhase(exam);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { transform: [{ scale: 0.97 }] }}>
      <LinearGradient
        colors={selected ? [t.from, t.to] : ["#FFFFFF", "#FFFFFF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[itemStyles.row, { borderColor: selected ? t.ring : "transparent" }]}
      >
        {selected && <View style={[itemStyles.bar, { backgroundColor: t.fg }]} />}
        <View style={[itemStyles.avatar, { backgroundColor: t.fg }]}>
          <Text style={itemStyles.avatarText}>{examInitials(exam)}</Text>
        </View>

        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={itemStyles.name} numberOfLines={1}>{examLabel(exam)}</Text>
          <Text style={[itemStyles.sub, { color: t.text }]} numberOfLines={1}>{subtitle(exam)}</Text>
          <View style={itemStyles.modes}>
            <Pill label={phase.label} tone={phase.tone} />
            {exam.modes.map((m) => (
              <View key={m} style={[itemStyles.mode, { borderColor: t.ring }]}>
                <Text style={[itemStyles.modeText, { color: t.text }]}>{MODE_LABEL[m] || m}</Text>
              </View>
            ))}
          </View>
        </View>

        <Pill label={exam.active ? "Active" : "Inactive"} />
      </LinearGradient>
    </Pressable>
  );
}

const itemStyles = StyleSheet.create({
  row: {
    flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12,
    paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5, overflow: "hidden",
  },
  bar: { position: "absolute", left: 0, top: 10, bottom: 10, width: 4, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  avatar: {
    width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center",
    shadowColor: "#102344", shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  avatarText: { color: colors.text, fontWeight: "800", fontSize: 14, letterSpacing: 0.5 },
  name: { fontSize: 15, fontWeight: "800", color: colors.heading },
  sub: { fontSize: 11, marginTop: 2 },
  modes: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4, marginTop: 6 },
  mode: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, borderWidth: 1, backgroundColor: "rgba(255,255,255,0.85)" },
  modeText: { fontSize: 10, fontWeight: "700" },
});

/* ---------------------------------------------------
   3. FORM
   --------------------------------------------------- */
function Section({ icon, title, tone, children }: {
  icon: IconName; title: string; tone: Tone; children: React.ReactNode;
}) {
  return (
    <View style={{ marginTop: 20 }}>
      <View style={[formStyles.secHead, { borderBottomColor: tone.ring }]}>
        <View style={[formStyles.secIcon, { backgroundColor: tone.from }]}>
          <Ionicons name={icon} size={14} color={tone.fg} />
        </View>
        <Text style={formStyles.secTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function ToneChip({ label, icon, selected, tone, onPress }: {
  label: string; icon?: IconName; selected: boolean; tone: Tone; onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        formStyles.chip,
        { borderColor: tone.fg, backgroundColor: selected ? tone.fg : colors.text },
        pressed && { transform: [{ scale: 0.95 }] },
      ]}
    >
      {(selected || icon) && (
        <Ionicons
          name={selected ? "checkmark" : (icon as IconName)}
          size={14}
          color={selected ? colors.text : tone.fg}
          style={{ marginRight: 5 }}
        />
      )}
      <Text style={[formStyles.chipText, { color: selected ? colors.text : tone.fg }]}>{label}</Text>
    </Pressable>
  );
}

function NumberField({ label, value, placeholder, tone, onChange }: {
  label: string; value: number; placeholder: string; tone: Tone; onChange: (n: number) => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[formStyles.label, { color: tone.text, marginTop: 12 }]}>{label}</Text>
      <TextInput
        value={value ? String(value) : ""}
        onChangeText={(t) => onChange(Number(t.replace(/[^0-9]/g, "")) || 0)}
        keyboardType="number-pad"
        placeholder={placeholder}
        placeholderTextColor="#999"
        style={formStyles.input}
      />
    </View>
  );
}

function DateField({ placeholder, value, disabled, tone, onChange }: {
  placeholder: string; value: string; disabled: boolean; tone: Tone; onChange: (iso: string) => void;
}) {
  const [show, setShow] = useState(false);
  return (
    <View style={{ flex: 1, opacity: disabled ? 0.4 : 1 }}>
      <Pressable disabled={disabled} onPress={() => setShow(true)} style={[formStyles.dateField, { borderColor: tone.fg }]}>
        <Ionicons name="calendar-outline" size={16} color={tone.fg} />
        <Text style={[formStyles.dateText, { color: tone.fg }]}>{value ? fmtShort(value) : placeholder}</Text>
      </Pressable>
      {show && (
        <DateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          onChange={(_, d) => {
            setShow(Platform.OS === "ios");
            if (d) onChange(toISO(d));
          }}
        />
      )}
    </View>
  );
}


interface FormProps {
  exam: Exam;
  saving: boolean;
  onSave: (exam: Exam) => void;
  onCancel: () => void;
  onDelete?: (exam: Exam) => void;
  onDuplicate?: (exam: Exam) => void;
  onDirtyChange?: (dirty: boolean) => void;
}

function ExamForm({ exam, saving, onSave, onCancel, onDelete, onDuplicate, onDirtyChange }: FormProps) {
  const [form, setForm] = useState<FormExam>(withDefaults(exam));
  const [error, setError] = useState("");
  const enter = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  // reset when another exam is selected or a new draft is opened
  useEffect(() => {
    setForm(withDefaults(exam));
    setError("");
    enter.setValue(0);
    Animated.timing(enter, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [exam]);

  // true while the form differs from the saved exam
  const dirty = JSON.stringify(form) !== JSON.stringify(withDefaults(exam));
  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty]);
  useEffect(() => () => onDirtyChange?.(false), []);

  // avatar floats up and down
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

  const isNew = form.id === 0;
  const t = tones[isNew ? "purple" : examTone(exam)];
  const phase = examPhase(form);
  const set = (patch: Partial<FormExam>) => setForm((f) => ({ ...f, ...patch }));
  const toggleMode = (k: ExamMode) =>
    set({ modes: form.modes.includes(k) ? form.modes.filter((m) => m !== k) : [...form.modes, k] });
  const datesDisabled = form.availability === "always";

  const submit = () => {
    if (!form.name.trim()) return setError("Please enter the exam name.");
    if (form.modes.length === 0) return setError("Select at least one exam mode.");
    if (form.availability === "dateRange" && (!form.startDate || !form.endDate))
      return setError("Please select a start date and an end date.");
    if (form.duration > 1440) return setError("Duration can be at most 1440 minutes (24 hours).");
    setError("");
    onSave(form);
  };

  const cancel = () => {
    setForm(withDefaults(exam));
    setError("");
    onCancel();
  };

  const confirmDelete = () => {
    if (!onDelete) return;
    confirmAction(
      "Delete exam",
      `Are you sure you want to delete "${examLabel(exam)}"? This cannot be undone.`,
      "Yes, delete",
      () => onDelete(exam),
      true
    );
  };

  return (
    <Animated.View
      style={[
        formStyles.card,
        {
          borderColor: t.ring,
          opacity: enter,
          transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        },
      ]}
    >
      <LinearGradient colors={[t.from, t.to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[formStyles.head, { borderBottomColor: t.ring }]}>
        <Animated.View
          style={[
            formStyles.avatar,
            { backgroundColor: t.fg, transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }] },
          ]}
        >
          {isNew ? (
            <Ionicons name="add" size={22} color={colors.text} />
          ) : (
            <Text style={formStyles.avatarText}>{examInitials(exam)}</Text>
          )}
        </Animated.View>
        <View style={{ flex: 1 }}>
          <Text style={formStyles.headTitle} numberOfLines={1}>
            {isNew ? "Add New Exam" : `Edit ${examLabel(exam)}`}
          </Text>
          <Text style={[formStyles.headSub, { color: t.text }]}>
            {dirty ? "Unsaved changes" : isNew ? "Fill in the details below" : "Update the exam settings"}
          </Text>
        </View>
        <View style={formStyles.switchRow}>
          <Switch
            value={form.active}
            onValueChange={(v) => set({ active: v })}
            trackColor={{ false: "#C7C9E0", true: t.fg }}
            thumbColor={colors.text}
          />
          <Text style={formStyles.switchLabel}>{form.active ? "Active" : "Inactive"}</Text>
        </View>
      </LinearGradient>

      <View style={formStyles.body}>
        {!isNew && onDuplicate && (
          <ActionButton
            style={formStyles.duplicate}
            kind="outline"
            icon="copy-outline"
            title="Duplicate exam"
            onPress={() => onDuplicate(exam)}
          />
        )}

        {/* live preview of the exam card students will see */}
        <Text style={[formStyles.label, { color: t.text, marginTop: 14 }]}>HOW STUDENTS WILL SEE IT</Text>
        <View style={[formStyles.preview, { borderColor: t.ring }]}>
          <View style={[formStyles.previewBar, { backgroundColor: t.fg }]} />
          <View style={[formStyles.avatarSm, { backgroundColor: t.fg }]}>
            <Text style={formStyles.avatarText}>
              {examInitials({ code: isNew ? "" : exam.code, name: form.name })}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={formStyles.previewName} numberOfLines={1}>{form.name.trim() || "Untitled exam"}</Text>
            <View style={formStyles.previewChips}>
              <Pill label={phase.label} tone={phase.tone} />
              {form.duration > 0 && <Pill label={formatDuration(form.duration)} tone="purple" />}
              {form.totalMarks > 0 && <Pill label={`${form.totalMarks} marks`} tone="blue" />}
              {Number(form.negativeMarking) > 0 && (
                <Pill label={`− ${negativeLabel(form.negativeMarking)}`} tone="orange" />
              )}
              {form.modes.map((m) => <Pill key={m} label={MODE_LABEL[m]} tone="green" />)}
            </View>
          </View>
        </View>

        <Section icon="document-text-outline" title="Basics" tone={t}>
          <FormField label="Exam Name" value={form.name} onChangeText={(v) => set({ name: v })} />
        </Section>

        <Section icon="grid-outline" title="Exam mode" tone={t}>
          <View style={formStyles.chips}>
            {MODES.map((m) => (
              <ToneChip key={m.key} label={m.label} icon={m.icon} tone={t} selected={form.modes.includes(m.key)} onPress={() => toggleMode(m.key)} />
            ))}
          </View>
        </Section>

        <Section icon="options-outline" title="Exam rules" tone={t}>
          <View style={formStyles.twoCols}>
            <NumberField label="Duration (minutes)" value={form.duration} placeholder="e.g. 180" tone={t} onChange={(n) => set({ duration: n })} />
            <NumberField label="Total marks" value={form.totalMarks} placeholder="e.g. 300" tone={t} onChange={(n) => set({ totalMarks: n })} />
          </View>
          <Text style={[formStyles.label, { color: t.text, marginTop: 16 }]}>Negative marking (per wrong answer)</Text>
          <View style={formStyles.chips}>
            {NEGATIVE_OPTIONS.map((o) => (
              <ToneChip key={o.value} label={o.label} tone={t} selected={Number(form.negativeMarking) === o.value} onPress={() => set({ negativeMarking: o.value })} />
            ))}
          </View>
        </Section>

        <Section icon="calendar-outline" title="Scheduling availability" tone={t}>
          <View style={formStyles.chips}>
            {AVAILABILITY.map((a) => (
              <ToneChip key={a.key} label={a.label} icon={a.icon} tone={t} selected={form.availability === a.key} onPress={() => set({ availability: a.key })} />
            ))}
          </View>

          <View style={formStyles.dates}>
            <DateField placeholder="Start Date" value={form.startDate} disabled={datesDisabled} tone={t} onChange={(v) => set({ startDate: v })} />
            <DateField placeholder="End Date" value={form.endDate} disabled={datesDisabled} tone={t} onChange={(v) => set({ endDate: v })} />
          </View>

          <View style={[formStyles.note, { backgroundColor: t.from }]}>
            <Ionicons name="calendar" size={16} color={t.text} />
            <Text style={[formStyles.noteText, { color: t.text }]}>{availabilityNote(form)}</Text>
          </View>
        </Section>

        {!!error && <Text style={formStyles.error}>{error}</Text>}

        <View style={formStyles.actions}>
          {!isNew && onDelete && (
            <PrimaryButton compact style={formStyles.actionBtn} title="Delete Exam" onPress={confirmDelete} />
          )}
          <PrimaryButton compact style={formStyles.actionBtn} title="Cancel" variant="outline" onPress={cancel} />
          <PrimaryButton compact style={formStyles.actionBtn} title="Save Changes" loading={saving} onPress={submit} />
        </View>
      </View>
    </Animated.View>
  );
}

const formStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.text, borderRadius: 22, borderWidth: 1, overflow: "hidden",
    shadowColor: colors.bgSecondary, shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  head: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderBottomWidth: 1 },
  avatar: {
    width: 46, height: 46, borderRadius: 15, alignItems: "center", justifyContent: "center",
    shadowColor: "#102344", shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  avatarSm: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.text, fontWeight: "800", fontSize: 14 },
  headTitle: { ...typography.heading, fontSize: 17, color: colors.heading },
  headSub: { fontSize: 11, marginTop: 2, fontWeight: "600" },
  switchRow: { alignItems: "center" },
  switchLabel: { fontSize: 11, fontWeight: "700", color: colors.heading },
  body: { padding: 18, paddingTop: 12 },
  duplicate: { alignSelf: "flex-end", height: 34 },
  label: { ...typography.label, marginBottom: 8 },
  preview: {
    flexDirection: "row", alignItems: "center", gap: 12, overflow: "hidden", borderWidth: 1.5,
    borderStyle: "dashed", borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14, paddingLeft: 18,
    backgroundColor: colors.text,
  },
  previewBar: { position: "absolute", left: 0, top: 0, bottom: 0, width: 5 },
  previewName: { fontSize: 15, fontWeight: "800", color: colors.heading },
  previewChips: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 8 },
  secHead: { flexDirection: "row", alignItems: "center", gap: 8, paddingBottom: 8, marginBottom: 6, borderBottomWidth: 1, borderStyle: "dashed" },
  secIcon: { width: 24, height: 24, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  secTitle: { fontSize: 13, fontWeight: "800", color: colors.heading },
  input: {
    height: 44, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border,
    paddingHorizontal: 14, color: colors.heading, backgroundColor: colors.text,
  },
  twoCols: { flexDirection: "row", gap: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    flexDirection: "row", alignItems: "center", height: 36, paddingHorizontal: 14,
    borderRadius: 18, borderWidth: 1.5,
  },
  chipText: { fontSize: 13, fontWeight: "700" },
  dates: { flexDirection: "row", gap: 12, marginTop: 16 },
  dateField: {
    flexDirection: "row", alignItems: "center", gap: 8, height: 42, paddingHorizontal: 12,
    borderWidth: 1.5, borderRadius: 10,
  },
  dateText: { fontWeight: "600", fontSize: 13 },
  note: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14, padding: 10, paddingHorizontal: 14, borderRadius: 12 },
  noteText: { flex: 1, fontSize: 13, fontWeight: "600" },
  error: { color: colors.danger, fontSize: 13, fontWeight: "600", marginTop: 14 },
  actions: { flexDirection: "row", gap: 8, marginTop: 24 },
  actionBtn: { flex: 1 },
});

/* ---------------------------------------------------
   4. SCREEN
   --------------------------------------------------- */
const FILTERS = ["All", "Active", "Inactive"];
const SORTS = [
  { key: "default", label: "Default" },
  { key: "name", label: "Name A–Z" },
  { key: "active", label: "Active first" },
];

// id 0 marks a new exam that has not been saved yet
const blankExam = (): Exam => ({
  id: 0,
  code: "",
  name: "",
  active: true,
  modes: [],
  availability: "always",
  startDate: "",
  endDate: "",
  duration: 0,
  totalMarks: 0,
  negativeMarking: 0,
});

// Keep the same object for unchanged exams so an open form is not reset by a refresh
const mergeList = (prev: Exam[], next: Exam[]): Exam[] => {
  if (JSON.stringify(prev) === JSON.stringify(next)) return prev;
  return next.map((n) => {
    const old = prev.find((p) => p.id === n.id);
    return old && JSON.stringify(old) === JSON.stringify(n) ? old : n;
  });
};

export default function ExamScreen() {
  const toast = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("default");

  const busy = useRef(false); // true while saving/deleting: pauses auto-refresh
  const dirtyRef = useRef(false); // true while the form has unsaved changes
  const scrollRef = useRef<any>(null);
  const formY = useRef(0);
  const listY = useRef(0);

  // first load (also used by the Retry button)
  const loadFirst = () => {
    setLoading(true);
    setLoadError(false);
    getExams()
      .then((list) => {
        setExams(list);
        if (list.length) setSelectedId(list[0].id);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFirst();
  }, []);

  // auto-refresh: picks up exams added/edited/deleted from the web app,
  // and recovers by itself once the API becomes reachable
  usePolling(async () => {
    if (busy.current) return;
    try {
      const list = await getExams();
      if (busy.current) return;
      setLoadError(false);
      setExams((prev) => mergeList(prev, list));
    } catch {
      /* API offline: keep showing the current list */
    }
  }, 4000);

  // if the selected exam was deleted on another device, select the first one
  useEffect(() => {
    if (draft || exams.length === 0) return;
    if (!exams.some((e) => e.id === selectedId)) setSelectedId(exams[0].id);
  }, [exams, selectedId, draft]);

  const selected = draft ?? exams.find((e) => e.id === selectedId);

  const shown = (() => {
    const q = query.trim().toLowerCase();
    const list = exams.filter(
      (e) =>
        (filter === "All" || (filter === "Active") === e.active) &&
        (!q || `${e.code} ${e.name}`.toLowerCase().includes(q))
    );
    if (sort === "name") return [...list].sort((a, b) => examLabel(a).localeCompare(examLabel(b)));
    if (sort === "active") return [...list].sort((a, b) => Number(b.active) - Number(a.active));
    return list;
  })();

  const counts: Record<string, number> = {
    All: exams.length,
    Active: exams.filter((e) => e.active).length,
    Inactive: exams.filter((e) => !e.active).length,
  };
  const liveNow = exams.filter((e) => e.active && examPhase(e).live).length;

  const scrollTo = (y: number) =>
    setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(y - 8, 0), animated: true }), 80);

  // asks before leaving a form that has unsaved changes
  const guard = (action: () => void) => {
    if (!dirtyRef.current) return action();
    confirmAction(
      "Unsaved changes",
      "You have unsaved changes. Leave without saving?",
      "Leave",
      () => {
        dirtyRef.current = false;
        action();
      }
    );
  };

  const handleSelect = (id: number) => {
    if (id === selectedId && !draft) return scrollTo(formY.current);
    guard(() => {
      setDraft(null);
      setSelectedId(id);
      scrollTo(formY.current);
    });
  };

  // + Add Exam: open an empty form, nothing is added to the list yet
  const handleAdd = () =>
    guard(() => {
      setDraft(blankExam());
      setSelectedId(null);
      scrollTo(formY.current);
    });

  // copy an exam's settings into a new draft
  const handleDuplicate = (exam: Exam) =>
    guard(() => {
      setDraft({ ...exam, id: 0, code: "", name: `${exam.name} (Copy)` });
      setSelectedId(null);
      scrollTo(formY.current);
      toast("Duplicated. Edit the details and save.", { type: "info" });
    });

  const handleSave = async (data: Exam) => {
    busy.current = true;
    setSaving(true);
    try {
      if (data.id === 0) {
        const { id, ...payload } = data;
        const name = payload.name.trim();
        const created = await createExam({ ...payload, name, code: payload.code.trim() || name });
        setExams((list) => [...list, created]);
        setDraft(null);
        setSelectedId(created.id);
        scrollTo(listY.current);
        toast(`"${name}" added`);
      } else {
        const next = { ...data, code: data.code === "NEW" ? data.name.trim() : data.code };
        const saved = await updateExam(next);
        setExams((list) => list.map((e) => (e.id === saved.id ? saved : e)));
        toast(`"${examLabel(saved)}" saved`);
      }
    } catch {
      toast("Could not save. Is the API running?", { type: "error" });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (draft) {
      setDraft(null);
      if (exams.length) setSelectedId(exams[0].id);
    }
  };

  const handleDelete = async (exam: Exam) => {
    busy.current = true;
    setSaving(true);
    const label = examLabel(exam);
    try {
      await deleteExam(exam.id);
      const rest = exams.filter((e) => e.id !== exam.id);
      setExams(rest);
      setDraft(null);
      setSelectedId(rest.length ? rest[0].id : null);
      scrollTo(listY.current);
      toast(`"${label}" deleted`, {
        actionLabel: "Undo",
        onAction: async () => {
          try {
            const { id, ...fields } = exam;
            const restored = await createExam(fields); // comes back at the end of the list
            setExams((list) => [...list, restored]);
            setSelectedId(restored.id);
            toast(`"${label}" restored`, { type: "info" });
          } catch {
            toast("Could not restore the exam.", { type: "error" });
          }
        },
      });
    } catch {
      toast("Could not delete. Is the API running?", { type: "error" });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FadeInView>
          <PageBanner title="Exams Management" subtitle="Add, edit, and configure exams" />
        </FadeInView>

        {/* stats */}
        <View style={styles.stats}>
          <AdminStatCard icon="library" tone="purple" label="Total Exams" value={exams.length} />
          <AdminStatCard icon="checkmark-circle" tone="mint" label="Active" value={counts.Active} delay={80} />
          <AdminStatCard icon="pause-circle" tone="peach" label="Inactive" value={counts.Inactive} delay={160} />
          <AdminStatCard icon="radio" tone="sky" label="Live now" value={liveNow} delay={240} />
        </View>

        <FadeInView delay={150}>
          <View style={styles.sectionHead}>
            <SectionTitle>Your Exams</SectionTitle>
            <ActionButton title="+ Add Exam" onPress={handleAdd} />
          </View>
        </FadeInView>

        {/* exam list */}
        <View style={styles.listCard} onLayout={(e) => (listY.current = e.nativeEvent.layout.y)}>
          <View style={styles.search}>
            <Ionicons name="search" size={16} color={colors.purple} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search exams"
              placeholderTextColor="#999"
              autoCorrect={false}
              style={styles.searchInput}
            />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {FILTERS.map((f) => (
              <Chip key={f} label={`${f} ${counts[f]}`} selected={filter === f} onPress={() => setFilter(f)} />
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {SORTS.map((s) => (
              <Chip key={s.key} label={s.label} selected={sort === s.key} onPress={() => setSort(s.key)} />
            ))}
          </ScrollView>

          {loading ? (
            [0, 1, 2].map((i) => (
              <View key={i} style={styles.skelRow}>
                <Skeleton width={42} height={42} radius={14} />
                <View style={{ flex: 1, gap: 8 }}>
                  <Skeleton width="45%" height={13} />
                  <Skeleton width="65%" height={10} />
                </View>
              </View>
            ))
          ) : loadError ? (
            <View style={styles.errorBox}>
              <Ionicons name="cloud-offline-outline" size={26} color={colors.danger} />
              <Text style={styles.errorTitle}>Can't reach the server</Text>
              <Text style={styles.errorText}>
                Check that the API is running and that your phone is on the same Wi-Fi as your PC.
              </Text>
              <Text style={styles.errorUrl}>Trying: {API_URL}</Text>
              <ActionButton icon="refresh" title="Retry" onPress={loadFirst} />
            </View>
          ) : shown.length === 0 ? (
            <Text style={styles.empty}>
              {exams.length === 0 ? 'No exams yet. Tap "+ Add Exam".' : "No exams match your search."}
            </Text>
          ) : (
            shown.map((exam, i) => (
              <FadeInView key={exam.id} delay={Math.min(i, 8) * 70}>
                <ExamListItem
                  exam={exam}
                  selected={!draft && exam.id === selectedId}
                  onPress={() => handleSelect(exam.id)}
                />
              </FadeInView>
            ))
          )}
        </View>

        {/* edit / add form */}
        <View onLayout={(e) => (formY.current = e.nativeEvent.layout.y)}>
          {selected ? (
            <ExamForm
              exam={selected}
              saving={saving}
              onSave={handleSave}
              onCancel={handleCancel}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onDirtyChange={(d) => {
                dirtyRef.current = d;
              }}
            />
          ) : (
            !loading && !loadError && <Text style={styles.empty}>Select an exam to edit</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sectionBg },
  content: { padding: 16, gap: 14, paddingBottom: 110 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  listCard: {
    backgroundColor: colors.text, borderRadius: 22, padding: 12,
    borderWidth: 1, borderColor: colors.border, gap: 8,
  },
  search: {
    flexDirection: "row", alignItems: "center", gap: 8, height: 44, borderRadius: 10,
    borderWidth: 1.5, borderColor: colors.border, paddingHorizontal: 12,
  },
  searchInput: { flex: 1, color: colors.heading, fontSize: 14 },
  chipRow: { gap: 8, paddingVertical: 2, paddingRight: 8 },
  skelRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  empty: { textAlign: "center", color: colors.heading, opacity: 0.6, paddingVertical: 24 },
  errorBox: {
    alignItems: "center", gap: 8, padding: 16, borderRadius: 14,
    backgroundColor: "rgba(255,92,92,0.08)", borderWidth: 1, borderColor: colors.danger,
  },
  errorTitle: { fontSize: 15, fontWeight: "800", color: colors.heading },
  errorText: { fontSize: 12, color: colors.heading, textAlign: "center" },
  errorUrl: { fontSize: 12, fontWeight: "700", color: colors.purple, textAlign: "center" },
});