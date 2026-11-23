import { ComponentProps, useEffect, useRef, useState } from "react";
import {
  Animated, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Tone, colors, tones } from "../../theme/colors";
import { typography } from "../../theme/typography";
import FormField from "../common/FormField";
import ActionButton from "../common/ActionButton";
import Pill from "../common/Pill";
import PrimaryButton from "../common/PrimaryButton";
import { Exam, ExamMode, Availability } from "../../services/examService";
import { formatShort, toISO } from "../../utils/formatDate";
import {
  FormExam, NEGATIVE_OPTIONS, examInitials, examLabel, examPhase, examTone, formatDuration,
  fmtDate, negativeLabel, withDefaults,
} from "../../utils/examTone";
import { confirmAction } from "../../utils/confirm";

type IconName = ComponentProps<typeof Ionicons>["name"];

const MODES: { key: ExamMode; label: string; icon: IconName }[] = [
  { key: "timed", label: "Timed Test", icon: "timer-outline" },
  { key: "sectional", label: "Sectional", icon: "layers-outline" },
];

const AVAILABILITY: { key: Availability; label: string; icon: IconName }[] = [
  { key: "always", label: "Always", icon: "infinite" },
  { key: "dateRange", label: "Date Range", icon: "calendar-outline" },
  { key: "weekly", label: "Weekly", icon: "repeat" },
];

const MODE_LABEL: Record<string, string> = { timed: "Timed Test", sectional: "Sectional" };

function availabilityNote(f: Exam) {
  if (f.availability === "always") return "Available to students all the time.";
  if (f.availability === "weekly") return "Repeats every week.";
  if (f.startDate && f.endDate) return `Open from ${fmtDate(f.startDate)} to ${fmtDate(f.endDate)}.`;
  return "Pick a start date and an end date.";
}

function Section({ icon, title, tone, children }: {
  icon: IconName; title: string; tone: Tone; children: React.ReactNode;
}) {
  return (
    <View style={{ marginTop: 20 }}>
      <View style={[styles.secHead, { borderBottomColor: tone.ring }]}>
        <View style={[styles.secIcon, { backgroundColor: tone.from }]}>
          <Ionicons name={icon} size={14} color={tone.fg} />
        </View>
        <Text style={styles.secTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function Chip({ label, icon, selected, tone, onPress }: {
  label: string; icon?: IconName; selected: boolean; tone: Tone; onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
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
      <Text style={[styles.chipText, { color: selected ? colors.text : tone.fg }]}>{label}</Text>
    </Pressable>
  );
}

function NumberField({ label, value, placeholder, tone, onChange }: {
  label: string; value: number; placeholder: string; tone: Tone; onChange: (n: number) => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[styles.label, { color: tone.text, marginTop: 12 }]}>{label}</Text>
      <TextInput
        value={value ? String(value) : ""}
        onChangeText={(t) => onChange(Number(t.replace(/[^0-9]/g, "")) || 0)}
        keyboardType="number-pad"
        placeholder={placeholder}
        placeholderTextColor="#999"
        style={styles.input}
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
      <Pressable disabled={disabled} onPress={() => setShow(true)} style={[styles.dateField, { borderColor: tone.fg }]}>
        <Ionicons name="calendar-outline" size={16} color={tone.fg} />
        <Text style={[styles.dateText, { color: tone.fg }]}>{value ? formatShort(value) : placeholder}</Text>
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

interface Props {
  exam: Exam;
  saving: boolean;
  onSave: (exam: Exam) => void;
  onCancel: () => void;
  onDelete?: (exam: Exam) => void;
  onDuplicate?: (exam: Exam) => void;
  onDirtyChange?: (dirty: boolean) => void;
}

export default function ExamEditForm({
  exam, saving, onSave, onCancel, onDelete, onDuplicate, onDirtyChange,
}: Props) {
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
        styles.card,
        {
          borderColor: t.ring,
          opacity: enter,
          transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        },
      ]}
    >
      <LinearGradient colors={[t.from, t.to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.head, { borderBottomColor: t.ring }]}>
        <Animated.View
          style={[
            styles.avatar,
            { backgroundColor: t.fg, transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }] },
          ]}
        >
          {isNew ? (
            <Ionicons name="add" size={22} color={colors.text} />
          ) : (
            <Text style={styles.avatarText}>{examInitials(exam)}</Text>
          )}
        </Animated.View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headTitle} numberOfLines={1}>
            {isNew ? "Add New Exam" : `Edit ${examLabel(exam)}`}
          </Text>
          <Text style={[styles.headSub, { color: t.text }]}>
            {dirty ? "Unsaved changes" : isNew ? "Fill in the details below" : "Update the exam settings"}
          </Text>
        </View>
        <View style={styles.switchRow}>
          <Switch
            value={form.active}
            onValueChange={(v) => set({ active: v })}
            trackColor={{ false: "#C7C9E0", true: t.fg }}
            thumbColor={colors.text}
          />
          <Text style={styles.switchLabel}>{form.active ? "Active" : "Inactive"}</Text>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        {!isNew && onDuplicate && (
          <ActionButton
            style={styles.duplicate}
            kind="outline"
            icon="copy-outline"
            title="Duplicate exam"
            onPress={() => onDuplicate(exam)}
          />
        )}

        {/* live preview of the exam card students will see */}
        <Text style={[styles.label, { color: t.text, marginTop: 14 }]}>HOW STUDENTS WILL SEE IT</Text>
        <View style={[styles.preview, { borderColor: t.ring }]}>
          <View style={[styles.previewBar, { backgroundColor: t.fg }]} />
          <View style={[styles.avatarSm, { backgroundColor: t.fg }]}>
            <Text style={styles.avatarText}>
              {examInitials({ code: isNew ? "" : exam.code, name: form.name })}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.previewName} numberOfLines={1}>{form.name.trim() || "Untitled exam"}</Text>
            <View style={styles.previewChips}>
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
          <View style={styles.chips}>
            {MODES.map((m) => (
              <Chip key={m.key} label={m.label} icon={m.icon} tone={t} selected={form.modes.includes(m.key)} onPress={() => toggleMode(m.key)} />
            ))}
          </View>
        </Section>

        <Section icon="options-outline" title="Exam rules" tone={t}>
          <View style={styles.twoCols}>
            <NumberField label="Duration (minutes)" value={form.duration} placeholder="e.g. 180" tone={t} onChange={(n) => set({ duration: n })} />
            <NumberField label="Total marks" value={form.totalMarks} placeholder="e.g. 300" tone={t} onChange={(n) => set({ totalMarks: n })} />
          </View>
          <Text style={[styles.label, { color: t.text, marginTop: 16 }]}>Negative marking (per wrong answer)</Text>
          <View style={styles.chips}>
            {NEGATIVE_OPTIONS.map((o) => (
              <Chip key={o.value} label={o.label} tone={t} selected={Number(form.negativeMarking) === o.value} onPress={() => set({ negativeMarking: o.value })} />
            ))}
          </View>
        </Section>

        <Section icon="calendar-outline" title="Scheduling availability" tone={t}>
          <View style={styles.chips}>
            {AVAILABILITY.map((a) => (
              <Chip key={a.key} label={a.label} icon={a.icon} tone={t} selected={form.availability === a.key} onPress={() => set({ availability: a.key })} />
            ))}
          </View>

          <View style={styles.dates}>
            <DateField placeholder="Start Date" value={form.startDate} disabled={datesDisabled} tone={t} onChange={(v) => set({ startDate: v })} />
            <DateField placeholder="End Date" value={form.endDate} disabled={datesDisabled} tone={t} onChange={(v) => set({ endDate: v })} />
          </View>

          <View style={[styles.note, { backgroundColor: t.from }]}>
            <Ionicons name="calendar" size={16} color={t.text} />
            <Text style={[styles.noteText, { color: t.text }]}>{availabilityNote(form)}</Text>
          </View>
        </Section>

        {!!error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.actions}>
          {!isNew && onDelete && (
            <PrimaryButton compact style={styles.actionBtn} title="Delete Exam" onPress={confirmDelete} />
          )}
          <PrimaryButton compact style={styles.actionBtn} title="Cancel" variant="outline" onPress={cancel} />
          <PrimaryButton compact style={styles.actionBtn} title="Save Changes" loading={saving} onPress={submit} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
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