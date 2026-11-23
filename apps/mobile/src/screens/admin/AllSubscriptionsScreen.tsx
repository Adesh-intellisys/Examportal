import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import RowActionSheet from "../../components/admin/RowActionSheet";
import SubscriptionDetailsModal from "../../components/admin/SubscriptionDetailsModal";
import SubscriptionRow from "../../components/admin/SubscriptionRow";
import ActionButton from "../../components/common/ActionButton";
import Chip from "../../components/common/Chip";
import Skeleton from "../../components/common/Skeleton";
import { useToast } from "../../context/ToastContext";
import useSubscriptionActions from "../../hooks/useSubscriptionActions";
import {
  ALL_EXAMS, Subscription, getSubscriptions, updateSubscriptionStatuses,
} from "../../services/subscriptionService";

const PAGE_SIZE = 8;
const TABS = ["All", "Active", "Cancelled", "Expired"];
const SORTS = [
  { key: "newest", label: "Newest" },
  { key: "oldest", label: "Oldest" },
  { key: "high", label: "Amount ↓" },
  { key: "low", label: "Amount ↑" },
  { key: "name", label: "Name A–Z" },
];

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function FilterRow({ label, options, value, onChange }: {
  label: string;
  options: { key: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={styles.filterLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {options.map((o) => (
          <Chip key={o.key} label={o.label} selected={value === o.key} onPress={() => onChange(o.key)} />
        ))}
      </ScrollView>
    </View>
  );
}

export default function AllSubscriptionsScreen() {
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
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: selecting ? 140 : 110 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={goBack} style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}>
          <Ionicons name="arrow-back" size={16} color={colors.purple} />
          <Text style={styles.backText}>Back to Subscription Management</Text>
        </Pressable>

        <View>
          <Text style={styles.title}>All Subscriptions</Text>
          <Text style={styles.subtitle}>Search, filter and manage every student subscription</Text>
          <Text style={styles.hint}>Tip: long-press a card to select several at once.</Text>
        </View>

        {/* status tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {TABS.map((t) => (
            <Chip key={t} label={`${t} ${counts[t] ?? 0}`} selected={tab === t} onPress={() => setTab(t)} />
          ))}
        </ScrollView>

        {/* filters */}
        <View style={styles.panel}>
          <View style={styles.search}>
            <Ionicons name="search" size={16} color={colors.purple} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search student name"
              placeholderTextColor="#999"
              autoCorrect={false}
              style={styles.searchInput}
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

        <Text style={styles.resultNote}>
          Showing {rows.length} of {filtered.length} subscription{filtered.length === 1 ? "" : "s"}
        </Text>

        {loading ? (
          [0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.rowSkel}>
              <Skeleton width={36} height={36} radius={18} />
              <View style={{ flex: 1, gap: 8 }}>
                <Skeleton width="50%" height={12} />
                <Skeleton width="30%" height={10} />
              </View>
            </View>
          ))
        ) : rows.length === 0 ? (
          <Text style={styles.empty}>No subscriptions match your filters.</Text>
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
          <View style={styles.pagination}>
            <ActionButton
              style={{ flex: 1 }}
              kind="outline"
              icon="chevron-back"
              title="Prev"
              disabled={current === 1}
              onPress={() => setPage(current - 1)}
            />
            <Text style={styles.pageText}>Page {current} of {totalPages}</Text>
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
        <View style={styles.bulkBar}>
          <View style={styles.bulkTop}>
            <Text style={styles.bulkCount}>{selected.size} selected</Text>
            <View style={styles.bulkLinks}>
              <Pressable onPress={() => setSelected(new Set(rows.map((r) => r.id)))}>
                <Text style={styles.bulkLink}>Select page</Text>
              </Pressable>
              <Pressable onPress={() => setSelected(new Set())}>
                <Text style={styles.bulkLink}>Clear</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.bulkActions}>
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

const styles = StyleSheet.create({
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