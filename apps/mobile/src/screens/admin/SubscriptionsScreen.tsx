import { useCallback, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import AdminStatCard from "../../components/admin/AdminStatCard";
import PageBanner from "../../components/admin/PageBanner";
import PlanCard from "../../components/admin/PlanCard";
import PlanDeleteDialog from "../../components/admin/PlanDeleteDialog";
import PlanFormModal from "../../components/admin/PlanFormModal";
import RowActionSheet from "../../components/admin/RowActionSheet";
import SectionTitle from "../../components/admin/SectionTitle";
import SubscriptionDetailsModal from "../../components/admin/SubscriptionDetailsModal";
import SubscriptionRow from "../../components/admin/SubscriptionRow";
import ActionButton from "../../components/common/ActionButton";
import FadeInView from "../../components/common/FadeInView";
import Skeleton from "../../components/common/Skeleton";
import { useToast } from "../../context/ToastContext";
import useSubscriptionActions from "../../hooks/useSubscriptionActions";
import {
  ALL_EXAMS, Plan, Subscription, deletePlan, getFreeExamPolicy, getPlans, getSubscriptions,
  restorePlan, saveFreeExamPolicy, savePlan, setPlanActive,
} from "../../services/subscriptionService";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const blankPlan = (): Plan => ({
  id: null, name: "", icon: "star", price: 0, period: "month",
  tagline: "", features: [], exams: [...ALL_EXAMS], active: true,
  badge: "", mockTests: 0, maxExams: 0,
});

export default function SubscriptionsScreen() {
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
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FadeInView>
          <PageBanner title="Subscription Management" subtitle="Manage Plans, Pricing and student access" />
        </FadeInView>

        {/* stats */}
        {loading ? (
          <View style={styles.stats}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={styles.statSkel}>
                <Skeleton width={38} height={38} radius={12} />
                <View style={{ flex: 1, gap: 8 }}>
                  <Skeleton width="60%" height={10} />
                  <Skeleton width="40%" height={16} />
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.stats}>
            <AdminStatCard icon="layers" tone="purple" label="Total Plans" value={plans.length} />
            <AdminStatCard icon="people" tone="mint" label="Total Subscribers" value="1,249" delay={80} />
            <AdminStatCard icon="wallet" tone="peach" label="Monthly Revenue" value="₹4,85,000" delay={160} />
            <AdminStatCard icon="shield-checkmark" tone="sky" label="Active Plans" value={activePlans} delay={240} />
          </View>
        )}

        {/* plans */}
        <FadeInView delay={150}>
          <View style={styles.sectionHead}>
            <SectionTitle>Subscription Plans</SectionTitle>
            <ActionButton title="+ Add New plan" onPress={() => setEditing(blankPlan())} />
          </View>
        </FadeInView>

        {loading ? (
          [0, 1].map((i) => (
            <View key={i} style={styles.planSkel}>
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
          <Text style={styles.empty}>No plans yet. Tap "+ Add New plan" to create one.</Text>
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
          <View style={[styles.sectionHead, { marginTop: 8 }]}>
            <SectionTitle>Recent Subscriptions</SectionTitle>
            <Pressable
              onPress={() => navigation.navigate("AllSubscriptions")}
              style={({ pressed }) => [styles.viewAll, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="arrow-forward" size={15} color={colors.purple} />
            </Pressable>
          </View>
        </FadeInView>

        {loading
          ? [0, 1, 2].map((i) => (
              <View key={i} style={styles.rowSkel}>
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
            style={styles.policyCard}
          >
            <View style={styles.policyHead}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.purple} />
              <Text style={styles.sectionTitle}>Free Exam Policy</Text>
            </View>
            <Text style={styles.label}>Free exams allowed per student</Text>
            <TextInput
              value={policy}
              onChangeText={(t) => setPolicy(t.replace(/[^0-9]/g, ""))}
              keyboardType="number-pad"
              style={styles.policyInput}
            />
            <Text style={styles.policyNote}>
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

const styles = StyleSheet.create({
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