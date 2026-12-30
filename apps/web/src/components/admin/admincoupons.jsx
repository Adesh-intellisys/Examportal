import React, { useMemo, useState } from "react";
import "../../styles/admincoupons.css";

const initialCoupons = [
  { id: 1, code: "STUDENT20", discountType: "Percentage", value: 20, maxDiscount: 500, minOrder: 100, exam: "JEE, NEET", plan: "All Plans", startsAt: "2026-10-01", expiresAt: "2026-12-31", usageLimit: 500, used: 120, active: true },
  { id: 2, code: "NEET50", discountType: "Flat", value: 50, maxDiscount: 50, minOrder: 500, exam: "NEET", plan: "Premium", startsAt: "2026-11-01", expiresAt: "2026-12-31", usageLimit: 300, used: 80, active: true },
  { id: 3, code: "JEE100", discountType: "Flat", value: 100, maxDiscount: 100, minOrder: 1000, exam: "JEE", plan: "All Plans", startsAt: "2026-10-01", expiresAt: "2026-11-30", usageLimit: 500, used: 250, active: false },
  { id: 4, code: "WELCOME10", discountType: "Percentage", value: 10, maxDiscount: 300, minOrder: 500, exam: "All Exams", plan: "Monthly", startsAt: "2026-12-01", expiresAt: "2027-01-31", usageLimit: 200, used: 45, active: true },
];

const emptyForm = {
  code: "",
  discountType: "Percentage",
  value: "20",
  maxDiscount: "500",
  minOrder: "100",
  exam: "JEE",
  plan: "Monthly",
  startsAt: "2026-12-01",
  expiresAt: "2026-12-31",
  usageLimit: "500",
  active: true,
};

const dateLabel = (value) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

const couponStatus = (coupon) => {
  const today = new Date();
  const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  if (coupon.expiresAt < localToday) return "Expired";
  return coupon.active ? "Active" : "Inactive";
};

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [form, setForm] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  const filteredCoupons = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = coupons.filter((coupon) => {
      const matchesSearch =
        !query ||
        [coupon.code, coupon.exam, coupon.plan].some((value) =>
          value.toLowerCase().includes(query)
        );
      const matchesExam =
        examFilter === "All" ||
        coupon.exam.toLowerCase().includes(examFilter.toLowerCase());
      const matchesStatus =
        statusFilter === "All" ||
        couponStatus(coupon) === statusFilter;

      return matchesSearch && matchesExam && matchesStatus;
    });

    result.sort((left, right) => {
      if (sortBy === "oldest") return left.id - right.id;
      if (sortBy === "discount") return right.value - left.value;
      if (sortBy === "usage") return right.used - left.used;
      if (sortBy === "expiry") {
        return left.expiresAt.localeCompare(right.expiresAt);
      }
      return right.id - left.id;
    });

    return result;
  }, [coupons, search, examFilter, statusFilter, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredCoupons.length / perPage));
  const currentPage = Math.min(page, pageCount);
  const visibleCoupons = filteredCoupons.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  function startCreate() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setMessage("");
    setEditorOpen(true);
  }

  function startEdit(coupon) {
    setEditingId(coupon.id);
    setForm({
      ...coupon,
      value: String(coupon.value),
      maxDiscount: String(coupon.maxDiscount),
      minOrder: String(coupon.minOrder),
      usageLimit: String(coupon.usageLimit),
    });
    setMessage("");
    setEditorOpen(true);
  }

  function updateForm(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function saveCoupon(event) {
    event.preventDefault();

    const code = form.code.trim().toUpperCase();
    const value = Number(form.value);
    const maxDiscount = Number(form.maxDiscount);
    const minOrder = Number(form.minOrder);
    const usageLimit = Number(form.usageLimit);

    if (!/^[A-Z0-9_-]{3,24}$/.test(code)) {
      setMessage("Enter a valid coupon code of 3–24 letters or numbers.");
      return;
    }

    if (
      coupons.some(
        (coupon) =>
          coupon.code === code &&
          coupon.id !== editingId
      )
    ) {
      setMessage("This coupon code already exists.");
      return;
    }

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      (form.discountType === "Percentage" && value > 100) ||
      !Number.isFinite(maxDiscount) ||
      maxDiscount <= 0 ||
      !Number.isFinite(minOrder) ||
      minOrder < 0 ||
      !Number.isInteger(usageLimit) ||
      usageLimit <= 0
    ) {
      setMessage("Enter valid discount, amount and usage values.");
      return;
    }

    if (form.expiresAt < form.startsAt) {
      setMessage("End date must be on or after the start date.");
      return;
    }

    const existing = coupons.find((coupon) => coupon.id === editingId);

    if (existing && usageLimit < existing.used) {
      setMessage("Usage limit cannot be lower than redemptions already used.");
      return;
    }

    const savedCoupon = {
      ...form,
      id: editingId ?? Date.now(),
      code,
      value,
      maxDiscount,
      minOrder,
      usageLimit,
      used: existing?.used ?? 0,
    };

    setCoupons((current) =>
      editingId
        ? current.map((coupon) =>
            coupon.id === editingId ? savedCoupon : coupon
          )
        : [savedCoupon, ...current]
    );

    setEditorOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setMessage("");
  }

  function cancelEdit() {
    setEditorOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setMessage("");
  }

  function toggleCoupon(id) {
    setCoupons((current) =>
      current.map((coupon) =>
        coupon.id === id
          ? { ...coupon, active: !coupon.active }
          : coupon
      )
    );
  }

  function deleteCoupon() {
    setCoupons((current) =>
      current.filter((coupon) => coupon.id !== deleteId)
    );
    setDeleteId(null);

    if (editingId === deleteId) cancelEdit();
  }

  const previewText =
    form.discountType === "Percentage"
      ? `${form.value || 0}% OFF`
      : `${money(form.value)} OFF`;

  return (
    <div className="coupons-content">
      <section className="coupon-hero">
        <div className="hero-copy">
          <div className="hero-offer">🎁 Special Offer for Our Users</div>
          <h1>
            Manage Your <span>Coupons,</span>
            <br />
            Drive More <span>Enrollments</span>
          </h1>
          <p>
            Create, manage and track discount coupons to boost student enrollment.
          </p>
          <div className="hero-actions">
            <button type="button" className="primary-button" onClick={startCreate}>
              ＋ Create Coupon
            </button>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="orbit" />
          <div className="ticket"><b>%</b></div>
          <div className="gift">🎁</div>
          <span className="spark spark-one">✦</span>
          <span className="spark spark-two">✦</span>
        </div>
      </section>

      <div className="coupon-workspace">
      <section id="coupon-list" className="coupon-list-card">
        <div className="list-toolbar">
          <h2>Coupon List</h2>
          <div className="list-filters">
            <label className="coupon-search">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="8.8" cy="8.8" r="5.6" />
                <path d="m13 13 4 4" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by coupon code..."
                aria-label="Search coupon code"
              />
            </label>

            <select
              value={examFilter}
              onChange={(event) => {
                setExamFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by exam"
            >
              <option value="All">Exam</option>
              <option value="JEE">JEE</option>
              <option value="NEET">NEET</option>
              <option value="CET">CET</option>
               <option value="FMGE">FMGE</option>
              <option value="All Exams">All Exams</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
            >
              <option value="All">Status</option>
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
              <option value="Inactive">Inactive</option>
            </select>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort coupons"
            >
              <option value="newest">Sort by</option>
              <option value="oldest">Oldest</option>
              <option value="discount">Highest discount</option>
              <option value="usage">Most used</option>
              <option value="expiry">Ending soon</option>
            </select>
          </div>
        </div>

        <div className="coupon-rows">
          {visibleCoupons.map((coupon) => {
            const usage = Math.min(
              100,
              Math.round((coupon.used / coupon.usageLimit) * 100)
            );

            return (
              <article className="coupon-row" key={coupon.id}>
                <div className="coupon-code-block">
                  <strong>{coupon.code}</strong>
                  <span>
                    {coupon.discountType === "Percentage"
                      ? `${coupon.value}% OFF`
                      : `${money(coupon.value)} OFF`}
                  </span>
                </div>

                <div className="coupon-info">
                  <p><b>🎓 Applicable:</b> {coupon.exam}</p>
                  <p><b>▣ Plan:</b> {coupon.plan}</p>
                  <p><b>▦</b> {dateLabel(coupon.startsAt)} – {dateLabel(coupon.expiresAt)}</p>
                </div>

                <div className="coupon-usage">
                  <strong>Used</strong>
                  <b>{coupon.used}/{coupon.usageLimit}</b>
                  <div className="usage-track" aria-label={`${usage}% used`}>
                    <span style={{ width: `${usage}%` }} />
                  </div>
                </div>

                <div className="coupon-active">
                  <span className={`status-pill ${couponStatus(coupon).toLowerCase()}`}>
                    {couponStatus(coupon)}
                  </span>
                  <button
                    type="button"
                    className={`switch ${coupon.active ? "on" : ""}`}
                    onClick={() => toggleCoupon(coupon.id)}
                    aria-label={`${coupon.active ? "Deactivate" : "Activate"} ${coupon.code}`}
                    aria-pressed={coupon.active}
                  >
                    <span />
                  </button>
                </div>

                <div className="coupon-actions">
                  <button type="button" className="edit-button" onClick={() => startEdit(coupon)}>
                    ✎ Edit
                  </button>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => setDeleteId(coupon.id)}
                  >
                    🗑 Delete
                  </button>
                </div>
              </article>
            );
          })}

          {visibleCoupons.length === 0 && (
            <div className="empty-coupons">No coupons match the current filters.</div>
          )}
        </div>

        <div className="list-footer">
          <nav className="pagination" aria-label="Coupon pages">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              aria-label="Previous page"
            >
              ‹
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <button
                type="button"
                key={number}
                className={number === currentPage ? "current" : ""}
                onClick={() => setPage(number)}
                aria-label={`Page ${number}`}
              >
                {number}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
              aria-label="Next page"
            >
              ›
            </button>
          </nav>

        </div>
      </section>

      {editorOpen && (
      <div className="coupon-editor-backdrop" onMouseDown={(event) => {
        if (event.target === event.currentTarget) cancelEdit();
      }}>
      <form id="coupon-editor" className="coupon-editor-card" onSubmit={saveCoupon}>
        <div className="editor-heading">
          <span>▣</span>
          {editingId ? "Edit Coupon" : "Create Coupon"}
        </div>

        <div className="coupon-form-grid">
          <label>
            Coupon Code *
            <input
              value={form.code}
              onChange={(event) => updateForm("code", event.target.value.toUpperCase())}
              placeholder="STUDENT20"
              maxLength={24}
              required
            />
          </label>

          <label>
            Discount Type *
            <div className="segmented">
              {["Percentage", "Flat"].map((type) => (
                <button
                  type="button"
                  key={type}
                  className={form.discountType === type ? "chosen" : ""}
                  onClick={() => updateForm("discountType", type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </label>

          <label>
            Discount Value *
            <div className="input-suffix">
              <input
                type="number"
                min="1"
                max={form.discountType === "Percentage" ? "100" : undefined}
                value={form.value}
                onChange={(event) => updateForm("value", event.target.value)}
                required
              />
              <span>{form.discountType === "Percentage" ? "%" : "₹"}</span>
            </div>
          </label>

          <label>
            Maximum Discount
            <input
              type="number"
              min="1"
              value={form.maxDiscount}
              onChange={(event) => updateForm("maxDiscount", event.target.value)}
              required
            />
          </label>

          <label>
            Minimum Order Amount
            <input
              type="number"
              min="0"
              value={form.minOrder}
              onChange={(event) => updateForm("minOrder", event.target.value)}
              required
            />
          </label>

          <label>
            Select Exam *
            <select value={form.exam} onChange={(event) => updateForm("exam", event.target.value)}>
              <option>JEE</option>
              <option>NEET</option>
              <option>CET</option>
              <option>FMGE</option>
              <option>All Exams</option>
            </select>
          </label>

          <label className="coupon-plan-field">
            Subscription Plan
            <div className="plan-choices">
              {["Monthly", "6 Months", "1 Year", "All Plans", "Premium"].map((plan) => (
                <button
                  type="button"
                  key={plan}
                  className={form.plan === plan ? "chosen" : ""}
                  onClick={() => updateForm("plan", plan)}
                >
                  {plan}
                </button>
              ))}
            </div>
          </label>

          <label>
            Start Date *
            <input
              type="date"
              value={form.startsAt}
              onChange={(event) => updateForm("startsAt", event.target.value)}
              required
            />
          </label>

          <label>
            End Date *
            <input
              type="date"
              min={form.startsAt}
              value={form.expiresAt}
              onChange={(event) => updateForm("expiresAt", event.target.value)}
              required
            />
          </label>

          <label>
            Usage Limit
            <input
              type="number"
              min={editingId ? Math.max(1, coupons.find((coupon) => coupon.id === editingId)?.used ?? 1) : 1}
              value={form.usageLimit}
              onChange={(event) => updateForm("usageLimit", event.target.value)}
              required
            />
          </label>

          <div className="status-control">
            <span>Status <b>*</b></span>
            <button
              type="button"
              className={`switch ${form.active ? "on" : ""}`}
              onClick={() => updateForm("active", !form.active)}
              aria-pressed={form.active}
              aria-label="Toggle coupon status"
            >
              <span />
            </button>
            <strong>{form.active ? "Active" : "Inactive"}</strong>
          </div>
        </div>

        <div className="editor-bottom">
          <div className="discount-preview">
            <div className="preview-icon">%</div>
            <div>
              <strong>Discount Preview</strong>
              <p>
                Final Amount: {money(
                  Math.max(
                    0,
                    Number(form.minOrder || 0) -
                      (form.discountType === "Percentage"
                        ? Math.min(
                            (Number(form.minOrder || 0) * Number(form.value || 0)) / 100,
                            Number(form.maxDiscount || 0)
                          )
                        : Number(form.value || 0))
                  )
                )} ({previewText} discount)
              </p>
            </div>
          </div>

          <div className="editor-actions">
            <button type="button" className="cancel-button" onClick={cancelEdit}>
              Cancel
            </button>
            <button type="submit" className="save-button">
              ▣ {editingId ? "Save Coupon" : "Create Coupon"}
            </button>
          </div>
        </div>

        {message && (
          <p className={`form-message ${message.includes("successfully") ? "success" : "error"}`}>
            {message}
          </p>
        )}
      </form>
      </div>
      )}
      </div>

      {deleteId !== null && (
        <div className="confirm-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDeleteId(null);
        }}>
          <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-coupon-title">
            <h3 id="delete-coupon-title">Delete coupon?</h3>
            <p>
              This coupon will be permanently removed. This action cannot be undone.
            </p>
            <div>
              <button type="button" onClick={() => setDeleteId(null)}>Cancel</button>
              <button type="button" className="confirm-delete" onClick={deleteCoupon}>
                Delete
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
