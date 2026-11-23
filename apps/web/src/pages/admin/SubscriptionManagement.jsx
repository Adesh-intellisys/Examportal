import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, BadgeCheck, Layers, Settings, ShieldCheck, Users, Wallet,
} from "lucide-react";
import StatsCard from "../../components/admin/StatsCard.jsx";
import PlanCard from "../../components/admin/PlanCard.jsx";
import PlanForm from "../../components/admin/PlanForm.jsx";
import PlanDeleteDialog from "../../components/admin/PlanDeleteDialog.jsx";
import SubscriptionTable from "../../components/admin/SubscriptionTable.jsx";
import SubscriptionDetails from "../../components/admin/SubscriptionDetails.jsx";
import { PlanSkeletons, StatSkeletons, TableSkeleton } from "../../components/admin/Skeletons.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import {
  ALL_EXAMS, getPlans, savePlan, setPlanActive, deletePlan, restorePlan,
  getSubscriptions, updateSubscriptionStatuses,
  getFreeExamPolicy, saveFreeExamPolicy,
} from "../../services/subscriptionService.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const blankPlan = () => ({
  id: null, name: "", icon: "star", price: 0, period: "month",
  tagline: "", features: [], exams: [...ALL_EXAMS], active: true,
  badge: "", mockTests: 0, maxExams: 0,
});

export default function SubscriptionManagement() {
  const toast = useToast();
  const [plans, setPlans] = useState([]);
  const [subs, setSubs] = useState([]);
  const [policy, setPolicy] = useState("1");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);          // a plan object, or null
  const [details, setDetails] = useState(null);          // a subscription, or null
  const [deleteTarget, setDeleteTarget] = useState(null); // plan with students, or null
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  // the short wait lets the loading skeletons show; remove it once data comes from the API
  useEffect(() => {
    (async () => {
      const [p, s, n] = await Promise.all([getPlans(), getSubscriptions(), getFreeExamPolicy(), sleep(500)]);
      setPlans(p);
      setSubs(s);
      setPolicy(String(n));
      setLoading(false);
    })();
  }, []);

  const reloadPlans = async () => setPlans(await getPlans());
  const reloadSubs = async () => setSubs(await getSubscriptions());

  const activeStudents = (planName) =>
    subs.filter((s) => s.status === "Active" && s.plan === planName).length;

  // "Save 33% vs monthly" for yearly plans, compared with the cheapest paid monthly plan
  const cheapestMonthly = Math.min(
    ...plans.filter((p) => p.period === "month" && p.price > 0).map((p) => p.price),
    Infinity
  );
  const savingsFor = (p) =>
    p.period === "year" && Number.isFinite(cheapestMonthly)
      ? Math.max(0, Math.round((1 - p.price / (cheapestMonthly * 12)) * 100))
      : 0;

  /* ---- plans ---- */
  const handleSave = async (plan) => {
    const isNew = !plan.id;
    setSaving(true);
    await savePlan(plan);
    await reloadPlans();
    setSaving(false);
    setEditing(null);
    toast(isNew ? `"${plan.name}" plan created` : `"${plan.name}" plan updated`);
  };

  const handleToggle = async (plan) => {
    await setPlanActive(plan.id, !plan.active);
    await reloadPlans();
    if (plan.active) {
      toast(`"${plan.name}" deactivated`, {
        actionLabel: "Undo",
        onAction: async () => {
          await setPlanActive(plan.id, true);
          await reloadPlans();
        },
      });
    } else {
      toast(`"${plan.name}" activated`);
    }
  };

  const performDelete = async (plan) => {
    setDeleteTarget(null);
    const index = plans.findIndex((p) => p.id === plan.id);
    setRemovingId(plan.id);
    await sleep(320); // lets the card shrink away first
    await deletePlan(plan.id);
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
  const requestDelete = (plan) =>
    activeStudents(plan.name) > 0 ? setDeleteTarget(plan) : performDelete(plan);

  /* ---- subscriptions ---- */
  const changeStatus = async (sub, status) => {
    const previous = sub.status;
    await updateSubscriptionStatuses([{ id: sub.id, status }]);
    await reloadSubs();
    toast(`${sub.student}'s subscription ${status === "Cancelled" ? "cancelled" : "reactivated"}`, {
      actionLabel: "Undo",
      onAction: async () => {
        await updateSubscriptionStatuses([{ id: sub.id, status: previous }]);
        await reloadSubs();
      },
    });
  };

  /* ---- policy ---- */
  const handlePolicy = async () => {
    const n = Number(policy);
    if (policy === "" || Number.isNaN(n) || n < 0) {
      toast("Enter a free exam count of 0 or more.", { type: "error" });
      return;
    }
    await saveFreeExamPolicy(n);
    toast("Free exam policy updated");
  };

  const activePlans = plans.filter((p) => p.active).length;
  const recent = [...subs].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, 3);

  return (
    <>
      <div className="page-header page-header--banner">
        <div>
          <h1>Subscription Management</h1>
          <p>Manage Plans, Pricing and student access</p>
        </div>
      </div>

      {/* stats */}
      {loading ? (
        <StatSkeletons />
      ) : (
        <div className="stats-grid">
          <StatsCard icon={Layers} tone="purple" label="Total Plans" value={plans.length} />
          <StatsCard icon={Users} tone="mint" label="Total Subscribers" value="1,249" />
          <StatsCard icon={Wallet} tone="peach" label="Monthly Revenue" value="₹4,85,000" />
          <StatsCard icon={BadgeCheck} tone="sky" label="Active Plans" value={activePlans} />
        </div>
      )}

      {/* plans */}
      <section className="panel section-panel">
        <div className="section-head">
          <h2>Subscription Plans</h2>
          <button className="btn btn--primary btn--sm" onClick={() => setEditing(blankPlan())}>
            + Add New plan
          </button>
        </div>

        {loading ? (
          <PlanSkeletons />
        ) : plans.length === 0 ? (
          <p className="empty-note">No plans yet. Click "+ Add New plan" to create one.</p>
        ) : (
          <div className="plans-grid">
            {plans.map((plan, i) => (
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
            ))}
          </div>
        )}
      </section>

      {/* recent subscriptions + free exam policy */}
      <div className="bottom-grid">
        <section className="panel section-panel">
          <div className="section-head">
            <h2>Recent Subscriptions</h2>
            <Link to="/admin/subscriptions/all" className="link-btn link-btn--arrow">
              View All <ArrowRight size={15} />
            </Link>
          </div>
          {loading ? (
            <TableSkeleton rows={3} />
          ) : (
            <SubscriptionTable subs={recent} onView={setDetails} onStatus={changeStatus} />
          )}
        </section>

        <section className="panel section-panel policy-panel">
          <div className="section-head">
            <h2 className="with-icon"><ShieldCheck size={18} /> Free Exam Policy</h2>
          </div>
          <label className="form-label" htmlFor="policy">Free exams allowed per student</label>
          <input
            id="policy" className="text-input policy-input" type="number" min="0"
            value={policy} onChange={(e) => setPolicy(e.target.value)}
          />
          <p className="policy-note">
            Students can access {policy || 0} free exam before subscribing to a plan.
          </p>
          <button className="btn btn--outline btn--block" onClick={handlePolicy}>
            <Settings size={15} /> Manage Policy
          </button>
        </section>
      </div>

      {editing && (
        <PlanForm
          key={editing.id || "new"}
          plan={editing}
          saving={saving}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {deleteTarget && (
        <PlanDeleteDialog
          plan={deleteTarget}
          students={activeStudents(deleteTarget.name)}
          onClose={() => setDeleteTarget(null)}
          onDeactivate={async () => {
            const plan = deleteTarget;
            setDeleteTarget(null);
            await handleToggle(plan);
          }}
          onDelete={() => performDelete(deleteTarget)}
        />
      )}

      {details && <SubscriptionDetails sub={details} onClose={() => setDetails(null)} />}
    </>
  );
}