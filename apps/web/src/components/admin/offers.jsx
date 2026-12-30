import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, Bell, BookOpen, CalendarDays, ChartNoAxesColumn,
  Check, ChevronDown, CircleHelp, ClipboardList, CreditCard, Gift, GraduationCap,
  Eye, Home, LogOut, Menu, Pencil, Plus, Search, Settings, ShieldCheck, Tag, Ticket,
  Trash2, Users, X, BellRing,
} from "lucide-react";
import "../../styles/admin-offers.css";

const initialOffers = [
  { id: 1, title: "TIME", exam: "All Exams", plan: "Basic Plan", discount: 20, startsOn: "2026-10-01", endsOn: "2026-12-31", status: "Active", coupon: "NEW20" },
  { id: 2, title: "JEE Offer", exam: "JEE", plan: "Premium Plan", discount: 30, startsOn: "2026-10-01", endsOn: "2026-12-31", status: "Active", coupon: "JEE10" },
  { id: 3, title: "NEET Offer", exam: "NEET", plan: "Premium Plan", discount: 30, startsOn: "2026-10-01", endsOn: "2026-12-31", status: "Active", coupon: "NEET10" },
  { id: 4, title: "CET Offer", exam: "MHT-CET", plan: "Standard Plan", discount: 25, startsOn: "2026-10-01", endsOn: "2026-11-30", status: "Inactive", coupon: "CET25" },
  { id: 5, title: "Subscription Offer", exam: "All Exams", plan: "Annual Plan", discount: 15, startsOn: "2026-10-01", endsOn: "2026-12-31", status: "Active", coupon: "STUDY15" },
  { id: 6, title: "Limited-time Offer", exam: "FMGE", plan: "Premium Plan", discount: 10, startsOn: "2026-10-01", endsOn: "2026-10-31", status: "Active", coupon: "FMGE10" },
  { id: 7, title: "JEE Early Bird", exam: "JEE", plan: "Standard Plan", discount: 15, startsOn: "2026-10-05", endsOn: "2026-12-15", status: "Active", coupon: "JEE15" },
  { id: 8, title: "NEET Starter", exam: "NEET", plan: "Basic Plan", discount: 10, startsOn: "2026-10-10", endsOn: "2026-12-20", status: "Active", coupon: "NEET10A" },
  { id: 9, title: "CET Special", exam: "MHT-CET", plan: "Premium Plan", discount: 20, startsOn: "2026-10-01", endsOn: "2026-11-30", status: "Inactive", coupon: "CET20" },
  { id: 10, title: "FMGE Prep Deal", exam: "FMGE", plan: "Standard Plan", discount: 18, startsOn: "2026-10-12", endsOn: "2026-12-31", status: "Active", coupon: "FMGEPREP" },
  { id: 11, title: "Annual Learning", exam: "All Exams", plan: "Annual Plan", discount: 25, startsOn: "2026-10-15", endsOn: "2026-12-31", status: "Active", coupon: "LEARN25" },
  { id: 12, title: "JEE Festive Deal", exam: "JEE", plan: "Premium Plan", discount: 22, startsOn: "2026-10-20", endsOn: "2026-12-10", status: "Active", coupon: "JEEFEST22" },
  { id: 13, title: "NEET Revision Pack", exam: "NEET", plan: "Standard Plan", discount: 12, startsOn: "2026-10-01", endsOn: "2026-11-25", status: "Inactive", coupon: "REVNEET12" },
  { id: 14, title: "CET Premium Deal", exam: "MHT-CET", plan: "Premium Plan", discount: 28, startsOn: "2026-10-18", endsOn: "2026-12-31", status: "Active", coupon: "CET28" },
  { id: 15, title: "FMGE Annual Saver", exam: "FMGE", plan: "Annual Plan", discount: 20, startsOn: "2026-10-01", endsOn: "2026-12-31", status: "Active", coupon: "FMGEYEAR" },
  { id: 16, title: "All Exams Plus", exam: "All Exams", plan: "Premium Plan", discount: 17, startsOn: "2026-10-08", endsOn: "2026-12-28", status: "Active", coupon: "EXAMPLUS" },
  { id: 17, title: "JEE Mock Test Offer", exam: "JEE", plan: "Basic Plan", discount: 8, startsOn: "2026-10-11", endsOn: "2026-11-30", status: "Inactive", coupon: "JEEMOCK8" },
  { id: 18, title: "NEET Success Plan", exam: "NEET", plan: "Annual Plan", discount: 24, startsOn: "2026-10-02", endsOn: "2026-12-31", status: "Active", coupon: "SUCCESS24" },
  { id: 19, title: "CET Study Bundle", exam: "MHT-CET", plan: "Basic Plan", discount: 10, startsOn: "2026-10-14", endsOn: "2026-12-05", status: "Active", coupon: "CETBASIC" },
  { id: 20, title: "FMGE Quick Start", exam: "FMGE", plan: "Basic Plan", discount: 12, startsOn: "2026-10-03", endsOn: "2026-11-29", status: "Active", coupon: "FMGE12" },
  { id: 21, title: "JEE Annual Pass", exam: "JEE", plan: "Annual Plan", discount: 26, startsOn: "2026-10-06", endsOn: "2026-12-31", status: "Active", coupon: "JEEANNUAL" },
  { id: 22, title: "NEET Premium Access", exam: "NEET", plan: "Premium Plan", discount: 18, startsOn: "2026-10-09", endsOn: "2026-12-22", status: "Inactive", coupon: "NEETPREM" },
  { id: 23, title: "CET Annual Offer", exam: "MHT-CET", plan: "Annual Plan", discount: 21, startsOn: "2026-10-16", endsOn: "2026-12-31", status: "Active", coupon: "CETYEAR21" },
  { id: 24, title: "All Exams Starter", exam: "All Exams", plan: "Basic Plan", discount: 5, startsOn: "2026-10-04", endsOn: "2026-11-15", status: "Active", coupon: "START5" },
  { id: 25, title: "Study Season Deal", exam: "All Exams", plan: "Standard Plan", discount: 16, startsOn: "2026-10-21", endsOn: "2026-12-31", status: "Active", coupon: "SEASON16" },
  { id: 26, title: "Exam Ready Bundle", exam: "All Exams", plan: "Premium Plan", discount: 23, startsOn: "2026-10-07", endsOn: "2026-12-30", status: "Active", coupon: "READY23" },
];
const navItems = [
  [Home, "Dashboard"], [Users, "Users"], [CalendarDays, "Exams"], [ClipboardList, "Questions"],
  [CreditCard, "Subscriptions"], [Tag, "Offer"], [CreditCard, "Orders & Payments"],
  [Ticket, "Coupons"], [ChartNoAxesColumn, "Reports"], [Bell, "Notifications"],
  [Settings, "Settings & Support"], [LogOut, "Logout"],
];
const ideas = [
  [GraduationCap, "FMGE", "blue"], [TargetIcon, "JEE Offer", "pink"], [BookOpen, "NEET Offer", "green"],
  [GraduationCap, "CET Offer", "sky"], [Gift, "Subscription Offer", "orange"], [CalendarDays, "Limited-time Offer", "lavender"],
];
function TargetIcon(props) { return <CircleHelp {...props} />; }
const blankOffer = () => ({ title: "", exam: "", plan: "", discount: "", startsOn: "", endsOn: "", status: "Active", coupon: "" });
function formatDate(date) {
  if (!date) return "â€”";
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

function OfferSelectField({ name, label, value, placeholder, options, isOpen, onToggle, onSelect, onClose, openAbove = false, autoFocus = false }) {
  const fieldRef = useRef(null);
  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!fieldRef.current?.contains(event.target)) onClose();
    };
    const closeOnEscape = (event) => event.key === "Escape" && onClose();
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen, onClose]);
  const items = placeholder ? [placeholder, ...options] : options;
  return <div className={`offer-select-field offer-select-field--${name}${isOpen ? " is-open" : ""}${openAbove ? " opens-above" : ""}`} ref={fieldRef}>
    <label htmlFor={`offer-${name}`}>{label}</label>
    <button aria-expanded={isOpen} aria-haspopup="listbox" aria-label={`${label}: ${value || placeholder || ""}`} autoFocus={autoFocus} className="offer-select-trigger" id={`offer-${name}`} onClick={onToggle} type="button">
      <span>{value || placeholder}</span><ChevronDown aria-hidden="true" size={16} />
    </button>
    {isOpen && <div aria-label={label} className="offer-select-options" role="listbox">
      {items.map((item, index) => {
        const isPlaceholder = Boolean(placeholder) && index === 0;
        const selected = isPlaceholder ? !value : value === item;
        return <button aria-selected={selected} className={`offer-select-option${selected ? " is-selected" : ""}${isPlaceholder && selected ? " is-placeholder-selected" : ""}`} key={`${name}-${item}`} onClick={() => onSelect(isPlaceholder ? "" : item)} role="option" type="button">{item}</button>;
      })}
    </div>}
  </div>;
}

function OfferForm({ offer, onClose, onSave }) {
  const [values, setValues] = useState(offer ?? blankOffer());
  const [openSelect, setOpenSelect] = useState("");
  const [formError, setFormError] = useState("");
  const update = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    if (!values.exam || !values.plan) {
      setFormError("Please select an exam and subscription plan.");
      setOpenSelect(!values.exam ? "exam" : "plan");
      return;
    }
    onSave({ ...values, title: values.title.trim() || `${values.exam} Offer`, coupon: values.coupon.trim().toUpperCase(), discount: Number(values.discount) });
  };
  return <div className="offer-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section aria-labelledby="offer-form-title" aria-modal="true" className="offer-modal" role="dialog">
      <header className="offer-modal-heading"><div><span className="modal-kicker">OFFER MANAGEMENT</span><h2 id="offer-form-title">{offer ? "Edit Offer" : "Create an Offer"}</h2><p className="offer-modal-subtitle">Enter offer details below</p></div>
        <button aria-label="Close offer form" className="icon-button modal-close" onClick={onClose} type="button"><X size={20} /></button>
      </header>
      <form className="offer-form" onSubmit={submit}>
        <OfferSelectField autoFocus isOpen={openSelect === "exam"} label="Exam" name="exam" onClose={() => setOpenSelect("")} onSelect={(value) => { setValues((current) => ({ ...current, exam: value })); setFormError(""); setOpenSelect(""); }} onToggle={() => setOpenSelect((current) => current === "exam" ? "" : "exam")} options={["All Exams", "FMGE", "JEE", "NEET", "MHT-CET"]} placeholder="Select exam" value={values.exam} />
        <OfferSelectField isOpen={openSelect === "plan"} label="Subscription Plan" name="plan" onClose={() => setOpenSelect("")} onSelect={(value) => { setValues((current) => ({ ...current, plan: value })); setFormError(""); setOpenSelect(""); }} onToggle={() => setOpenSelect((current) => current === "plan" ? "" : "plan")} options={["Basic Plan", "Standard Plan", "Premium Plan", "Annual Plan"]} placeholder="Select subscription plan" value={values.plan} />
        <label className="offer-field offer-field--discount">Discount (%)<input max="100" min="1" name="discount" onChange={update} placeholder="1–100" required type="number" value={values.discount} /></label>
        <label className="offer-field offer-field--coupon">Coupon Code<input name="coupon" onChange={update} placeholder="e.g. NEET20" required value={values.coupon} /></label>
        <label className="offer-field offer-field--start">Start Date<input name="startsOn" onChange={update} required type="date" value={values.startsOn} /></label>
        <label className="offer-field offer-field--end">End Date<input min={values.startsOn || undefined} name="endsOn" onChange={update} required type="date" value={values.endsOn} /></label>
        <OfferSelectField isOpen={openSelect === "status"} label="Offer Status" name="status" onClose={() => setOpenSelect("")} onSelect={(value) => { setValues((current) => ({ ...current, status: value })); setOpenSelect(""); }} onToggle={() => setOpenSelect((current) => current === "status" ? "" : "status")} openAbove options={["Active", "Inactive"]} value={values.status} />
        {formError && <p aria-live="polite" className="offer-form-error">{formError}</p>}
        <div className="offer-form-actions"><button className="button button-muted" onClick={onClose} type="button">Cancel</button><button className="button button-primary" type="submit">Save Offer</button></div>
      </form>
    </section>
  </div>;
}

function OfferDetails({ offer, onClose }) {
  if (!offer) return null;
  return <div className="offer-modal-backdrop offer-details-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section aria-labelledby="offer-details-title" aria-modal="true" className="offer-modal offer-details-modal" role="dialog">
      <header className="offer-modal-heading">
        <div><span className="modal-kicker">OFFER DETAILS</span><h2 id="offer-details-title">{offer.title}</h2><p className="offer-modal-subtitle">Review the offer configuration.</p></div>
        <button aria-label="Close offer details" className="icon-button modal-close" onClick={onClose} type="button"><X size={20} /></button>
      </header>
      <dl className="offer-details-grid">
        <div><dt>Applies to</dt><dd>{offer.exam}</dd></div>
        <div><dt>Subscription plan</dt><dd>{offer.plan}</dd></div>
        <div><dt>Discount</dt><dd>{offer.discount}% OFF</dd></div>
        <div><dt>Coupon code</dt><dd><span className="coupon-code">{offer.coupon}</span></dd></div>
        <div><dt>Start date</dt><dd>{formatDate(offer.startsOn)}</dd></div>
        <div><dt>End date</dt><dd>{formatDate(offer.endsOn)}</dd></div>
        <div><dt>Status</dt><dd><span className={`status-pill ${offer.status.toLowerCase()}`}><span />{offer.status}</span></dd></div>
      </dl>
      <footer className="offer-details-footer"><button className="button button-primary" onClick={onClose} type="button">Done</button></footer>
    </section>
  </div>;
}

export default function HomePage() {
  const [offers, setOffers] = useState(initialOffers);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [formOffer, setFormOffer] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewOffer, setViewOffer] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pageSize = 4;
  const filteredOffers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return offers.filter((o) => (!q || [o.title, o.exam, o.plan, o.coupon].join(" ").toLowerCase().includes(q)) && (statusFilter === "All Status" || o.status === statusFilter));
  }, [offers, query, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredOffers.length / pageSize));
  const pageOffers = filteredOffers.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeCount = offers.filter((o) => o.status === "Active").length;
  const inactiveCount = offers.length - activeCount;
  const updateSearch = (value) => { setQuery(value); setCurrentPage(1); };
  const saveOffer = (values) => {
    setOffers((current) => formOffer ? current.map((o) => o.id === formOffer.id ? { ...values, id: o.id } : o) : [{ ...values, id: Date.now() }, ...current]);
    setIsFormOpen(false); setFormOffer(null); setCurrentPage(1);
  };
  const editOffer = (offer) => { setFormOffer(offer); setIsFormOpen(true); };
  const deleteOffer = (offer) => { if (window.confirm(`Delete â€œ${offer.title}â€? This action cannot be undone.`)) { setOffers((items) => items.filter((o) => o.id !== offer.id)); setCurrentPage(1); } };
  const openNewOffer = () => { setFormOffer(null); setIsFormOpen(true); };
  const statuses = [["Total Offers", offers.length, "+2 This Month", Gift, "total"], ["Active Offers", activeCount, `${offers.length ? Math.round(activeCount / offers.length * 100) : 0}% Active`, Check, "active"], ["Inactive Offers", inactiveCount, `${offers.length ? Math.round(inactiveCount / offers.length * 100) : 0}% Inactive`, ArrowDown, "inactive"]];

  return <div className="admin-shell admin-offers-root">
    <aside className={`admin-sidebar${isSidebarOpen ? " is-open" : ""}`}>
      <a aria-label="Exam Hub home" className="brand" href="/"><span className="brand-mark"><GraduationCap size={26} /></span><span className="brand-copy"><strong>EXAM HUB</strong><small>Learn Â· Practice Â· Excel</small></span></a>
      <nav aria-label="Main navigation" className="sidebar-nav">{navItems.map(([Icon, label]) => <a aria-current={label === "Offer" ? "page" : undefined} className={`sidebar-link${label === "Offer" ? " is-active" : ""}`} href={label === "Offer" ? "#offers" : `#${label.toLowerCase().replaceAll(" ", "-")}`} key={label} onClick={(e) => { if (label !== "Offer") e.preventDefault(); }}><Icon aria-hidden="true" size={19} /><span>{label}</span></a>)}</nav>
      <div aria-hidden="true" className="sidebar-decoration"><GraduationCap size={94} /><BookOpen size={58} /></div>
    </aside>
    <div className="admin-workspace">
      <header className="admin-topbar"><button aria-expanded={isSidebarOpen} aria-label="Toggle navigation" className="mobile-menu icon-button" onClick={() => setIsSidebarOpen((v) => !v)} type="button"><Menu /></button>
        <label className="global-search"><span className="sr-only">Search offers</span><Search size={17} /><input onChange={(e) => updateSearch(e.target.value)} placeholder="Search offers, exams..." value={query} /></label>
        <div className="topbar-actions"><button aria-label="Notifications" className="notification-button icon-button" type="button"><BellRing size={20} /><span className="notification-dot">2</span></button><button aria-label="Account menu" className="account-button" type="button"><span className="avatar">A</span><span>Akash</span><ChevronDown size={16} /></button></div>
      </header>
      <main className="offers-page" id="offers">
        <section className="page-heading"><div className="page-title-block"><span aria-hidden="true" className="page-title-icon"><Gift size={51} /></span><div><h1>Offers</h1><p>Manage and configure special offers for users.</p></div></div><button className="button button-primary add-offer-button" onClick={openNewOffer} type="button"><Plus size={19} /> Add Offer</button></section>
        <section aria-label="Offer summary" className="stats-grid">{statuses.map(([title, count, note, Icon, color]) => <article className={`stat-card ${color}`} key={title}><span className="stat-icon"><Icon size={24} /></span><div className="stat-copy"><p>{title}</p><strong>{count}</strong><small>{title === "Total Offers" && <ArrowRight size={13} />} {note}</small></div><Icon aria-hidden="true" className="stat-decoration" size={64} /></article>)}</section>
        <section aria-labelledby="offer-list-title" className="offer-list-section"><div className="offer-list-heading"><h2 id="offer-list-title">Offer List</h2><div className="list-controls"><label className="table-search"><Search size={17} /><span className="sr-only">Search offers</span><input onChange={(e) => updateSearch(e.target.value)} placeholder="Search policy..." value={query} /></label><label className="status-select"><span className="sr-only">Filter by offer status</span><select onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} value={statusFilter}><option>All Status</option><option>Active</option><option>Inactive</option></select></label></div></div>
          <div className="table-labels"><span><Tag size={15} /> Offer Title</span><span><GraduationCap size={15} /> Exam</span><span><CreditCard size={15} /> Subscription Plan</span><span><span className="percent-icon">%</span> Discount</span><span><CalendarDays size={15} /> Validity</span><span><Check size={15} /> Offer Status</span><span><Ticket size={15} /> Coupon Code</span><span><Settings size={15} /> Actions</span></div>
          <div className="offer-table-wrap"><table className="offer-table"><thead><tr><th>#</th><th>Title</th><th>Applies To</th><th>Plan</th><th>Discount</th><th>Validity</th><th>Status</th><th>Coupon Code</th><th>Actions</th></tr></thead><tbody>{pageOffers.map((offer, index) => <tr key={offer.id}><td>{(currentPage - 1) * pageSize + index + 1}</td><td><span className="offer-name">{offer.title}</span></td><td>{offer.exam}</td><td>{offer.plan}</td><td><strong>{offer.discount}% OFF</strong></td><td className="validity-cell">{formatDate(offer.startsOn)}{" \u2013 "}{formatDate(offer.endsOn)}</td><td><button aria-label={`Set ${offer.title} ${offer.status === "Active" ? "inactive" : "active"}`} className={`status-pill ${offer.status.toLowerCase()}`} onClick={() => setOffers((items) => items.map((item) => item.id === offer.id ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" } : item))} title="Click to change status" type="button"><span />{offer.status}</button></td><td><span className="coupon-code">{offer.coupon}</span></td><td><div className="row-actions"><button aria-label={`View ${offer.title}`} className="row-action view-action" onClick={() => setViewOffer(offer)} title="View details" type="button"><Eye size={16} /></button><button aria-label={`Edit ${offer.title}`} className="row-action edit-action" onClick={() => editOffer(offer)} title="Edit" type="button"><Pencil size={16} /></button><button aria-label={`Delete ${offer.title}`} className="row-action delete-action" onClick={() => deleteOffer(offer)} title="Delete" type="button"><Trash2 size={16} /></button></div></td></tr>)}{pageOffers.length === 0 && <tr><td className="empty-table" colSpan="9">No offers match your search.</td></tr>}</tbody></table></div>
          <div className="table-footer"><p>Showing {filteredOffers.length ? (currentPage - 1) * pageSize + 1 : 0} - {Math.min(currentPage * pageSize, filteredOffers.length)} of {filteredOffers.length} Offers</p>{pageCount > 1 && <div aria-label="Offer list pages" className="pagination"><button aria-label="Previous page" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)} type="button"><ArrowLeft size={15} /></button><span>{currentPage}</span><button aria-label="Next page" disabled={currentPage === pageCount} onClick={() => setCurrentPage((p) => p + 1)} type="button"><ArrowRight size={15} /></button></div>}</div>
        </section>
        <section aria-labelledby="possible-offers-title" className="possible-offers"><div className="possible-heading"><h2 id="possible-offers-title">Possible Offers</h2><button type="button" onClick={() => updateSearch("")}>View All</button></div><div className="offer-type-list">{ideas.map(([Icon, name, color]) => <article className={`offer-type ${color}`} key={name}><div className="offer-type-top"><span className="idea-icon"><Icon size={22} /></span><strong>{name}</strong></div><button onClick={() => { updateSearch(name === "FMGE" ? "FMGE" : name); }} type="button">Get Offer <ArrowRight size={13} /></button></article>)}</div></section>
      </main>
    </div>
    {isFormOpen && <OfferForm offer={formOffer} onClose={() => { setIsFormOpen(false); setFormOffer(null); }} onSave={saveOffer} />}
    {viewOffer && <OfferDetails offer={viewOffer} onClose={() => setViewOffer(null)} />}
  </div>;
}
