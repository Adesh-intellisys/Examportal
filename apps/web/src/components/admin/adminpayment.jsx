import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import "../../styles/adminpayment.css";
import AdminCoupons from "./admincoupons.jsx";

const initialOrders = [
  { id: "ORD-2026-001", student: "Aarav Sharma", email: "aarav@example.com", exam: "FMGE Mock Test", amount: 1499, date: "27 Oct 2026", time: "10:45 AM", method: "UPI", transaction: "TXN829104", status: "CAPTURED", subscription: "Active" },
  { id: "ORD-2026-002", student: "Priya Patel", email: "priya@example.com", exam: "NEET PG Premium", amount: 2499, date: "27 Oct 2026", time: "09:20 AM", method: "Card", transaction: "TXN829105", status: "PENDING", subscription: "Not activated" },
  { id: "ORD-2026-003", student: "Rahul Verma", email: "rahul@example.com", exam: "FMGE Test Series", amount: 999, date: "26 Oct 2026", time: "11:30 AM", method: "Net Banking", transaction: "TXN829106", status: "FAILED", subscription: "Not activated" },
  { id: "ORD-2026-004", student: "Sneha Kulkarni", email: "sneha@example.com", exam: "NEET PG Premium", amount: 2499, date: "26 Oct 2026", time: "05:15 PM", method: "UPI", transaction: "TXN829107", status: "CAPTURED", subscription: "Active" },
  { id: "ORD-2026-005", student: "Kabir Singh", email: "kabir@example.com", exam: "FMGE Mock Test", amount: 1499, date: "25 Oct 2026", time: "02:20 PM", method: "Card", transaction: "TXN829108", status: "REFUND_PENDING", subscription: "Under review" },
  { id: "ORD-2026-006", student: "Ananya Rao", email: "ananya@example.com", exam: "FMGE Test Series", amount: 999, date: "25 Oct 2026", time: "01:10 PM", method: "UPI", transaction: "TXN829109", status: "REFUNDED", subscription: "Inactive" },
  { id: "ORD-2026-007", student: "Ishaan Mehta", email: "ishaan@example.com", exam: "NEET PG Premium", amount: 2499, date: "24 Oct 2026", time: "04:40 PM", method: "Card", transaction: "TXN829110", status: "AUTHORIZED", subscription: "Not activated" },
  { id: "ORD-2026-008", student: "Meera Nair", email: "meera@example.com", exam: "FMGE Mock Test", amount: 1499, date: "24 Oct 2026", time: "12:05 PM", method: "Net Banking", transaction: "TXN829111", status: "CAPTURED", subscription: "Active" },
  { id: "ORD-2026-009", student: "Arjun Desai", email: "arjun@example.com", exam: "NEET PG Premium", amount: 2499, date: "23 Oct 2026", time: "03:35 PM", method: "UPI", transaction: "TXN829112", status: "PENDING", subscription: "Not activated" },
  { id: "ORD-2026-010", student: "Diya Iyer", email: "diya@example.com", exam: "FMGE Test Series", amount: 999, date: "23 Oct 2026", time: "10:10 AM", method: "Card", transaction: "TXN829113", status: "FAILED", subscription: "Not activated" },
  { id: "ORD-2026-011", student: "Vivaan Gupta", email: "vivaan@example.com", exam: "NEET PG Premium", amount: 2499, date: "03 Dec 2026", time: "11:25 AM", method: "UPI", transaction: "TXN829114", status: "CAPTURED", subscription: "Active" },
  { id: "ORD-2026-012", student: "Riya Malhotra", email: "riya@example.com", exam: "FMGE Mock Test", amount: 1499, date: "03 Dec 2026", time: "10:15 AM", method: "Card", transaction: "TXN829115", status: "PENDING", subscription: "Not activated" },
  { id: "ORD-2026-013", student: "Aditya Joshi", email: "aditya@example.com", exam: "FMGE Test Series", amount: 999, date: "02 Dec 2026", time: "06:40 PM", method: "Net Banking", transaction: "TXN829116", status: "CAPTURED", subscription: "Active" },
  { id: "ORD-2026-014", student: "Saanvi Kapoor", email: "saanvi@example.com", exam: "FMGE Mock Test", amount: 1499, date: "02 Dec 2026", time: "03:05 PM", method: "UPI", transaction: "TXN829117", status: "REFUND_PENDING", subscription: "Under review" },
  { id: "ORD-2026-015", student: "Krish Reddy", email: "krish@example.com", exam: "NEET PG Premium", amount: 2499, date: "01 Dec 2026", time: "09:50 AM", method: "Card", transaction: "TXN829118", status: "FAILED", subscription: "Not activated" },
];

const statusLabels = {
  CREATED: "Pending",
  PENDING: "Pending",
  AUTHORIZED: "Pending",
  CAPTURED: "Paid",
  FAILED: "Failed",
  CANCELLED: "Failed",
  REFUND_PENDING: "Pending",
  PARTIALLY_REFUNDED: "Refunded",
  REFUNDED: "Refunded",
};

const pendingStatuses = ["CREATED", "PENDING", "AUTHORIZED", "REFUND_PENDING"];
const failedStatuses = ["FAILED", "CANCELLED"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const TRANSACTIONS_PER_PAGE = 5;

const navItems = [
  ["\u25A6", "Dashboard"],
  ["\u2659", "Users"],
  ["\u25A4", "Exams"],
  ["\u25C7", "Subscriptions"],
  ["\u25F7", "Free Exam Policy"],
  ["%", "Coupons"],
  ["\u25A5", "Reports"],
  ["\u25A3", "Payments"],
  ["\u2667", "Notifications"],
];

function formatMoney(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function parseOrderDate(dateText) {
  const [day, month, year] = String(dateText).split(" ");

  const date = new Date(
    Date.UTC(Number(year), months.indexOf(month), Number(day))
  );

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid transaction date: ${dateText}`);
  }

  return date;
}

function formatFullDate(dateText) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseOrderDate(dateText));
}

function getPageMeta(activeNav) {
  if (activeNav === "Coupons") {
    return {
      section: "Finance",
      title: "Coupons",
      documentTitle: "Coupons",
    };
  }

  return {
    section: "Finance",
    title: "Payments",
    documentTitle: "Payments Management",
  };
}

function monthRangeLabel(value) {
  if (!value) return "All dates";

  const [year, month] = value.split("-").map(Number);

  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const monthLabel = new Intl.DateTimeFormat("en-GB", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));

  return `01 ${monthLabel} ${year} \u2013 ${lastDay} ${monthLabel} ${year}`;
}

function isInSelectedMonth(order, selectedMonth) {
  if (!selectedMonth) return true;

  const [year, month] = selectedMonth.split("-").map(Number);
  const date = parseOrderDate(order.date);

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month
  );
}

const PAYMENT_DATE_RANGES = ["Today", "This Week", "This Month", "This Year"];

function getPaymentRangeBounds(range, now = new Date()) {
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const start = new Date(today);
  const end = new Date(today);

  if (range === "This Week") {
    const daysSinceMonday = (today.getUTCDay() + 6) % 7;
    start.setUTCDate(today.getUTCDate() - daysSinceMonday);
    end.setUTCDate(start.getUTCDate() + 6);
  } else if (range === "This Month") {
    start.setUTCDate(1);
    end.setUTCMonth(today.getUTCMonth() + 1, 0);
  } else if (range === "This Year") {
    start.setUTCMonth(0, 1);
    end.setUTCMonth(11, 31);
  }

  return { start, end };
}

function isInPaymentRange(order, range) {
  const date = parseOrderDate(order.date);
  const { start, end } = getPaymentRangeBounds(range);
  return date >= start && date <= end;
}

function paymentRangeLabel(range) {
  const { start, end } = getPaymentRangeBounds(range);
  const format = (date) => new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
  }).format(date);
  if (range === "Today") return `Today · ${format(start)}`;
  if (range === "This Week") return `${format(start)} – ${format(end)}`;
  if (range === "This Month") return monthRangeLabel(`${start.getUTCFullYear()}-${String(start.getUTCMonth() + 1).padStart(2, "0")}`);
  return `${format(start)} – ${format(end)}`;
}

function getTransactionTimestamp(order) {
  const date = parseOrderDate(order.date);

  const [clock, meridiem] = order.time.split(" ");
  const [rawHours, minutes] = clock.split(":").map(Number);

  const hours = (rawHours % 12) + (meridiem === "PM" ? 12 : 0);

  date.setUTCHours(hours, minutes);

  return date.getTime();
}

const initialMonth = (() => {
  const latest = initialOrders.reduce((latestOrder, order) =>
    getTransactionTimestamp(order) > getTransactionTimestamp(latestOrder)
      ? order
      : latestOrder
  );
  const date = parseOrderDate(latest.date);

  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
})();

function compareTransactions(left, right, sortKey) {
  if (sortKey === "amount") {
    return left.amount - right.amount;
  }

  if (sortKey === "date") {
    return (
      getTransactionTimestamp(left) -
      getTransactionTimestamp(right)
    );
  }

  const leftValue =
    sortKey === "status"
      ? statusLabels[left.status]
      : left[sortKey];

  const rightValue =
    sortKey === "status"
      ? statusLabels[right.status]
      : right[sortKey];

  return String(leftValue).localeCompare(
    String(rightValue),
    undefined,
    {
      numeric: true,
      sensitivity: "base",
    }
  );
}

function StatusBadge({ status }) {
  const label = statusLabels[status] || status;
  const variant = label.toLowerCase();

  return (
    <span className={`pm-status-badge pm-status-${variant}`}>
      <span className="pm-status-dot" />
      {label}
    </span>
  );
}

function Modal({
  onClose,
  labelledBy,
  children,
  alert = false,
  className = "",
}) {
  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousBodyOverflow; };
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`transaction-modal ${className}`.trim()}
        role={alert ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        {children}
      </section>
    </div>
  );
}

function PaymentTrendChart({ orders, period, selectedMonth, dateRange }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  useEffect(() => {
    setHoveredPoint(null);
  }, [orders, period, selectedMonth, dateRange]);

  const pointsByKey = new Map();

  const captured = orders.filter(
    (order) => order.status === "CAPTURED"
  );

  captured.forEach((order) => {
    const date = parseOrderDate(order.date);

    let key;
    let label;
    let sortValue;

    if (period === "Day" || period === "Week") {
      key = date.toISOString().slice(0, 10);
      label = `${months[date.getUTCMonth()]} ${date.getUTCDate()}`;
      sortValue = date.getTime();
    } else if (period === "Month") {
      const week = Math.ceil(date.getUTCDate() / 7);

      key = String(week);
      label = `Week ${week}`;
      sortValue = week;
    } else {
      key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
      label = months[date.getUTCMonth()];
      sortValue = date.getUTCMonth();
    }

    const point = pointsByKey.get(key) || {
      key,
      label,
      sortValue,
      amount: 0,
      payments: [],
    };

    point.amount += order.amount;
    point.payments.push(order);

    pointsByKey.set(key, point);
  });

  if (!pointsByKey.size) {
    return (
      <div className="pm-chart-empty">
        No captured sample payments for this month.
      </div>
    );
  }

  let points = [...pointsByKey.values()].sort(
    (left, right) => left.sortValue - right.sortValue
  );

  const [selectedYear, selectedMonthNumber] = (
    selectedMonth || ""
  )
    .split("-")
    .map(Number);

  const chartYear =
    selectedYear ||
    parseOrderDate(orders[0].date).getUTCFullYear();

  if (period === "Week" && dateRange === "This Week") {
    const { start } = getPaymentRangeBounds(dateRange);
    points = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + index);
      const key = date.toISOString().slice(0, 10);
      return pointsByKey.get(key) || {
        key,
        label: `${months[date.getUTCMonth()]} ${date.getUTCDate()}`,
        sortValue: date.getTime(),
        amount: 0,
        payments: [],
      };
    });
  } else if (period === "Day" && dateRange === "Today") {
    const { start } = getPaymentRangeBounds(dateRange);
    const key = start.toISOString().slice(0, 10);
    points = [pointsByKey.get(key) || {
      key,
      label: `${months[start.getUTCMonth()]} ${start.getUTCDate()}`,
      sortValue: start.getTime(),
      amount: 0,
      payments: [],
    }];
  } else if ((period === "Day" || period === "Week") && selectedMonth) {
    const monthLastDay = new Date(
      Date.UTC(selectedYear, selectedMonthNumber, 0)
    ).getUTCDate();

    const intervalLength =
      period === "Week" ? 7 : monthLastDay;

    const firstDay =
      period === "Week" ? monthLastDay - 6 : 1;

    points = Array.from(
      { length: intervalLength },
      (_, index) => {
        const date = new Date(
          Date.UTC(
            selectedYear,
            selectedMonthNumber - 1,
            firstDay + index
          )
        );

        const key = date.toISOString().slice(0, 10);

        return (
          pointsByKey.get(key) || {
            key,
            label: `${months[date.getUTCMonth()]} ${date.getUTCDate()}`,
            sortValue: date.getTime(),
            amount: 0,
            payments: [],
          }
        );
      }
    );
  } else if (period === "Week") {
    const endDate = new Date(
      Math.max(...points.map((point) => point.sortValue))
    );

    points = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(
        Date.UTC(
          endDate.getUTCFullYear(),
          endDate.getUTCMonth(),
          endDate.getUTCDate() - 6 + index
        )
      );

      const key = date.toISOString().slice(0, 10);

      return (
        pointsByKey.get(key) || {
          key,
          label: `${months[date.getUTCMonth()]} ${date.getUTCDate()}`,
          sortValue: date.getTime(),
          amount: 0,
          payments: [],
        }
      );
    });
  } else if (period === "Month") {
    points = Array.from({ length: 5 }, (_, index) =>
      pointsByKey.get(String(index + 1)) || {
        key: String(index + 1),
        label: `Week ${index + 1}`,
        sortValue: index + 1,
        amount: 0,
        payments: [],
      }
    );
  } else if (period === "Year") {
    points = Array.from({ length: 12 }, (_, monthIndex) =>
      pointsByKey.get(`${chartYear}-${monthIndex}`) || {
        key: `${chartYear}-${monthIndex}`,
        label: months[monthIndex],
        sortValue: monthIndex,
        amount: 0,
        payments: [],
      }
    );
  }

  const chartWidth = 680;
  const chartHeight = 228;
  const left = 86;
  const right = 646;
  const top = 18;
  const bottom = 174;

  const maxAmount = Math.max(
    ...points.map((point) => point.amount),
    1
  );

  const coordinates = points.map((point, index) => ({
    ...point,
    x:
      points.length === 1
        ? (left + right) / 2
        : left +
          (index * (right - left)) / (points.length - 1),
    y:
      bottom -
      (point.amount / maxAmount) * (bottom - top),
  }));

  const line = coordinates
    .map(({ x, y }) => `${x},${y}`)
    .join(" ");

  const area = coordinates.length
    ? `${left},${bottom} ${line} ${right},${bottom}`
    : "";

  const labelIndexes = new Set(
    coordinates.length <= 5
      ? coordinates.map((_, index) => index)
      : [
          0,
          Math.round((coordinates.length - 1) / 3),
          Math.round((coordinates.length - 1) * 2 / 3),
          coordinates.length - 1,
        ]
  );

  return (
    <div
      className="pm-chart-canvas"
      onPointerLeave={() => setHoveredPoint(null)}
    >
      <svg
        className="pm-trend-svg"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Captured payment amounts by ${period.toLowerCase()}`}
      >
        <defs>
          <linearGradient
            id="pm-chart-fill"
            x1="0"
            x2="0"
            y1="0"
            y2="1"
          >
            <stop
              offset="0%"
              stopColor="#7956f6"
              stopOpacity=".22"
            />
            <stop
              offset="100%"
              stopColor="#7956f6"
              stopOpacity=".01"
            />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3].map((lineIndex) => {
          const y =
            top + (lineIndex * (bottom - top)) / 3;

          return (
            <line
              key={lineIndex}
              x1={left}
              x2={right}
              y1={y}
              y2={y}
              className="pm-chart-gridline"
            />
          );
        })}

        <polygon
          points={area}
          fill="url(#pm-chart-fill)"
        />

        {coordinates.length > 1 && (
          <polyline
            points={line}
            className="pm-chart-line"
          />
        )}

        {coordinates.map((point) => (
          <circle
            key={point.key}
            cx={point.x}
            cy={point.y}
            r={
              hoveredPoint?.key === point.key
                ? "7"
                : "5"
            }
            className="pm-chart-point"
            tabIndex={point.payments.length ? 0 : -1}
            role="img"
            aria-label={`${point.label}: ${formatMoney(
              point.amount
            )} from ${point.payments.length} captured transactions`}
            aria-describedby={
              hoveredPoint?.key === point.key
                ? "pm-chart-tooltip"
                : undefined
            }
            onPointerEnter={() => setHoveredPoint(point)}
            onFocus={() => setHoveredPoint(point)}
            onBlur={() => setHoveredPoint(null)}
            onClick={() => setHoveredPoint(point)}
          />
        ))}

        {[0, 1, 2, 3].map((lineIndex) => {
          const y =
            top + (lineIndex * (bottom - top)) / 3;

          const amount = Math.round(
            maxAmount * (1 - lineIndex / 3)
          );

          const amountLabel =
            amount >= 1000
              ? `\u20B9${(
                  amount / 1000
                ).toFixed(amount >= 10000 ? 0 : 1)}k`
              : formatMoney(amount).replace(".00", "");

          return (
            <text
              key={lineIndex}
              x="76"
              y={y + 5}
              textAnchor="end"
              className="pm-chart-y-label"
            >
              {amountLabel}
            </text>
          );
        })}

        {coordinates.map(
          (point, index) =>
            labelIndexes.has(index) && (
              <text
                key={`label-${point.key}`}
                x={point.x}
                y="211"
                textAnchor="middle"
                className="pm-chart-x-label"
              >
                {point.label}
              </text>
            )
        )}
      </svg>

      {hoveredPoint && (
        <div
          id="pm-chart-tooltip"
          className={`pm-chart-tooltip${
            hoveredPoint.y < 76
              ? " pm-chart-tooltip-below"
              : ""
          }`}
          role="tooltip"
          style={{
            left: `${Math.min(
              84,
              Math.max(
                16,
                (hoveredPoint.x / chartWidth) * 100
              )
            )}%`,
            top: `${Math.min(
              86,
              Math.max(
                12,
                (hoveredPoint.y / chartHeight) * 100
              )
            )}%`,
          }}
        >
          <strong>
            {hoveredPoint.label} {"\u00B7"}{" "}
            {formatMoney(hoveredPoint.amount)}
          </strong>

          {hoveredPoint.payments.length ? (
            <ul>
              {hoveredPoint.payments.map((payment) => (
                <li key={payment.transaction}>
                  <span>
                    {formatFullDate(payment.date)} {"\u00B7"}{" "}
                    {payment.time}
                  </span>
                  <b>{formatMoney(payment.amount)}</b>
                </li>
              ))}
            </ul>
          ) : (
            <span className="pm-tooltip-empty">
              No captured payments in this interval.
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function downloadInvoiceRegister(orders) {
  if (!orders.length) return false;

  const headers = [
    "Transaction ID",
    "Order ID",
    "Student",
    "Exam",
    "Amount (INR)",
    "Payment Method",
    "Payment Status",
    "Date & Time",
  ];

  const escapeCsv = (value) =>
    `"${String(value ?? "").replaceAll('"', '""')}"`;

  const rows = orders.map((order) => [
    order.transaction,
    order.id,
    order.student,
    order.exam,
    order.amount,
    order.method,
    statusLabels[order.status] || order.status,
    `${order.date} ${order.time}`,
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n");

  const url = URL.createObjectURL(
    new Blob([csv], {
      type: "text/csv;charset=utf-8",
    })
  );

  const link = document.createElement("a");

  link.href = url;
  link.download = "examprep-payment-register-sample.csv";
  link.click();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return true;
}

export default function AdminOrdersPayments({ initialNav = "Payments" } = {}) {
  const [orders, setOrders] = useState(initialOrders);
  const [activeNav, setActiveNav] = useState(initialNav);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [selectedMonth, setSelectedMonth] =
    useState(initialMonth);
  const [dateRange, setDateRange] = useState("This Month");

  const [trendPeriod, setTrendPeriod] = useState("Day");
  const [statusPeriod, setStatusPeriod] = useState("Monthly");
  const [statusPeriodOpen, setStatusPeriodOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [examFilter, setExamFilter] = useState("ALL");

  const [allTransactionsOpen, setAllTransactionsOpen] =
    useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState("date");
  const [sortDirection, setSortDirection] = useState("desc");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderToEdit, setOrderToEdit] = useState(null);
  const [orderToDelete, setOrderToDelete] = useState(null);

  const [editForm, setEditForm] = useState({});
  const [reviewedTransactions, setReviewedTransactions] =
    useState([]);

  const [toast, setToast] = useState(null);

  const tableRef = useRef(null);
  const toastTimer = useRef(null);
  const statusPeriodRef = useRef(null);

  useEffect(() => {
    if (!statusPeriodOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!statusPeriodRef.current?.contains(event.target)) setStatusPeriodOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setStatusPeriodOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [statusPeriodOpen]);

  const pageMeta = getPageMeta(activeNav);

  useEffect(() => {
    document.title = `ExamPrep | ${pageMeta.documentTitle}`;
  }, [pageMeta.documentTitle]);

  useEffect(
    () => () => window.clearTimeout(toastTimer.current),
    []
  );

  function notify(message, type = "success") {
    window.clearTimeout(toastTimer.current);

    setToast({ message, type });

    toastTimer.current = window.setTimeout(
      () => setToast(null),
      4000
    );
  }

  const monthOrders = useMemo(
    () => orders.filter((order) => isInPaymentRange(order, dateRange)),
    [orders, dateRange]
  );

  const availableMethods = useMemo(
    () =>
      [...new Set(orders.map((order) => order.method))].sort(),
    [orders]
  );

  const availableExams = ["NEET", "CET", "FMGE", "JEE"];

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return monthOrders.filter((order) => {
      const searchable = [
        order.transaction,
        order.id,
        order.student,
        order.email,
        order.exam,
        order.amount,
        order.method,
        statusLabels[order.status],
        order.date,
        order.time,
      ];

      const matchesSearch =
        !query ||
        searchable.some((value) =>
          String(value).toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "PAID" &&
          order.status === "CAPTURED") ||
        (statusFilter === "PENDING" &&
          pendingStatuses.includes(order.status)) ||
        (statusFilter === "FAILED" &&
          failedStatuses.includes(order.status));

      return (
        matchesSearch &&
        matchesStatus &&
        (methodFilter === "ALL" ||
          methodFilter === order.method) &&
        (examFilter === "ALL" ||
          examFilter === order.exam)
      );
    });
  }, [
    monthOrders,
    search,
    statusFilter,
    methodFilter,
    examFilter,
  ]);

  const sortedOrders = useMemo(() => {
    const direction = sortDirection === "asc" ? 1 : -1;

    return [...filteredOrders].sort(
      (left, right) =>
        compareTransactions(left, right, sortKey) *
        direction
    );
  }, [filteredOrders, sortDirection, sortKey]);

  const pageCount = Math.max(
    1,
    Math.ceil(sortedOrders.length / TRANSACTIONS_PER_PAGE)
  );

  const displayedPage = Math.min(currentPage, pageCount);

  const visibleOrders = sortedOrders.slice(
    (displayedPage - 1) * TRANSACTIONS_PER_PAGE,
    displayedPage * TRANSACTIONS_PER_PAGE
  );

  const trendOrders = useMemo(() => {
    if (trendPeriod !== "Week" || dateRange === "This Week") return monthOrders;

    const capturedOrders = monthOrders.filter(
      (order) => order.status === "CAPTURED"
    );

    if (!capturedOrders.length) return [];

    let weekEnd;

    if (selectedMonth) {
      const [year, month] = selectedMonth
        .split("-")
        .map(Number);

      weekEnd = Date.UTC(year, month, 0);
    } else {
      weekEnd = Math.max(
        ...capturedOrders.map((order) =>
          parseOrderDate(order.date).getTime()
        )
      );
    }

    const weekStart =
      weekEnd - 6 * 24 * 60 * 60 * 1000;

    return monthOrders.filter((order) => {
      const orderDate = parseOrderDate(order.date).getTime();

      return (
        orderDate >= weekStart &&
        orderDate <= weekEnd
      );
    });
  }, [monthOrders, selectedMonth, trendPeriod, dateRange]);

  const paidTotal = trendOrders
    .filter((order) => order.status === "CAPTURED")
    .reduce((sum, order) => sum + order.amount, 0);

  const paymentTotals = useMemo(() => {
    const paidOrders = monthOrders.filter(
      (order) => order.status === "CAPTURED"
    );
    const pendingOrders = monthOrders.filter(
      (order) => pendingStatuses.includes(order.status)
    );
    const failedOrders = monthOrders.filter(
      (order) => failedStatuses.includes(order.status)
    );

    return {
      total: monthOrders.reduce((sum, order) => sum + order.amount, 0),
      paid: paidOrders.reduce((sum, order) => sum + order.amount, 0),
      pending: pendingOrders.reduce((sum, order) => sum + order.amount, 0),
      failed: failedOrders.reduce((sum, order) => sum + order.amount, 0),
      paidCount: paidOrders.length,
      pendingCount: pendingOrders.length,
      failedCount: failedOrders.length,
    };
  }, [monthOrders]);

  const statusOrders = useMemo(() => {
    if (!orders.length) return [];
    const latestDate = orders.reduce((latest, order) => {
      const orderDate = parseOrderDate(order.date);
      return orderDate > latest ? orderDate : latest;
    }, parseOrderDate(orders[0].date));

    return orders.filter((order) => {
      const orderDate = parseOrderDate(order.date);
      if (statusPeriod === "Monthly") {
        return orderDate.getUTCFullYear() === latestDate.getUTCFullYear() &&
          orderDate.getUTCMonth() === latestDate.getUTCMonth();
      }
      if (statusPeriod === "Weekly") {
        const weekStart = new Date(latestDate);
        weekStart.setUTCDate(weekStart.getUTCDate() - 6);
        return orderDate >= weekStart && orderDate <= latestDate;
      }
      return orderDate.getUTCFullYear() === latestDate.getUTCFullYear();
    });
  }, [orders, statusPeriod]);

  const statusPercentages = useMemo(() => {
    const count = statusOrders.length;
    if (!count) return { paid: 0, pending: 0, failed: 0 };

    const paidCount = statusOrders.filter((order) => order.status === "CAPTURED").length;
    const pendingCount = statusOrders.filter((order) => pendingStatuses.includes(order.status)).length;
    const paid = Math.round((paidCount / count) * 100);
    const pending = Math.round((pendingCount / count) * 100);

    return {
      paid,
      pending,
      failed: 100 - paid - pending,
    };
  }, [statusOrders]);

  // Reset all filters and restore the current month.
  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setMethodFilter("ALL");
    setExamFilter("ALL");
    setSelectedMonth(initialMonth);
    setDateRange("This Month");
    setCurrentPage(1);
    setSortKey("date");
    setSortDirection("desc");
  }

  function focusTransactions() {
    tableRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function downloadRegister(rows = sortedOrders) {
    if (!downloadInvoiceRegister(rows)) {
      notify(
        "There are no sample transactions to download.",
        "error"
      );
      return;
    }

    notify(
      "Sample payment register downloaded. Invoice PDFs are not connected."
    );
  }

  function openAllTransactions() {
    setAllTransactionsOpen(true);
  }

  function changeSort(column) {
    if (sortKey === column) {
      setSortDirection((current) =>
        current === "asc" ? "desc" : "asc"
      );
    } else {
      setSortKey(column);
      setSortDirection(
        column === "date" ? "desc" : "asc"
      );
    }

    setCurrentPage(1);
  }

  function markReviewed(order) {
    setReviewedTransactions((current) =>
      current.includes(order.transaction)
        ? current
        : [...current, order.transaction]
    );

    notify(`${order.transaction} marked as reviewed.`);
  }

  function saveOrder(event) {
    event.preventDefault();

    const amount = Number(editForm.amount);

    if (
      !editForm.student?.trim() ||
      !editForm.exam?.trim() ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      notify(
        "Enter a student, exam, and valid non-negative amount.",
        "error"
      );
      return;
    }

    setOrders((current) =>
      current.map((order) =>
        order.id === orderToEdit.id
          ? {
              ...order,
              ...editForm,
              student: editForm.student.trim(),
              exam: editForm.exam.trim(),
              amount,
            }
          : order
      )
    );

    setOrderToEdit(null);

    notify("Sample transaction updated.");
  }

  function confirmDeleteOrder() {
    if (!orderToDelete) return;

    setOrders((current) =>
      current.filter(
        (order) => order.id !== orderToDelete.id
      )
    );

    setReviewedTransactions((current) =>
      current.filter(
        (transaction) =>
          transaction !== orderToDelete.transaction
      )
    );

    setOrderToDelete(null);
    setCurrentPage(1);

    notify("Sample transaction removed.");
  }

  const selectedIsReviewed =
    selectedOrder &&
    reviewedTransactions.includes(selectedOrder.transaction);

  return (
    <div className="admin-shell payment-management-shell">
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar${
          sidebarOpen ? " sidebar-open" : ""
        }`}
      >
        <div className="brand">
          <div className="brand-mark">E</div>

          <div>
            <strong>ExamPrep</strong>
            <span>ADMIN PORTAL</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            {"\u00D7"}
          </button>
        </div>

        <div className="nav-caption">MAIN MENU</div>

        <nav className="admin-nav">
          {navItems.map(([icon, label]) => (
            <button
              key={label}
              className={`nav-item${
                activeNav === label ? " nav-active" : ""
              }`}
              onClick={() => {
                setActiveNav(label);
                setSidebarOpen(false);
              }}
            >
              <span className="nav-icon" aria-hidden="true">
                {icon}
              </span>

              <span>{label}</span>

              {label === activeNav && (
                <span className="nav-active-mark" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon">{"\u265A"}</div>
            <strong>ExamPrep Pro</strong>
            <p>Smarter Exam Management</p>
          </div>

          <div className="admin-profile">
            <div className="avatar">A</div>

            <div className="profile-copy">
              <strong>Admin</strong>
              <span>Super Admin</span>
            </div>

            <span aria-hidden="true">{"\u2304"}</span>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              {"\u2630"}
            </button>

            <div className="breadcrumb">
              <span className="pm-home-icon" aria-hidden="true">
                {"\u25C6"}
              </span>

              Admin <span>/</span> {pageMeta.section}{" "}
              <span>/</span>{" "}
              <strong>{pageMeta.title}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <span className="secure-label">
              <span /> Secure admin session
            </span>

            <button
              className="icon-button notification-button"
              aria-label="Notifications"
              onClick={() =>
                notify(
                  "Notifications are not connected in this sample portal.",
                  "error"
                )
              }
            >
              {"\u2667"}<i />
            </button>

            <div className="topbar-avatar">AD</div>
          </div>
        </header>

        <div className="page-content">
          {activeNav === "Coupons" ? (
            <AdminCoupons />
          ) : (
            <div className="payment-management-page">
              <section className="pm-heading">
                <div
                  className="pm-heading-icon"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24">
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2"
                    />
                    <path d="M3 9h18M7 14h3" />
                  </svg>
                </div>

                <div className="pm-heading-copy">
                  <h1>Payments Management</h1>
                  <p>
                    Track and manage all payments, verify
                    transactions and monitor payment activity.
                  </p>
                </div>

                <label className="pm-date-range">
                  <span
                    className="pm-calendar-icon"
                    aria-hidden="true"
                  >
                    <CalendarDays size={16} />
                  </span>

                  <span>{paymentRangeLabel(dateRange)}</span>

                  <select
                    aria-label="Select payment date range"
                    className="pm-range-select"
                    value={dateRange}
                    onChange={(event) => {
                      setDateRange(event.target.value);
                      setTrendPeriod(({ Today: "Day", "This Week": "Week", "This Month": "Month", "This Year": "Year" })[event.target.value]);
                      setCurrentPage(1);
                    }}
                  >
                    {PAYMENT_DATE_RANGES.map((range) => <option key={range} value={range}>{range}</option>)}
                  </select>

                  <span className="pm-date-chevron" aria-hidden="true"><ChevronDown size={15} /></span>
                </label>
              </section>

              <section
                className="pm-summary-grid"
                aria-label="Payment summary"
              >
                {[
                  {
                    variant: "blue",
                    label: "Total Payments",
                    value: formatMoney(paymentTotals.total),
                    icon: "\u25A3",
                    note: `${monthOrders.length} transactions`,
                  },
                  {
                    variant: "green",
                    label: "Successful Payments",
                    value: formatMoney(paymentTotals.paid),
                    icon: "\u2713",
                    note: `${paymentTotals.paidCount} captured`,
                  },
                  {
                    variant: "orange",
                    label: "Pending Payments",
                    value: formatMoney(paymentTotals.pending),
                    icon: "\u25F7",
                    note: `${paymentTotals.pendingCount} awaiting`,
                  },
                  {
                    variant: "red",
                    label: "Failed Payments",
                    value: formatMoney(paymentTotals.failed),
                    icon: "\u00D7",
                    note: `${paymentTotals.failedCount} unsuccessful`,
                  },
                ].map((card) => (
                  <article
                    className={`pm-summary-card pm-summary-${card.variant}`}
                    key={card.label}
                  >
                    <span
                      className="pm-summary-icon"
                      aria-hidden="true"
                    >
                      {card.icon}
                    </span>

                    <div className="pm-summary-copy">
                      <h2>{card.label}</h2>
                      <strong>{card.value}</strong>
                      <span className="pm-summary-note">
                        {card.note}
                      </span>
                    </div>
                  </article>
                ))}
              </section>

              <section
                className="pm-analytics-grid"
                aria-label="Payment analytics"
              >
                <article className="pm-panel pm-trends-panel">
                  <div className="pm-panel-heading">
                    <h2>
                      <span
                        className="pm-panel-icon"
                        aria-hidden="true"
                      >
                        {"\u25A5"}
                      </span>
                      Payment Trends
                    </h2>

                    <div
                      className="pm-period-switch"
                      role="group"
                      aria-label="Payment trend period"
                    >
                      {["Day", "Week", "Month", "Year"].map(
                        (period) => (
                          <button
                            key={period}
                            type="button"
                            className={
                              trendPeriod === period
                                ? "pm-period-active"
                                : ""
                            }
                            aria-pressed={
                              trendPeriod === period
                            }
                            onClick={() =>
                              setTrendPeriod(period)
                            }
                          >
                            {period}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="pm-trend-chart">
                    <PaymentTrendChart
                      orders={trendOrders}
                      period={trendPeriod}
                      selectedMonth={selectedMonth}
                      dateRange={dateRange}
                    />
                  </div>

                  <div className="pm-chart-caption">
                    <span className="pm-chart-legend">
                      <i aria-hidden="true" />
                      Captured payments {"\u00B7"}{" "}
                      {trendPeriod.toLowerCase()} view
                    </span>

                    <strong>
                      {formatMoney(paidTotal)} captured
                    </strong>
                  </div>
                </article>

                <article className="pm-panel pm-status-panel">
                  <div className="pm-panel-heading">
                    <h2>
                      <span
                        className="pm-panel-icon"
                        aria-hidden="true"
                      >
                        {"\u2B1F"}
                      </span>
                      Payment Status
                    </h2>
                    <div className="pm-status-period-wrap" ref={statusPeriodRef}>
                      <button
                        type="button"
                        className="pm-status-period"
                        aria-label="Payment status period"
                        aria-haspopup="listbox"
                        aria-expanded={statusPeriodOpen}
                        onClick={() => setStatusPeriodOpen((open) => !open)}
                      >
                        <span>{statusPeriod}</span>
                        <ChevronDown size={14} aria-hidden="true" />
                      </button>
                      {statusPeriodOpen && (
                        <div className="pm-status-period-menu" role="listbox" aria-label="Payment status period">
                          {["Monthly", "Weekly", "Yearly"].map((period) => (
                            <button
                              type="button"
                              role="option"
                              aria-selected={statusPeriod === period}
                              className={statusPeriod === period ? "is-selected" : ""}
                              key={period}
                              onClick={() => {
                                setStatusPeriod(period);
                                setStatusPeriodOpen(false);
                              }}
                            >
                              {period}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pm-status-content">
                    <div
                      className="pm-donut"
                      role="img"
                      aria-label={`Payment status: Paid ${statusPercentages.paid}%, Pending ${statusPercentages.pending}%, Failed ${statusPercentages.failed}%`}
                      style={{
                        "--pm-paid-end": `${statusPercentages.paid}%`,
                        "--pm-pending-end":
                          `${statusPercentages.paid + statusPercentages.pending}%`,
                      }}
                    >
                      <div>
                        <strong>100%</strong>
                        <span>Payments</span>
                      </div>
                    </div>

                    <ul className="pm-status-legend">
                      <li>
                        <span className="pm-legend-dot pm-dot-paid" />
                        <span>Paid</span>
                        <strong>{statusPercentages.paid}%</strong>
                      </li>

                      <li>
                        <span className="pm-legend-dot pm-dot-pending" />
                        <span>Pending</span>
                        <strong>{statusPercentages.pending}%</strong>
                      </li>

                      <li>
                        <span className="pm-legend-dot pm-dot-failed" />
                        <span>Failed</span>
                        <strong>{statusPercentages.failed}%</strong>
                      </li>
                    </ul>
                  </div>
                </article>

                <article className="pm-panel pm-quick-panel">
                  <div className="pm-panel-heading">
                    <h2>
                      <span
                        className="pm-panel-icon"
                        aria-hidden="true"
                      >
                        {"\u2725"}
                      </span>
                      Quick Actions
                    </h2>
                  </div>

                  <div className="pm-quick-actions">
                    <button
                      type="button"
                      className="pm-quick-action"
                      onClick={() => {
                        setStatusFilter("PENDING");
                        setCurrentPage(1);
                        focusTransactions();

                        const pendingOrder = monthOrders.find(
                          (order) =>
                            pendingStatuses.includes(order.status)
                        );

                        if (pendingOrder) {
                          setSelectedOrder(pendingOrder);

                          notify(
                            "Reviewing a pending sample transaction. Confirm its status with your provider."
                          );
                        } else {
                          notify(
                            "No pending transactions are available in this date range.",
                            "error"
                          );
                        }
                      }}
                    >
                      <span className="pm-quick-icon pm-quick-verify">
                        {"\u2713"}
                      </span>

                      <span>
                        <strong>Verify Payment</strong>
                        <small>Check payment status</small>
                      </span>

                      <b aria-hidden="true">{"\u203A"}</b>
                    </button>

                    <button
                      type="button"
                      className="pm-quick-action"
                      onClick={openAllTransactions}
                    >
                      <span className="pm-quick-icon pm-quick-list">
                        {"\u2637"}
                      </span>

                      <span>
                        <strong>View Transactions</strong>
                        <small>Browse all transactions</small>
                      </span>

                      <b aria-hidden="true">{"\u203A"}</b>
                    </button>

                    <button
                      type="button"
                      className="pm-quick-action"
                      onClick={() => downloadRegister(monthOrders)}
                    >
                      <span className="pm-quick-icon pm-quick-download">
                        {"\u2193"}
                      </span>

                      <span>
                        <strong>Download Invoices</strong>
                        <small>Get payment register CSV</small>
                      </span>

                      <b aria-hidden="true">{"\u203A"}</b>
                    </button>
                  </div>
                </article>
              </section>

              <section
                className="pm-transactions-panel"
                ref={tableRef}
              >
                <div className="pm-transactions-heading">
                  <h2>
                    <span
                      className="pm-panel-icon"
                      aria-hidden="true"
                    >
                      {"\u25A3"}
                    </span>
                    Payment Transactions
                  </h2>

                  <div className="pm-table-controls">
                    <label className="pm-search">
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <circle cx="8.8" cy="8.8" r="5.6" />
                        <path d="m13 13 4 4" />
                      </svg>

                      <input
                        type="search"
                        value={search}
                        onChange={(event) => {
                          setSearch(event.target.value);
                          setCurrentPage(1);
                        }}
                        placeholder="Search by Transaction ID, Order ID, or Student..."
                        aria-label="Search payments"
                      />
                    </label>

                    <label className="pm-select-wrap">
                      <span className="sr-only">
                        Payment status
                      </span>

                      <select
                        value={statusFilter}
                        onChange={(event) => {
                          setStatusFilter(event.target.value);
                          setCurrentPage(1);
                        }}
                      >
                        <option value="ALL">All Status</option>
                        <option value="PAID">Paid</option>
                        <option value="PENDING">Pending</option>
                        <option value="FAILED">Failed</option>
                      </select>
                    </label>

                    <label className="pm-select-wrap">
                      <span className="sr-only">
                        Payment method
                      </span>

                      <select
                        value={methodFilter}
                        onChange={(event) => {
                          setMethodFilter(event.target.value);
                          setCurrentPage(1);
                        }}
                      >
                        <option value="ALL">All Methods</option>

                        {availableMethods.map((method) => (
                          <option key={method} value={method}>
                            {method}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="pm-select-wrap">
                      <span className="sr-only">Exam</span>

                      <select
                        value={examFilter}
                        onChange={(event) => {
                          setExamFilter(event.target.value);
                          setCurrentPage(1);
                        }}
                      >
                        <option value="ALL">All Exams</option>

                        {availableExams.map((exam) => (
                          <option key={exam} value={exam}>
                            {exam}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="button"
                      className="pm-view-all"
                      onClick={openAllTransactions}
                    >
                      View All <span aria-hidden="true">{"\u2192"}</span>
                    </button>

                    <button
                      type="button"
                      className="pm-reset"
                      onClick={resetFilters}
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="pm-data-note" role="note">
                  Sample UI transactions for layout and interaction
                  testing only. These are not verified payment records.
                </div>

                <div
                  className="pm-table-scroll"
                  role="region"
                  aria-label="Payment transactions table"
                  tabIndex="0"
                >
                  <table className="pm-table">
                    <thead>
                      <tr>
                        <th>#</th>

                        {[
                          ["transaction", "Transaction ID"],
                          ["id", "Order ID"],
                          ["student", "Student"],
                          ["exam", "Exam"],
                          ["amount", "Amount"],
                          ["method", "Payment Method"],
                          ["status", "Payment Status"],
                          ["date", "Date & Time"],
                        ].map(([column, label]) => (
                          <th
                            key={column}
                            aria-sort={
                              sortKey === column
                                ? sortDirection === "asc"
                                  ? "ascending"
                                  : "descending"
                                : "none"
                            }
                          >
                            <button
                              type="button"
                              className="pm-sort-button"
                              onClick={() => changeSort(column)}
                            >
                              {label}

                              <span aria-hidden="true">
                                {sortKey === column
                                  ? sortDirection === "asc"
                                    ? "\u2191"
                                    : "\u2193"
                                  : "\u2195"}
                              </span>
                            </button>
                          </th>
                        ))}

                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleOrders.map((order, index) => (
                        <tr key={order.id}>
                          <td>
                            {(displayedPage - 1) *
                              TRANSACTIONS_PER_PAGE +
                              index +
                              1}
                          </td>

                          <td>
                            <button
                              className="pm-text-link"
                              onClick={() =>
                                setSelectedOrder(order)
                              }
                            >
                              {order.transaction}
                            </button>
                          </td>

                          <td>
                            <span className="pm-order-id">
                              {order.id}
                            </span>
                          </td>

                          <td>
                            <strong className="pm-student-name">
                              {order.student}
                            </strong>
                          </td>

                          <td>{order.exam}</td>

                          <td>
                            <strong className="pm-amount">
                              {formatMoney(order.amount)}
                            </strong>
                          </td>

                          <td>{order.method}</td>

                          <td>
                            <StatusBadge status={order.status} />
                          </td>

                          <td>
                            <span className="pm-date-cell">
                              {formatFullDate(order.date)},{" "}
                              {order.time}
                            </span>
                          </td>

                          <td>
                            <div className="pm-row-actions">
                              <button
                                className="pm-action-view"
                                type="button"
                                onClick={() =>
                                  setSelectedOrder(order)
                                }
                                aria-label={`View ${order.transaction}`}
                                title="View transaction"
                              >
                                <svg
                                  viewBox="0 0 20 20"
                                  aria-hidden="true"
                                >
                                  <path d="M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5Z" />
                                  <circle
                                    cx="10"
                                    cy="10"
                                    r="2"
                                  />
                                </svg>
                              </button>

                              <button
                                className="pm-action-download"
                                type="button"
                                onClick={() =>
                                  downloadRegister([order])
                                }
                                aria-label={`Download register row for ${order.transaction}`}
                                title="Download payment register row"
                              >
                                <svg
                                  viewBox="0 0 20 20"
                                  aria-hidden="true"
                                >
                                  <path d="M10 2.5v10m-4-4 4 4 4-4M4 14.5v3h12v-3" />
                                </svg>
                              </button>

                              <details className="pm-more-menu">
                                <summary
                                  className="pm-action-more"
                                  aria-label={`More actions for ${order.transaction}`}
                                  title="More actions"
                                >
                                  {"\u22EE"}
                                </summary>

                                <div>
                                  <button
                                    className="pm-edit-action"
                                    type="button"
                                    onClick={() => {
                                      setOrderToEdit(order);
                                      setEditForm({ ...order });
                                    }}
                                  >
                                    Edit sample record
                                  </button>

                                  <button
                                    type="button"
                                    className="pm-delete-action"
                                    onClick={() =>
                                      setOrderToDelete(order)
                                    }
                                  >
                                    Remove sample record
                                  </button>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {sortedOrders.length === 0 && (
                        <tr>
                          <td
                            colSpan="10"
                            className="pm-empty-row"
                          >
                            No transactions match these filters.
                            Try changing your search or filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="pm-table-footer">
                  <span>
                    Showing{" "}
                    {sortedOrders.length
                      ? (displayedPage - 1) *
                          TRANSACTIONS_PER_PAGE +
                        1
                      : 0}
                    {"\u2013"}
                    {Math.min(
                      displayedPage * TRANSACTIONS_PER_PAGE,
                      sortedOrders.length
                    )}{" "}
                    of {sortedOrders.length} sample transactions
                  </span>

                  <div className="pm-table-footer-actions">
                    {pageCount > 1 && (
                      <nav
                        className="pm-pagination"
                        aria-label="Transaction pages"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setCurrentPage(displayedPage - 1)
                          }
                          disabled={displayedPage === 1}
                          aria-label="Previous transaction page"
                        >
                          {"\u2039"}
                        </button>

                        <span>
                          Page {displayedPage} of {pageCount}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setCurrentPage(displayedPage + 1)
                          }
                          disabled={displayedPage === pageCount}
                          aria-label="Next transaction page"
                        >
                          {"\u203A"}
                        </button>
                      </nav>
                    )}

                    <span>
                      View and download actions use local sample
                      data only.
                    </span>
                  </div>
                </div>
              </section>

              <footer className="pm-page-footer">
                <span>{"\u00A9"} 2026 ExamPrep Admin Portal</span>
                <span>
                  Payments <b>{"\u2022"}</b> Finance
                </span>
              </footer>
            </div>
          )}
        </div>
      </main>

      {/* ALL TRANSACTIONS MODAL */}
      {allTransactionsOpen && (
        <Modal
          onClose={() => setAllTransactionsOpen(false)}
          labelledBy="all-transactions-title"
          className="pm-view-all-modal"
        >
          <div className="modal-header pm-view-all-header">
            <div>
              <div className="eyebrow">PAYMENT HISTORY</div>

              <h2 id="all-transactions-title">
                All Payment Transactions
              </h2>

              <p>
                {sortedOrders.length} transaction
                {sortedOrders.length === 1 ? "" : "s"} matching
                the current filters
              </p>
            </div>

            <button
              className="modal-close"
              onClick={() => setAllTransactionsOpen(false)}
              aria-label="Close all transactions"
              title="Close"
            >
              {"\u00D7"}
            </button>
          </div>

          <div
            className="pm-all-transactions-scroll"
            role="region"
            aria-label="All payment transactions"
            tabIndex="0"
          >
            <table className="pm-all-transactions-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Order ID</th>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Payment Date</th>
                  <th>Payment Method</th>
                  <th>Amount</th>
                  <th>Payment Status</th>
                </tr>
              </thead>

              <tbody>
                {sortedOrders.map((order) => (
                  <tr key={order.transaction}>
                    <td>
                      <button
                        type="button"
                        className="pm-text-link"
                        onClick={() => {
                          setAllTransactionsOpen(false);
                          setSelectedOrder(order);
                        }}
                      >
                        {order.transaction}
                      </button>
                    </td>

                    <td>{order.id}</td>
                    <td>{order.student}</td>
                    <td>{order.email}</td>

                    <td>
                      {formatFullDate(order.date)}, {order.time}
                    </td>

                    <td>{order.method}</td>

                    <td>
                      <strong>{formatMoney(order.amount)}</strong>
                    </td>

                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}

                {sortedOrders.length === 0 && (
                  <tr>
                    <td colSpan="8" className="pm-empty-row">
                      No transactions match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="pm-all-transactions-footer">
            <span>
              Payment records shown are local sample data.
            </span>

            <button
              type="button"
              className="pm-reset"
              onClick={() => setAllTransactionsOpen(false)}
            >
              Close
            </button>
          </div>
        </Modal>
      )}

      {/* TRANSACTION DETAILS MODAL */}
      {selectedOrder && (
        <Modal
          onClose={() => setSelectedOrder(null)}
          labelledBy="transaction-title"
        >
          <div className="modal-header">
            <div>
              <div className="eyebrow">TRANSACTION DETAILS</div>
              <h2 id="transaction-title">
                {selectedOrder.transaction}
              </h2>
            </div>

            <button
              className="modal-close"
              onClick={() => setSelectedOrder(null)}
              aria-label="Close details"
            >
              {"\u00D7"}
            </button>
          </div>

          <div className="modal-amount">
            <span>Payment amount</span>
            <strong>{formatMoney(selectedOrder.amount)}</strong>
            <StatusBadge status={selectedOrder.status} />
          </div>

          <div className="details-section-title">
            Student information
          </div>

          <div className="details-grid">
            <div>
              <span>Student name</span>
              <strong>{selectedOrder.student}</strong>
            </div>

            <div>
              <span>Email address</span>
              <strong>{selectedOrder.email}</strong>
            </div>

            <div>
              <span>Exam</span>
              <strong>{selectedOrder.exam}</strong>
            </div>

            <div>
              <span>Order ID</span>
              <strong>{selectedOrder.id}</strong>
            </div>
          </div>

          <div className="details-section-title">
            Payment information
          </div>

          <div className="details-grid">
            <div>
              <span>Payment method</span>
              <strong>{selectedOrder.method}</strong>
            </div>

            <div>
              <span>Payment status</span>
              <strong>
                {statusLabels[selectedOrder.status]}
              </strong>
            </div>

            <div>
              <span>Date &amp; time</span>
              <strong>
                {formatFullDate(selectedOrder.date)},{" "}
                {selectedOrder.time}
              </strong>
            </div>

            <div>
              <span>Subscription access</span>
              <strong>{selectedOrder.subscription}</strong>
            </div>
          </div>

          <div className="modal-warning">
            <span>{"\u24D8"}</span>
            <p>
              Payment verification and invoice delivery require
              a connected provider. This view displays local
              sample data only.
            </p>
          </div>

          <div className="modal-actions">
            <button
              className="transaction-review-button"
              onClick={() => markReviewed(selectedOrder)}
              disabled={selectedIsReviewed}
            >
              {selectedIsReviewed
                ? "Reviewed"
                : "Mark as reviewed"}
            </button>

            <button
              className="modal-secondary"
              onClick={() => setSelectedOrder(null)}
            >
              Close
            </button>
          </div>
        </Modal>
      )}

      {/* EDIT TRANSACTION MODAL */}
      {orderToEdit && (
        <Modal
          onClose={() => setOrderToEdit(null)}
          labelledBy="edit-order-title"
        >
          <div className="modal-header">
            <div>
              <div className="eyebrow">SAMPLE TRANSACTION</div>
              <h2 id="edit-order-title">Edit Transaction</h2>
            </div>

            <button
              className="modal-close"
              onClick={() => setOrderToEdit(null)}
              aria-label="Close edit form"
            >
              {"\u00D7"}
            </button>
          </div>

          <form onSubmit={saveOrder}>
            <div className="order-edit-fields">
              <label>
                Transaction ID
                <input
                  value={editForm.transaction || ""}
                  disabled
                />
              </label>

              <label>
                Student name
                <input
                  value={editForm.student || ""}
                  onChange={(event) =>
                    setEditForm({
                      ...editForm,
                      student: event.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Exam
                <input
                  value={editForm.exam || ""}
                  onChange={(event) =>
                    setEditForm({
                      ...editForm,
                      exam: event.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Amount ({"\u20B9"})
                <input
                  type="number"
                  min="0"
                  value={editForm.amount ?? ""}
                  onChange={(event) =>
                    setEditForm({
                      ...editForm,
                      amount: event.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Payment method
                <select
                  value={editForm.method || ""}
                  onChange={(event) =>
                    setEditForm({
                      ...editForm,
                      method: event.target.value,
                    })
                  }
                >
                  <option>UPI</option>
                  <option>Card</option>
                  <option>Net Banking</option>
                </select>
              </label>

              <label>
                Payment status
                <select
                  value={editForm.status || ""}
                  onChange={(event) =>
                    setEditForm({
                      ...editForm,
                      status: event.target.value,
                    })
                  }
                >
                  {Object.entries(statusLabels).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    )
                  )}
                </select>
              </label>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="modal-secondary"
                onClick={() => setOrderToEdit(null)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="transaction-review-button"
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE TRANSACTION MODAL */}
      {orderToDelete && (
        <Modal
          onClose={() => setOrderToDelete(null)}
          labelledBy="delete-order-title"
          alert
        >
          <div className="modal-header">
            <div>
              <div className="eyebrow">SAMPLE DATA</div>
              <h2 id="delete-order-title">
                Remove this transaction?
              </h2>
            </div>

            <button
              className="modal-close"
              onClick={() => setOrderToDelete(null)}
              aria-label="Close confirmation"
            >
              ×
            </button>
          </div>

          <p>
            Remove <strong>{orderToDelete.transaction}</strong>{" "}
            from the local sample records?
          </p>

          <p className="modal-note-danger">
            This does not affect a payment provider or backend
            record.
          </p>

          <div className="modal-actions">
            <button
              type="button"
              className="modal-secondary"
              onClick={() => setOrderToDelete(null)}
            >
              Cancel
            </button>

            <button
              type="button"
              className="modal-danger"
              onClick={confirmDeleteOrder}
            >
              Remove sample
            </button>
          </div>
        </Modal>
      )}

      {toast && (
        <div
          className={`admin-toast admin-toast-${toast.type}`}
          role={toast.type === "error" ? "alert" : "status"}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
