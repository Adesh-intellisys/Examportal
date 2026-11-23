import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Ban, Check, RotateCcw, Search } from "lucide-react";
import SubscriptionTable from "../../components/admin/SubscriptionTable.jsx";
import SubscriptionDetails from "../../components/admin/SubscriptionDetails.jsx";
import { TableSkeleton } from "../../components/admin/Skeletons.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import {
  ALL_EXAMS, getSubscriptions, updateSubscriptionStatuses,
} from "../../services/subscriptionService.js";

const PAGE_SIZE = 8;
const TABS = ["All", "Active", "Cancelled", "Expired"];
const DEFAULT_SORT = { key: "startDate", dir: "desc" };

const COMPARE = {
  student: (a, b) => a.student.localeCompare(b.student),
  plan: (a, b) => a.plan.localeCompare(b.plan),
  exam: (a, b) => a.exam.localeCompare(b.exam),
  status: (a, b) => a.status.localeCompare(b.status),
  amount: (a, b) => a.amount - b.amount,
  startDate: (a, b) => a.startDate.localeCompare(b.startDate),
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function AllSubscriptions() {
  const toast = useToast();
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState("All");
  const [exam, setExam] = useState("All");
  const [tab, setTab] = useState("All");
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [details, setDetails] = useState(null);
  const [selected, setSelected] = useState(() => new Set());

  // the short wait lets the loading skeleton show; remove it once data comes from the API
  useEffect(() => {
    Promise.all([getSubscriptions(), sleep(500)]).then(([list]) => {
      setSubs(list);
      setLoading(false);
    });
  }, []);

  const reload = async () => setSubs(await getSubscriptions());

  // back to page 1 and no selection whenever the view changes
  useEffect(() => setPage(1), [query, plan, exam, tab, sort]);
  useEffect(() => setSelected(new Set()), [query, plan, exam, tab, sort, page]);

  const planNames = useMemo(() => [...new Set(subs.map((s) => s.plan))], [subs]);

  const counts = useMemo(() => {
    const c = { All: subs.length, Active: 0, Cancelled: 0, Expired: 0 };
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
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => COMPARE[sort.key](a, b) * dir);
  }, [subs, query, plan, exam, tab, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const filtersOn =
    !!query || plan !== "All" || exam !== "All" || tab !== "All" ||
    sort.key !== DEFAULT_SORT.key || sort.dir !== DEFAULT_SORT.dir;

  const clearFilters = () => {
    setQuery(""); setPlan("All"); setExam("All"); setTab("All"); setSort(DEFAULT_SORT);
  };

  // clicking a header sorts by it; clicking again flips the direction
  const handleSort = (key) =>
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "amount" || key === "startDate" ? "desc" : "asc" }
    );

  /* ---- selection (bulk actions) ---- */
  const toggleOne = (id) =>
    setSelected((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const toggleAll = (checked) => setSelected(checked ? new Set(rows.map((r) => r.id)) : new Set());

  const picked = subs.filter((s) => selected.has(s.id));
  const cancellable = picked.filter((s) => s.status === "Active");
  const reactivatable = picked.filter((s) => s.status !== "Active");

  const bulkChange = async (list, status, verb) => {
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

  const changeStatus = async (sub, status) => {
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

  return (
    <>
      <Link to="/admin/subscriptions" className="back-link">
        <ArrowLeft size={15} /> Back to Subscription Management
      </Link>

      <div className="page-header">
        <div>
          <h1>All Subscriptions</h1>
          <p>Search, filter and manage every student subscription</p>
        </div>
      </div>

      <section className="panel section-panel">
        {/* status tabs */}
        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t}
              className={`tab ${tab === t ? "selected" : ""}`}
              onClick={() => setTab(t)}
            >
              {t} <span className="tab__count">{counts[t] ?? 0}</span>
            </button>
          ))}
        </div>

        {/* filters (sorting is done by clicking the table headers) */}
        <div className="filters-bar filters-bar--4">
          <div className="search-box">
            <Search size={16} />
            <input
              className="text-input"
              placeholder="Search Student Name"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="text-input" value={plan} onChange={(e) => setPlan(e.target.value)}>
            <option value="All">All plans</option>
            {planNames.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="text-input" value={exam} onChange={(e) => setExam(e.target.value)}>
            <option value="All">All exams</option>
            {ALL_EXAMS.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
          <button className="btn btn--outline btn--sm" onClick={clearFilters} disabled={!filtersOn}>
            Clear
          </button>
        </div>

        {/* bulk actions bar */}
        {selected.size > 0 && (
          <div className="bulk-bar">
            <span className="bulk-bar__count"><Check size={16} /> {selected.size} selected</span>
            <div className="bulk-bar__actions">
              <button
                className="btn btn--danger btn--sm"
                disabled={cancellable.length === 0}
                onClick={() => bulkChange(cancellable, "Cancelled", "cancelled")}
              >
                <Ban size={13} /> Cancel ({cancellable.length})
              </button>
              <button
                className="btn btn--primary btn--sm"
                disabled={reactivatable.length === 0}
                onClick={() => bulkChange(reactivatable, "Active", "reactivated")}
              >
                <RotateCcw size={13} /> Reactivate ({reactivatable.length})
              </button>
              <button className="btn btn--outline btn--sm" onClick={() => setSelected(new Set())}>
                Clear selection
              </button>
            </div>
          </div>
        )}

        <p className="result-note">
          Showing {rows.length} of {filtered.length} subscription{filtered.length === 1 ? "" : "s"}
        </p>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
          <SubscriptionTable
            subs={rows}
            onView={setDetails}
            onStatus={changeStatus}
            emptyText="No subscriptions match your filters."
            sort={sort}
            onSort={handleSort}
            selectable
            selected={selected}
            onToggle={toggleOne}
            onToggleAll={toggleAll}
          />
        )}

        {/* pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <span className="result-note">Page {current} of {totalPages}</span>
            <div className="pagination__pages">
              <button className="page-btn" disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={`page-btn ${n === current ? "selected" : ""}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button className="page-btn" disabled={current === totalPages} onClick={() => setPage(current + 1)}>›</button>
            </div>
          </div>
        )}
      </section>

      {details && <SubscriptionDetails sub={details} onClose={() => setDetails(null)} />}
    </>
  );
}