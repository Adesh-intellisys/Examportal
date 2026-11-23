import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { formatPrice } from "./PlanCard.jsx";
import SubscriptionRowMenu from "./SubscriptionRowMenu.jsx";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export const PILL = {
  JEE: "purple", NEET: "green", CET: "orange", FMGE: "blue",
  Free: "green", Premium: "purple", Pro: "blue", Annual: "orange",
};

export const initials = (name) =>
  name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export const formatDate = (iso) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
};

export function StatusBadge({ status }) {
  const cls =
    status === "Active" ? "badge--active" : status === "Expired" ? "badge--expired" : "badge--inactive";
  return <span className={`badge ${cls}`}>{status}</span>;
}

const COLUMNS = [
  { key: "student", label: "Student" },
  { key: "plan", label: "Plan" },
  { key: "exam", label: "Exam" },
  { key: "amount", label: "Amount" },
  { key: "startDate", label: "Start Date" },
  { key: "status", label: "Status" },
];

export default function SubscriptionTable({
  subs, onView, onStatus, emptyText = "No subscriptions found.",
  sort, onSort,                       // optional: clickable headers
  selectable, selected, onToggle, onToggleAll, // optional: checkboxes
}) {
  const allSelected = selectable && subs.length > 0 && subs.every((s) => selected.has(s.id));
  const someSelected = selectable && subs.some((s) => selected.has(s.id));

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {selectable && (
              <th className="check-col">
                <input
                  type="checkbox"
                  aria-label="Select all on this page"
                  checked={!!allSelected}
                  ref={(el) => { if (el) el.indeterminate = !!someSelected && !allSelected; }}
                  onChange={(e) => onToggleAll(e.target.checked)}
                />
              </th>
            )}
            {COLUMNS.map((c) => {
              const active = sort?.key === c.key;
              const Icon = !active ? ChevronsUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
              return (
                <th
                  key={c.key}
                  aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  {onSort ? (
                    <button
                      type="button"
                      className={`th-sort ${active ? "active" : ""}`}
                      onClick={() => onSort(c.key)}
                    >
                      {c.label} <Icon size={13} />
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              );
            })}
            <th className="action-col">Action</th>
          </tr>
        </thead>
        <tbody>
          {subs.length === 0 ? (
            <tr>
              <td colSpan={selectable ? 8 : 7} className="empty-cell">{emptyText}</td>
            </tr>
          ) : (
            subs.map((s) => (
              <tr key={s.id} className={selectable && selected.has(s.id) ? "row--selected" : ""}>
                {selectable && (
                  <td className="check-col">
                    <input
                      type="checkbox"
                      aria-label={`Select ${s.student}`}
                      checked={selected.has(s.id)}
                      onChange={() => onToggle(s.id)}
                    />
                  </td>
                )}
                <td>
                  <div className="student">
                    <span className="avatar">{initials(s.student)}</span>
                    {s.student}
                  </div>
                </td>
                <td><span className={`pill pill--${PILL[s.plan] || "purple"}`}>{s.plan}</span></td>
                <td><span className={`pill pill--${PILL[s.exam] || "purple"}`}>{s.exam}</span></td>
                <td>{formatPrice(s.amount)}</td>
                <td>{formatDate(s.startDate)}</td>
                <td><StatusBadge status={s.status} /></td>
                <td><SubscriptionRowMenu sub={s} onView={onView} onStatus={onStatus} /></td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}