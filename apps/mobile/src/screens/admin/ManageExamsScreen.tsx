import { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, StyleSheet, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import AdminListItem from "../../components/admin/AdminListItem";
import AdminStatCard from "../../components/admin/AdminStatCard";
import ExamEditForm from "../../components/admin/ExamEditForm";
import PageBanner from "../../components/admin/PageBanner";
import SectionTitle from "../../components/admin/SectionTitle";
import ActionButton from "../../components/common/ActionButton";
import Chip from "../../components/common/Chip";
import FadeInView from "../../components/common/FadeInView";
import Skeleton from "../../components/common/Skeleton";
import { useToast } from "../../context/ToastContext";
import usePolling from "../../hooks/usePolling";
import {
  API_URL, Exam, getExams, updateExam, createExam, deleteExam,
} from "../../services/examService";
import { confirmAction } from "../../utils/confirm";
import { examLabel, examPhase } from "../../utils/examTone";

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

export default function ManageExamsScreen() {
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

        {/* Exam list */}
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
                <AdminListItem
                  exam={exam}
                  selected={!draft && exam.id === selectedId}
                  onPress={() => handleSelect(exam.id)}
                />
              </FadeInView>
            ))
          )}
        </View>

        {/* Edit / add form */}
        <View onLayout={(e) => (formY.current = e.nativeEvent.layout.y)}>
          {selected ? (
            <ExamEditForm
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