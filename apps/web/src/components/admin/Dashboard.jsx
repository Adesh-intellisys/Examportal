
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlanForm, blankPlan } from "./Subscription.jsx";
import {
  Users,
  CreditCard,
  IndianRupee,
  ShoppingBag,
  Settings,
  FileText,
  UserCheck,
  TrendingUp,
  Plus,
  TicketPercent,
  Send,
  BarChart3,
  Pencil,
  Trash2,
  Info,
   MoreVertical,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const parseDateValue = (value) => {
  const [year, month, day] = (value || "").split("-").map(Number);
  return year && month && day ? new Date(year, month - 1, day) : new Date();
};

const toDateValue = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function DashboardDatePicker({ value, onChange }) {
  const selectedDate = parseDateValue(value);
  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );
  const pickerRef = useRef(null);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!pickerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const monthLength = new Date(year, month + 1, 0).getDate();
  const monthLabel = visibleMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const days = Array.from({ length: 42 }, (_, index) => {
    const day = index - firstWeekday + 1;
    return day > 0 && day <= monthLength ? day : null;
  });
  const displayDate = `${String(selectedDate.getDate()).padStart(2, "0")}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${selectedDate.getFullYear()}`;

  const changeMonth = (offset) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };

  const chooseDate = (day) => {
    onChange(toDateValue(new Date(year, month, day)));
    setIsOpen(false);
  };

  const chooseToday = () => {
    const today = new Date();
    onChange(toDateValue(today));
    setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setIsOpen(false);
  };

  return (
    <div className="dashboardDate" ref={pickerRef}>
      <button
        type="button"
        className="dashboardDateTrigger"
        aria-label={`Choose dashboard date, selected ${displayDate}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span>{displayDate}</span>
        <CalendarDays size={18} aria-hidden="true" />
      </button>
      {isOpen && (
        <div className="dashboardCalendar" role="dialog" aria-label="Choose dashboard date">
          <div className="dashboardCalendarHeader">
            <button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}><ChevronLeft size={18} /></button>
            <strong>{monthLabel}</strong>
            <button type="button" aria-label="Next month" onClick={() => changeMonth(1)}><ChevronRight size={18} /></button>
          </div>
          <div className="dashboardCalendarGrid" role="grid" aria-label={monthLabel}>
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((weekday) => (
              <span className="dashboardCalendarWeekday" key={weekday} role="columnheader">{weekday}</span>
            ))}
            {days.map((day, index) => {
              const isSelected = day === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear();
              const today = new Date();
              const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              return day ? (
                <button
                  type="button"
                  key={`${year}-${month}-${day}`}
                  className={`dashboardCalendarDay${isSelected ? " is-selected" : ""}${isToday ? " is-today" : ""}`}
                  aria-label={`${monthLabel} ${day}${isSelected ? ", selected" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => chooseDate(day)}
                >{day}</button>
              ) : <span className="dashboardCalendarDay is-empty" key={`empty-${index}`} aria-hidden="true" />;
            })}
          </div>
          <div className="dashboardCalendarFooter">
            <span>{displayDate}</span>
            <button type="button" onClick={chooseToday}>Today</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =====================================================
   STATS
===================================================== */

const stats = [
  { title: "Total Users", value: "24,560", change: "↑ 12.5%", icon: Users, color: "purple" },
  { title: "Paid Subscriptions", value: "6,782", change: "↑ 18.3%", icon: CreditCard, color: "green" },
  { title: "Total Revenue", value: "₹12,45,780", change: "↑ 22.7%", icon: IndianRupee, color: "orange" },
  { title: "Total Orders", value: "8,961", change: "↑ 16.4%", icon: ShoppingBag, color: "blue" },
];
/* =====================================================
   INITIAL PLANS
===================================================== */

const initialPlans = [
  { id: 1, exam: "JEE", name: "JEE Monthly", duration: "1 Month", price: "499", active: true },
  { id: 2, exam: "NEET", name: "NEET Monthly", duration: "1 Month", price: "499", active: false },
  { id: 3, exam: "CET", name: "CET Monthly", duration: "1 Month", price: "399", active: true },
  { id: 4, exam: "FMGE", name: "FMGE Monthly", duration: "1 Month", price: "499", active: true },
];

const DASHBOARD_EXTRA_PLANS_KEY = "examportal_dashboard_extra_plans";

const readDashboardPlans = () => {
  if (typeof window === "undefined") return initialPlans;
  try {
    const saved = JSON.parse(window.localStorage.getItem(DASHBOARD_EXTRA_PLANS_KEY) || "[]");
    return Array.isArray(saved) ? [...initialPlans, ...saved] : initialPlans;
  } catch {
    return initialPlans;
  }
};

/* =====================================================
   SUBSCRIPTION DATA
===================================================== */

const subscriptionData = {
  Today: [
    { exam: "JEE", subscribers: "125", revenue: "₹28,500", graph: [20, 35, 28, 48, 42, 60] },
    { exam: "NEET", subscribers: "98", revenue: "₹19,600", graph: [18, 30, 25, 42, 38, 55] },
    { exam: "CET", subscribers: "65", revenue: "₹9,750", graph: [15, 25, 20, 35, 30, 45] },
    { exam: "FMGE", subscribers: "42", revenue: "₹10,500", graph: [12, 22, 18, 30, 26, 40] },
  ],

  Weekly: [
    { exam: "JEE", subscribers: "850", revenue: "₹1,95,000", graph: [30, 48, 42, 65, 58, 82] },
    { exam: "NEET", subscribers: "620", revenue: "₹1,24,000", graph: [25, 40, 38, 58, 52, 72] },
    { exam: "CET", subscribers: "410", revenue: "₹61,500", graph: [20, 35, 30, 52, 45, 65] },
    { exam: "FMGE", subscribers: "280", revenue: "₹70,000", graph: [22, 35, 30, 48, 42, 60] },
  ],

  "This Month": [
    { exam: "JEE", subscribers: "3,254", revenue: "₹7,45,300", graph: [45, 62, 48, 78, 68, 88] },
    { exam: "NEET", subscribers: "2,156", revenue: "₹3,25,600", graph: [35, 52, 42, 68, 58, 78] },
    { exam: "CET", subscribers: "1,372", revenue: "₹1,74,880", graph: [28, 45, 35, 58, 48, 70] },
    { exam: "FMGE", subscribers: "1,086", revenue: "₹2,15,400", graph: [25, 38, 32, 52, 45, 65] },
  ],

  "6 Months": [
    { exam: "JEE", subscribers: "8,420", revenue: "₹18,45,300", graph: [30, 48, 42, 65, 58, 82] },
    { exam: "NEET", subscribers: "6,180", revenue: "₹11,25,600", graph: [25, 40, 38, 58, 52, 72] },
    { exam: "CET", subscribers: "4,320", revenue: "₹7,74,880", graph: [20, 35, 30, 52, 45, 65] },
    { exam: "FMGE", subscribers: "3,240", revenue: "₹6,45,800", graph: [22, 35, 30, 48, 42, 60] },
  ],

  "1 Year": [
    { exam: "JEE", subscribers: "15,840", revenue: "₹35,45,300", graph: [25, 40, 38, 58, 52, 70] },
    { exam: "NEET", subscribers: "12,450", revenue: "₹24,25,600", graph: [20, 35, 32, 50, 45, 65] },
    { exam: "CET", subscribers: "8,760", revenue: "₹15,74,880", graph: [18, 30, 28, 45, 40, 58] },
    { exam: "FMGE", subscribers: "6,780", revenue: "₹13,25,600", graph: [20, 32, 28, 45, 40, 58] },
  ],
};

/* =====================================================
   REVENUE DATA
===================================================== */

const revenueData = {
  Today: {
    total: "₹68,350",
    segments: [
      { exam: "JEE", title: "JEE Subscriptions", value: "₹28,500", amount: 28500, color: "#005FCC" },
      { exam: "NEET", title: "NEET Subscriptions", value: "₹19,600", amount: 19600, color: "#008F72" },
      { exam: "CET", title: "CET Subscriptions", value: "₹9,750", amount: 9750, color: "#7357ff" },
      { exam: "FMGE", title: "FMGE Subscriptions", value: "₹10,500", amount: 10500, color: "#ff8a00" },
    ],
  },

  Weekly: {
    total: "₹4,50,500",
    segments: [
      { exam: "JEE", title: "JEE Subscriptions", value: "₹1,95,000", amount: 195000, color: "#005FCC" },
      { exam: "NEET", title: "NEET Subscriptions", value: "₹1,24,000", amount: 124000, color: "#008F72" },
      { exam: "CET", title: "CET Subscriptions", value: "₹61,500", amount: 61500, color: "#7357ff" },
      { exam: "FMGE", title: "FMGE Subscriptions", value: "₹70,000", amount: 70000, color: "#ff8a00" },
    ],
  },

  "This Month": {
    total: "₹14,61,180",
    segments: [
      { exam: "JEE", title: "JEE Subscriptions", value: "₹7,45,300", amount: 745300, color: "#005FCC" },
      { exam: "NEET", title: "NEET Subscriptions", value: "₹3,25,600", amount: 325600, color: "#008F72" },
      { exam: "CET", title: "CET Subscriptions", value: "₹1,74,880", amount: 174880, color: "#7357ff" },
      { exam: "FMGE", title: "FMGE Subscriptions", value: "₹2,15,400", amount: 215400, color: "#ff8a00" },
    ],
  },

  "6 Months": {
    total: "₹43,91,580",
    segments: [
      { exam: "JEE", title: "JEE Subscriptions", value: "₹18,45,300", amount: 1845300, color: "#005FCC" },
      { exam: "NEET", title: "NEET Subscriptions", value: "₹11,25,600", amount: 1125600, color: "#008F72" },
      { exam: "CET", title: "CET Subscriptions", value: "₹7,74,880", amount: 774880, color: "#7357ff" },
      { exam: "FMGE", title: "FMGE Subscriptions", value: "₹6,45,800", amount: 645800, color: "#ff8a00" },
    ],
  },

  "1 Year": {
    total: "₹88,71,380",
    segments: [
      { exam: "JEE", title: "JEE Subscriptions", value: "₹35,45,300", amount: 3545300, color: "#005FCC" },
      { exam: "NEET", title: "NEET Subscriptions", value: "₹24,25,600", amount: 2425600, color: "#008F72" },
      { exam: "CET", title: "CET Subscriptions", value: "₹15,74,880", amount: 1574880, color: "#7357ff" },
      { exam: "FMGE", title: "FMGE Subscriptions", value: "₹13,25,600", amount: 1325600, color: "#ff8a00" },
    ],
  },
};

/* =====================================================
   ORDERS
===================================================== */

const orders = [
  { id: "ORD-78291", user: "Rahul Verma", exam: "JEE", plan: "JEE 1 Year", amount: "₹3,999" },
  { id: "ORD-78290", user: "Ananya Singh", exam: "NEET", plan: "NEET 6 Months", amount: "₹2,299" },
  { id: "ORD-78289", user: "Vikram Patil", exam: "CET", plan: "CET Monthly", amount: "₹399" },
  { id: "ORD-78288", user: "Sneha Reddy", exam: "JEE", plan: "JEE 6 Months", amount: "₹2,499" },
  { id: "ORD-78287", user: "Arjun Mehta", exam: "NEET", plan: "NEET 1 Year", amount: "₹3,699" },
];

/* =====================================================
   DASHBOARD
===================================================== */

export default function Dashboard() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState("2024-05-25");
  const [plans, setPlans] = useState(readDashboardPlans);
  const [editingPlan, setEditingPlan] = useState(null);
  const [addingPlan, setAddingPlan] = useState(false);
  const [savingNewPlan, setSavingNewPlan] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showAllPlans, setShowAllPlans] = useState(false);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [subscriptionPeriod, setSubscriptionPeriod] = useState("This Month");
  const [revenuePeriod, setRevenuePeriod] = useState("This Month");

  const handleAddPlan = () => {
    setAddingPlan(true);
  };

  const handleCreatePlan = (plan) => {
    setSavingNewPlan(true);
    try {
      const savedPlan = { ...plan, id: Date.now() };
      const dashboardPlan = {
        id: savedPlan.id,
        exam: savedPlan.exams[0] || "JEE",
        name: savedPlan.name,
        duration: savedPlan.period === "year" ? "1 Year" : savedPlan.period === "month" ? "1 Month" : "One time",
        price: String(savedPlan.price),
        active: savedPlan.active,
      };

      const storedPlans = JSON.parse(window.localStorage.getItem("examportal_admin_plans") || "[]");
      const extraDashboardPlans = JSON.parse(window.localStorage.getItem(DASHBOARD_EXTRA_PLANS_KEY) || "[]");
      window.localStorage.setItem("examportal_admin_plans", JSON.stringify([
        ...(Array.isArray(storedPlans) ? storedPlans : []),
        savedPlan,
      ]));
      window.localStorage.setItem(DASHBOARD_EXTRA_PLANS_KEY, JSON.stringify([
        ...(Array.isArray(extraDashboardPlans) ? extraDashboardPlans : []),
        dashboardPlan,
      ]));
      setPlans((current) => [...current, dashboardPlan]);
      setAddingPlan(false);
    } catch (error) {
      window.alert("Could not save the plan. Please try again.");
    } finally {
      setSavingNewPlan(false);
    }
  };

  // Selected data with fallback
  const selectedRevenue =
    revenueData[revenuePeriod] || revenueData["This Month"];

  const selectedSubscription =
    subscriptionData[subscriptionPeriod] || subscriptionData["This Month"];

  /* DELETE PLAN */

  const handleDelete = (id) => {
    const plan = plans.find((item) => item.id === id);

    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${plan?.name}"?`
    );

    if (!confirmDelete) return;

    setPlans((prevPlans) =>
      prevPlans.filter((item) => item.id !== id)
    );
  };

  /* TOGGLE STATUS */

  const handleToggleStatus = (id) => {
    setPlans((prevPlans) =>
      prevPlans.map((plan) =>
        plan.id === id
          ? { ...plan, active: !plan.active }
          : plan
      )
    );
  };

  /* EDIT PLAN */

  const handleEdit = (plan) => {
    setEditingPlan({ ...plan });
  };

  /* SAVE PLAN */

  const handleSavePlan = () => {
    if (!editingPlan) return;

    if (
      !editingPlan.name.trim() ||
      !editingPlan.duration.trim() ||
      !editingPlan.price.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (editingPlan.id == null) {
      setPlans((prevPlans) => [...prevPlans, { ...editingPlan, id: Date.now() }]);
    } else {
      setPlans((prevPlans) =>
        prevPlans.map((plan) => plan.id === editingPlan.id ? editingPlan : plan)
      );
    }

    setEditingPlan(null);
  };
  
  const [showPolicyModal, setShowPolicyModal] = useState(false);

const [examPolicy, setExamPolicy] = useState({
  freeExamEnabled: true,
  freeExamsPerStudent: 1,
  eligibleExams: ["JEE", "NEET", "CET", "FMGE"],
  requireSubscription: true,
  paymentRequired: true,
  active: true,
});

const [tempPolicy, setTempPolicy] = useState(null);

const examOptions = ["JEE", "NEET", "CET", "FMGE"];

const handlePolicyEdit = () => {
  setTempPolicy({ ...examPolicy });
  setShowPolicyModal(true);
};

const handleExamSelection = (exam) => {
  setTempPolicy((prev) => ({
    ...prev,
    eligibleExams: prev.eligibleExams.includes(exam)
      ? prev.eligibleExams.filter((item) => item !== exam)
      : [...prev.eligibleExams, exam],
  }));
};

const handleSavePolicy = () => {
  if (!tempPolicy) return;

  if (
    tempPolicy.freeExamEnabled &&
    tempPolicy.eligibleExams.length === 0
  ) {
    alert("Please select at least one eligible exam.");
    return;
  }

  if (
    tempPolicy.freeExamEnabled &&
    (!Number.isInteger(Number(tempPolicy.freeExamsPerStudent)) ||
      Number(tempPolicy.freeExamsPerStudent) < 1 ||
      Number(tempPolicy.freeExamsPerStudent) > 10)
  ) {
    alert("Free exam limit must be between 1 and 10.");
    return;
  }

  setExamPolicy({
    ...tempPolicy,
    freeExamsPerStudent: Number(tempPolicy.freeExamsPerStudent),
  });

  setShowPolicyModal(false);
  setTempPolicy(null);
};

  return (
    <>
      {/* PAGE HEADING */}

      <div className="dashboardHeading">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome back, Admin! Here's what's happening with your platform.
          </p>
        </div>

        <DashboardDatePicker value={selectedDate} onChange={setSelectedDate} />
      </div>

      {/* STAT CARDS */}

      <div className="statsGrid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="statCard" key={stat.title}>
              <div className={`statIcon ${stat.color}`}>
                <Icon size={22} strokeWidth={2} />
              </div>

              <div className="statContent">
                <span className="statTitle">{stat.title}</span>
                <strong>{stat.value}</strong>
                <small>
                  <b>{stat.change}</b> vs last week
                </small>
              </div>
            </div>
          );
        })}
      </div>

      {/* FIRST ROW */}

      <div className="dashboardTopGrid">
        {/* EXAM ACCESS POLICY */}

        <section className="panel accessPanel">
          <div className="panelHeader">
            <h3>Exam Access Policy</h3>

            <button
  className="outlineButton"
  onClick={handlePolicyEdit}
>
  <Settings size={16} strokeWidth={2} />
  Manage Policy
</button>
          </div>

          <div className="policyInfo">
  <Info size={18} strokeWidth={2} />

  <div>
    <strong>
      {examPolicy.freeExamEnabled
        ? `Each new user gets ${examPolicy.freeExamsPerStudent} free exam(s).`
        : "Free exam access is currently disabled."}
    </strong>

    <p>
      {examPolicy.requireSubscription
        ? "Users must purchase a subscription to access additional exams."
        : "Subscription is not mandatory for additional exam access."}
    </p>
  </div>
</div>
          <div className="policyCards">
            <div className="policyCard">
              <div className="policyCardIcon purple">
                <FileText size={20} strokeWidth={2} />
              </div>
              <div>
                <span>Free Exam Allowed</span>
                <strong>
  {examPolicy.freeExamEnabled
    ? examPolicy.freeExamsPerStudent
    : "0"}
</strong>
                <small>Per New User</small>
              </div>
            </div>

            <div className="policyCard">
              <div className="policyCardIcon green">
                <UserCheck size={20} strokeWidth={2} />
              </div>
              <div>
                <span>Users Availing Free Exam</span>
                <strong>19,842</strong>
                <small>This Month</small>
              </div>
            </div>

            <div className="policyCard">
              <div className="policyCardIcon orange">
                <TrendingUp size={20} strokeWidth={2} />
              </div>
              <div>
                <span>Conversions to Paid</span>
                <strong>3,421</strong>
                <small>This Month (17.2%)</small>
              </div>
            </div>
          </div>
        </section>

        {/* REVENUE OVERVIEW */}

        <section className="panel revenuePanel">
          <div className="panelHeader">
            <h3>Revenue Overview</h3>

            <select
              value={revenuePeriod}
              onChange={(e) => setRevenuePeriod(e.target.value)}
              className="revenuePeriodSelect"
            >
              <option value="Today">Today</option>
              <option value="Weekly">Weekly</option>
              <option value="This Month">This Month</option>
              <option value="6 Months">6 Months</option>
              <option value="1 Year">1 Year</option>
            </select>
          </div>

          <div className="revenueContent">
            <RevenueDonut data={selectedRevenue} />

            <div className="revenueLegend">
              {selectedRevenue.segments.map((item) => {
                const total = selectedRevenue.segments.reduce(
                  (sum, segment) => sum + segment.amount,
                  0
                );

                const percentage =
                  ((item.amount / total) * 100).toFixed(1) + "%";

                return (
                  <div className="dynamicRevenueLegend" key={item.exam}>
                    <span
                      className="dynamicLegendDot"
                      style={{ backgroundColor: item.color }}
                    />

                    <div className="dynamicLegendInfo">
                      <strong>{item.title}</strong>
                      <span>{item.value}</span>
                    </div>

                    <b>{percentage}</b>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* SECOND ROW */}

      <div className="dashboardBottomGrid">
        <div className="dashboardBottomLeft">
          {/* SUBSCRIPTION PLANS */}

          <section className="panel plansPanel">
            <div className="panelHeader">
              <h3>Exam Subscription Plans</h3>

              <button type="button" className="outlineButton" onClick={handleAddPlan}>
                <Plus size={16} strokeWidth={2} />
                Add Plan
              </button>
            </div>

            <div className="tableWrapper">
              <table className="plansTable">
                <thead>
                  <tr>
                    <th>Exam</th>
                    <th>Plan Name</th>
                    <th>Duration</th>
                    <th>Price (₹)</th>
                    
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {plans.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="emptyPlans">
                        No subscription plans available.
                      </td>
                    </tr>
                  ) : (
                    (showAllPlans ? plans : plans.slice(0, 7)).map((plan) => (
                      <tr key={plan.id}>
                        <td>
                          <span className={`examBadge ${plan.exam.toLowerCase()}`}>
                            {plan.exam}
                          </span>
                        </td>

                        <td>{plan.name}</td>
                        <td>{plan.duration}</td>
                        <td>{plan.price}</td>
                        

                        <td className="statusCell">
                          <button
                            type="button"
                            className={`statusToggle ${
                              plan.active ? "active" : "inactive"
                            }`}
                            onClick={() => handleToggleStatus(plan.id)}
                            aria-label={
                              plan.active ? "Deactivate plan" : "Activate plan"
                            }
                          >
                            <span />
                          </button>
                        </td>

                       <td className="actionsCell">
  <div className="actionMenuWrapper">

    <button
      type="button"
      className="threeDotButton"
      aria-label={`Actions for ${plan.name}`}
      aria-expanded={openMenuId === plan.id}
      onClick={() =>
        setOpenMenuId(
          openMenuId === plan.id ? null : plan.id
        )
      }
      title="More Actions"
    >
      <MoreVertical size={21} />
    </button>

    {openMenuId === plan.id && (
      <div className="planActionDropdown" role="group" aria-label={`${plan.name} actions`}>

        <button
          type="button"
          className="planActionOption"
          onClick={() => {
            handleEdit(plan);
            setOpenMenuId(null);
          }}
        >
          <Pencil size={15} />
          <span>Edit</span>
        </button>

        <button
          type="button"
          className="planActionOption planActionDelete"
          onClick={() => {
            setOpenMenuId(null);
            handleDelete(plan.id);
          }}
        >
          <Trash2 size={15} />
          <span>Delete</span>
        </button>

      </div>
    )}

  </div>
</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {plans.length > 7 && (
  <button
    type="button"
    className="viewPlans"
    onClick={() => setShowAllPlans((prev) => !prev)}
  >
    {showAllPlans ? "Show Less" : "View All Plans"}
  </button>
)}
          </section>

        </div>

        {/* RIGHT COLUMN */}

        <div className="dashboardBottomRight">
          {/* SUBSCRIPTION SUMMARY */}

          <section className="panel summaryPanel">
            <div className="panelHeader">
              <h3>Subscription Summary</h3>

              <select
                value={subscriptionPeriod}
                onChange={(e) => setSubscriptionPeriod(e.target.value)}
                className="summarySelect"
              >
                <option value="Today">Today</option>
                <option value="Weekly">Weekly</option>
                <option value="This Month">This Month</option>
                <option value="6 Months">6 Months</option>
                <option value="1 Year">1 Year</option>
              </select>
            </div>

            <div className="subscriptionList">
              {selectedSubscription.map((item) => (
                <div className="subscriptionRow" key={item.exam}>
                  <span className={`examBadge summaryBadge ${item.exam.toLowerCase()}`}>
                    {item.exam}
                  </span>

                  <div className="subscriptionName">
                    <strong>{item.exam} Subscriptions</strong>
                    <b>{item.subscribers}</b>
                    <small>Subscribers</small>
                  </div>

                  <div className="subscriptionRevenue">
                    <strong>{item.revenue}</strong>
                    <small>Revenue</small>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </div>

      {/* FULL-WIDTH ORDERS AVOID AN EMPTY COLUMN BESIDE THE TABLE */}
      <section className="panel ordersPanel dashboardOrdersPanel">
        <div className="panelHeader">
          <h3>Recent Orders</h3>
          <button
            type="button"
            className="viewAllButton"
            onClick={() => setShowAllOrders((showAll) => !showAll)}
            aria-expanded={showAllOrders}
          >
            {showAllOrders ? "Show recent orders" : "View all orders"}
            <span aria-hidden="true">{showAllOrders ? "↑" : "→"}</span>
          </button>
        </div>

        <div className="tableWrapper">
          <table className="ordersTable">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>User</th>
                <th>Exam</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {(showAllOrders ? orders : orders.slice(0, 3)).map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.user}</td>
                  <td>{order.exam}</td>
                  <td>{order.plan}</td>
                  <td>{order.amount}</td>
                  <td><span className="paidBadge">Paid</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel quickSection">
        <h3>Quick Actions</h3>
        <div className="quickActions">
          <QuickAction className="purpleAction" icon={FileText} title="Add Exam" onClick={() => navigate("/admin/exams")} />
          <QuickAction className="greenAction" icon={Plus} title="Create Plan" onClick={() => navigate("/admin/subscriptions")} />
          <QuickAction className="orangeAction" icon={TicketPercent} title="Manage Coupons" onClick={() => navigate("/admin/coupons")} />
          <QuickAction className="blueAction" icon={Send} title="Send Notification" onClick={() => navigate("/admin/notifications")} />
          <QuickAction className="purpleAction" icon={BarChart3} title="View Reports" onClick={() => navigate("/admin/reports")} />
        </div>
      </section>

{/* =====================================================
    EXAM ACCESS POLICY MODAL
===================================================== */}

{showPolicyModal && tempPolicy && (
  <div
    className="modalOverlay"
    onClick={() => setShowPolicyModal(false)}
  >
    <div
      className="editModal policyModal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="modalHeader">
        <div>
          <h3>Manage Exam Access Policy</h3>
          <p>Configure free exam access and subscription rules.</p>
        </div>

        <button
          type="button"
          className="modalClose"
          onClick={() => setShowPolicyModal(false)}
        >
          ×
        </button>
      </div>

      <div className="modalForm">

        {/* POLICY STATUS */}

        <div className="formGroup">
          <label>Policy Status</label>

          <div className="statusControl">
            <button
              type="button"
              className={`statusToggle ${
                tempPolicy.active ? "active" : "inactive"
              }`}
              onClick={() =>
                setTempPolicy({
                  ...tempPolicy,
                  active: !tempPolicy.active,
                })
              }
            >
              <span />
            </button>

            <span className={
              tempPolicy.active ? "activeText" : "inactiveText"
            }>
              {tempPolicy.active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        {/* FREE EXAM ACCESS */}

        <div className="formGroup">
          <label>Allow Free Exam Access</label>

          <div className="statusControl">
            <button
              type="button"
              className={`statusToggle ${
                tempPolicy.freeExamEnabled ? "active" : "inactive"
              }`}
              onClick={() =>
                setTempPolicy({
                  ...tempPolicy,
                  freeExamEnabled: !tempPolicy.freeExamEnabled,
                })
              }
            >
              <span />
            </button>

            <span>
              {tempPolicy.freeExamEnabled ? "Enabled" : "Disabled"}
            </span>
          </div>
        </div>

        {/* FREE EXAM LIMIT */}

        {tempPolicy.freeExamEnabled && (
          <div className="formGroup">
            <label>Free Exams Per Student</label>

            <input
              type="number"
              min="1"
              max="10"
              value={tempPolicy.freeExamsPerStudent}
              onChange={(e) =>
                setTempPolicy({
                  ...tempPolicy,
                  freeExamsPerStudent: Math.max(
                    1,
                    Math.min(10, Number(e.target.value))
                  ),
                })
              }
            />

            <small>Number of free exams allowed for each student.</small>
          </div>
        )}

        {/* ELIGIBLE EXAMS */}

        <div className="formGroup">
          <label>Eligible Exams</label>

          <div className="policyExamOptions">
            {examOptions.map((exam) => (
              <label className="policyCheckbox" key={exam}>
                <input
                  type="checkbox"
                  checked={tempPolicy.eligibleExams.includes(exam)}
                  disabled={!tempPolicy.freeExamEnabled}
                  onChange={() => handleExamSelection(exam)}
                />

                <span>{exam}</span>
              </label>
            ))}
          </div>

          <small>Select exams eligible for free access.</small>
        </div>

        {/* SUBSCRIPTION RULE */}

        <div className="formGroup">
          <label>Require Subscription After Free Exam</label>

          <div className="statusControl">
            <button
              type="button"
              className={`statusToggle ${
                tempPolicy.requireSubscription ? "active" : "inactive"
              }`}
              onClick={() =>
                setTempPolicy({
                  ...tempPolicy,
                  requireSubscription: !tempPolicy.requireSubscription,
                })
              }
            >
              <span />
            </button>

            <span>
              {tempPolicy.requireSubscription ? "Required" : "Not Required"}
            </span>
          </div>
        </div>

        {/* PAYMENT RULE */}

        <div className="formGroup">
          <label>Payment Required For Paid Exams</label>

          <div className="statusControl">
            <button
              type="button"
              className={`statusToggle ${
                tempPolicy.paymentRequired ? "active" : "inactive"
              }`}
              onClick={() =>
                setTempPolicy({
                  ...tempPolicy,
                  paymentRequired: !tempPolicy.paymentRequired,
                })
              }
            >
              <span />
            </button>

            <span>
              {tempPolicy.paymentRequired ? "Enabled" : "Disabled"}
            </span>
          </div>
        </div>

      </div>

      {/* MODAL ACTIONS */}

      <div className="modalActions">
        <button
          type="button"
          className="cancelButton"
          onClick={() => setShowPolicyModal(false)}
        >
          Cancel
        </button>

        <button
          type="button"
          className="saveButton"
          onClick={handleSavePolicy}
        >
          Save Changes
        </button>
      </div>

    </div>
  </div>
)}


      {addingPlan && (
        <PlanForm
          plan={blankPlan()}
          onSave={handleCreatePlan}
          onClose={() => setAddingPlan(false)}
          saving={savingNewPlan}
        />
      )}

      {/* EDIT MODAL */}

      {editingPlan && (
        <div
          className="modalOverlay"
          onClick={() => setEditingPlan(null)}
        >
          <div
            className="editModal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modalHeader">
              <div>
                <h3>{editingPlan.id == null ? "Add Subscription Plan" : "Edit Subscription Plan"}</h3>
                <p>{editingPlan.id == null ? "Enter the new plan details below." : "Update plan details below."}</p>
              </div>

              <button
                type="button"
                className="modalClose"
                onClick={() => setEditingPlan(null)}
              >
                ×
              </button>
            </div>

            <div className="modalForm">
              <div className="formGroup">
                <label>Exam</label>
                <select
                  value={editingPlan.exam}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      exam: e.target.value,
                    })
                  }
                >
                  <option value="JEE">JEE</option>
                  <option value="NEET">NEET</option>
                  <option value="CET">CET</option>
                  <option value="FMGE">FMGE</option>
                </select>
              </div>

              <div className="formGroup">
                <label>Plan Name</label>
                <input
                  type="text"
                  value={editingPlan.name}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      name: e.target.value,
                    })
                  }
                />
              </div>

              <div className="formGroup">
                <label>Duration</label>
                <input
                  type="text"
                  value={editingPlan.duration}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      duration: e.target.value,
                    })
                  }
                />
              </div>

              <div className="formGroup">
                <label>Price (₹)</label>
                <input
                  type="text"
                  value={editingPlan.price}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      price: e.target.value,
                    })
                  }
                />
              </div>

              <div className="formGroup">
                <label>Status</label>

                <div className="statusControl">
                  <button
                    type="button"
                    className={`statusToggle ${
                      editingPlan.active ? "active" : "inactive"
                    }`}
                    onClick={() =>
                      setEditingPlan({
                        ...editingPlan,
                        active: !editingPlan.active,
                      })
                    }
                  >
                    <span />
                  </button>

                  <span className={editingPlan.active ? "activeText" : "inactiveText"}>
                    {editingPlan.active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>

            <div className="modalActions">
              <button
                type="button"
                className="cancelButton"
                onClick={() => setEditingPlan(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="saveButton"
                onClick={handleSavePlan}
              >
                {editingPlan.id == null ? "Add Plan" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* =====================================================
   DYNAMIC REVENUE DONUT
===================================================== */

function RevenueDonut({ data }) {
  const size = 150;
  const center = size / 2;
  const radius = 52;
  const strokeWidth = 23;
  const circumference = 2 * Math.PI * radius;

  const total = data.segments.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  let currentOffset = 0;

  return (
    <div className="dynamicDonutWrapper">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="dynamicDonutSvg"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#eef1f5"
          strokeWidth={strokeWidth}
        />

        {data.segments.map((item) => {
          const percentage = item.amount / total;
          const segmentLength = circumference * percentage;
          const dashOffset = -currentOffset;

          currentOffset += segmentLength;

          return (
            <circle
              key={item.exam}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
              transform={`rotate(-90 ${center} ${center})`}
              className="donutSegment"
            />
          );
        })}
      </svg>

      <div className="dynamicDonutCenter">
        <strong>{data.total}</strong>
        <span>Total Revenue</span>
      </div>
    </div>
  );
}

/* =====================================================
   REVENUE LEGEND
===================================================== */

function RevenueLegend({ color, title, value, percent }) {
  return (
    <div className="revenueLegendItem">
      <span className={`legendDot ${color}`} />

      <div>
        <strong>{title}</strong>

        <div className="legendValues">
          <span>{value}</span>
          <span>{percent}</span>
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   MINI GRAPH
===================================================== */

function MiniGraph({ data, exam }) {
  const width = 90;
  const height = 45;
  const padding = 4;

  const min = Math.min(...data);
  const max = Math.max(...data);

  const points = data
    .map((value, index) => {
      const x =
        padding +
        (index * (width - padding * 2)) / (data.length - 1);

      const y =
        height -
        padding -
        ((value - min) / (max - min || 1)) *
          (height - padding * 2);

      return `${x},${y}`;
    })
    .join(" ");

  const graphColor =
    exam === "JEE"
      ? "#1683ff"
      : exam === "NEET"
      ? "#00b894"
      : exam === "CET"
      ? "#7357ff"
      : "#ff8a00";

  return (
    <div className="activeMiniGraph">
      <svg
        width="90"
        height="45"
        viewBox="0 0 90 45"
        className="miniGraphSvg"
      >
        <polygon
          points={`4,41 ${points} 86,41`}
          fill={graphColor}
          opacity="0.08"
        />

        <polyline
          points={points}
          fill="none"
          stroke={graphColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="graphLine"
        />

        {data.map((value, index) => {
          const x =
            padding +
            (index * (width - padding * 2)) / (data.length - 1);

          const y =
            height -
            padding -
            ((value - min) / (max - min || 1)) *
              (height - padding * 2);

          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="2.5"
              fill={graphColor}
              className="graphPoint"
              style={{ animationDelay: `${index * 0.1}s` }}
            />
          );
        })}
      </svg>
    </div>
  );
}

/* =====================================================
   QUICK ACTION
===================================================== */

function QuickAction({ className, icon: Icon, title, onClick }) {
  return (
    <button type="button" className={`quickAction ${className}`} onClick={onClick}>
      <span>
        <Icon size={20} strokeWidth={2} />
      </span>

      <strong>{title}</strong>
    </button>
  );
}
