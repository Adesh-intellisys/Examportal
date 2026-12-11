import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  Share,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

type OrderStatus = "CAPTURED" | "PENDING" | "FAILED" | "AUTHORIZED" | "REFUND_PENDING" | "REFUNDED";
type StatusFilter = "ALL" | "PAID" | "PENDING" | "FAILED";
type TrendPeriod = "Day" | "Week" | "Month" | "Year";

type Order = {
  transaction: string;
  id: string;
  student: string;
  email: string;
  exam: string;
  amount: number;
  method: string;
  date: string;
  time: string;
  status: OrderStatus;
  subscription: string;
};

type OrderModal =
  | { type: "details" | "edit" | "delete"; order: Order }
  | null;

const PAGE_SIZE = 5;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pendingStatuses: OrderStatus[] = ["PENDING", "AUTHORIZED", "REFUND_PENDING"];
const failedStatuses: OrderStatus[] = ["FAILED"];

const initialOrders: Order[] = [
  { transaction: "TXN829104", id: "ORD-2026-001", student: "Aarav Sharma", email: "aarav@example.com", exam: "FMGE Mock Test", amount: 1499, date: "27 Oct 2026", time: "10:45 AM", method: "UPI", status: "CAPTURED", subscription: "Active" },
  { transaction: "TXN829105", id: "ORD-2026-002", student: "Priya Patel", email: "priya@example.com", exam: "NEET PG Premium", amount: 2499, date: "27 Oct 2026", time: "09:20 AM", method: "Card", status: "PENDING", subscription: "Not activated" },
  { transaction: "TXN829106", id: "ORD-2026-003", student: "Rahul Verma", email: "rahul@example.com", exam: "FMGE Test Series", amount: 999, date: "26 Oct 2026", time: "11:30 AM", method: "Net Banking", status: "FAILED", subscription: "Not activated" },
  { transaction: "TXN829107", id: "ORD-2026-004", student: "Sneha Kulkarni", email: "sneha@example.com", exam: "NEET PG Premium", amount: 2499, date: "26 Oct 2026", time: "05:15 PM", method: "UPI", status: "CAPTURED", subscription: "Active" },
  { transaction: "TXN829108", id: "ORD-2026-005", student: "Kabir Singh", email: "kabir@example.com", exam: "FMGE Mock Test", amount: 1499, date: "25 Oct 2026", time: "02:20 PM", method: "Card", status: "REFUND_PENDING", subscription: "Under review" },
  { transaction: "TXN829109", id: "ORD-2026-006", student: "Ananya Rao", email: "ananya@example.com", exam: "FMGE Test Series", amount: 999, date: "25 Oct 2026", time: "01:10 PM", method: "UPI", status: "REFUNDED", subscription: "Inactive" },
  { transaction: "TXN829110", id: "ORD-2026-007", student: "Ishaan Mehta", email: "ishaan@example.com", exam: "NEET PG Premium", amount: 2499, date: "24 Oct 2026", time: "04:40 PM", method: "Card", status: "AUTHORIZED", subscription: "Not activated" },
  { transaction: "TXN829111", id: "ORD-2026-008", student: "Meera Nair", email: "meera@example.com", exam: "FMGE Mock Test", amount: 1499, date: "24 Oct 2026", time: "12:05 PM", method: "Net Banking", status: "CAPTURED", subscription: "Active" },
  { transaction: "TXN829112", id: "ORD-2026-009", student: "Arjun Desai", email: "arjun@example.com", exam: "NEET PG Premium", amount: 2499, date: "23 Oct 2026", time: "03:35 PM", method: "UPI", status: "PENDING", subscription: "Not activated" },
  { transaction: "TXN829113", id: "ORD-2026-010", student: "Diya Iyer", email: "diya@example.com", exam: "FMGE Test Series", amount: 999, date: "23 Oct 2026", time: "10:10 AM", method: "Card", status: "FAILED", subscription: "Not activated" },
  { transaction: "TXN829114", id: "ORD-2026-011", student: "Vivaan Gupta", email: "vivaan@example.com", exam: "NEET PG Premium", amount: 2499, date: "03 Dec 2026", time: "11:25 AM", method: "UPI", status: "CAPTURED", subscription: "Active" },
  { transaction: "TXN829115", id: "ORD-2026-012", student: "Riya Malhotra", email: "riya@example.com", exam: "FMGE Mock Test", amount: 1499, date: "03 Dec 2026", time: "10:15 AM", method: "Card", status: "PENDING", subscription: "Not activated" },
  { transaction: "TXN829116", id: "ORD-2026-013", student: "Aditya Joshi", email: "aditya@example.com", exam: "FMGE Test Series", amount: 999, date: "02 Dec 2026", time: "06:40 PM", method: "Net Banking", status: "CAPTURED", subscription: "Active" },
  { transaction: "TXN829117", id: "ORD-2026-014", student: "Saanvi Kapoor", email: "saanvi@example.com", exam: "FMGE Mock Test", amount: 1499, date: "02 Dec 2026", time: "03:05 PM", method: "UPI", status: "REFUND_PENDING", subscription: "Under review" },
  { transaction: "TXN829118", id: "ORD-2026-015", student: "Krish Reddy", email: "krish@example.com", exam: "NEET PG Premium", amount: 2499, date: "01 Dec 2026", time: "09:50 AM", method: "Card", status: "FAILED", subscription: "Not activated" },
];

function parseDate(dateText: string) {
  const [day, month, year] = dateText.split(" ");
  return new Date(Date.UTC(Number(year), months.indexOf(month), Number(day)));
}

function getOrderTimestamp(order: Order) {
  const date = parseDate(order.date);
  const [clock, meridiem] = order.time.split(" ");
  const [rawHours, minutes] = clock.split(":").map(Number);
  date.setUTCHours((rawHours % 12) + (meridiem === "PM" ? 12 : 0), minutes);
  return date.getTime();
}

const initialMonth = (() => {
  const latest = initialOrders.reduce((latestOrder, order) =>
    parseDate(order.date).getTime() > parseDate(latestOrder.date).getTime() ? order : latestOrder
  );
  const date = parseDate(latest.date);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
})();

function monthLabel(value: string) {
  const [year, month] = value.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `01 ${months[month - 1]} ${year} – ${lastDay} ${months[month - 1]} ${year}`;
}

function shiftMonth(value: string, offset: number) {
  const [year, month] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + offset, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function statusLabel(status: OrderStatus) {
  if (status === "CAPTURED") return "Paid";
  if (pendingStatuses.includes(status)) return "Pending";
  if (failedStatuses.includes(status)) return "Failed";
  if (status === "REFUNDED") return "Refunded";
  return status;
}

function statusColor(status: OrderStatus) {
  if (status === "CAPTURED") return "#16845d";
  if (pendingStatuses.includes(status)) return "#c27a13";
  if (failedStatuses.includes(status)) return "#c44751";
  return "#2454e8";
}

export default function OrdersPaymentsScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 700;
  const [orders, setOrders] = useState(initialOrders);
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [trendPeriod, setTrendPeriod] = useState<TrendPeriod>("Day");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [examFilter, setExamFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<"date" | "amount" | "student" | "status">("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [modal, setModal] = useState<OrderModal>(null);
  const [draftStudent, setDraftStudent] = useState("");
  const [draftExam, setDraftExam] = useState("");
  const [draftAmount, setDraftAmount] = useState("");
  const [draftMethod, setDraftMethod] = useState("");
  const [draftStatus, setDraftStatus] = useState<OrderStatus>("PENDING");
  const [reviewedTransactions, setReviewedTransactions] = useState<string[]>([]);
  const [viewAllOpen, setViewAllOpen] = useState(false);

  const monthOrders = useMemo(() => {
    const [year, month] = selectedMonth.split("-").map(Number);
    return orders.filter((order) => {
      const date = parseDate(order.date);
      return date.getUTCFullYear() === year && date.getUTCMonth() + 1 === month;
    });
  }, [orders, selectedMonth]);

  const methods = useMemo(
    () => ["ALL", ...Array.from(new Set(orders.map((order) => order.method))).sort()],
    [orders]
  );
  const exams = useMemo(
    () => ["ALL", ...Array.from(new Set(orders.map((order) => order.exam))).sort()],
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return monthOrders.filter((order) => {
      const matchesSearch = !query || [
        order.transaction,
        order.id,
        order.student,
        order.email,
        order.exam,
        order.method,
        statusLabel(order.status),
        order.date,
        order.time,
        String(order.amount),
      ].some((value) => value.toLowerCase().includes(query));
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "PAID" && order.status === "CAPTURED") ||
        (statusFilter === "PENDING" && pendingStatuses.includes(order.status)) ||
        (statusFilter === "FAILED" && failedStatuses.includes(order.status));
      return matchesSearch && matchesStatus &&
        (methodFilter === "ALL" || methodFilter === order.method) &&
        (examFilter === "ALL" || examFilter === order.exam);
    }).sort((left, right) => {
      let comparison = 0;
      if (sortKey === "amount") comparison = left.amount - right.amount;
      else if (sortKey === "student") comparison = left.student.localeCompare(right.student, undefined, { sensitivity: "base" });
      else if (sortKey === "status") comparison = statusLabel(left.status).localeCompare(statusLabel(right.status));
      else comparison = getOrderTimestamp(left) - getOrderTimestamp(right);
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [monthOrders, search, statusFilter, methodFilter, examFilter, sortKey, sortDirection]);

  const totals = useMemo(() => {
    const paid = monthOrders.filter((order) => order.status === "CAPTURED");
    const pending = monthOrders.filter((order) => pendingStatuses.includes(order.status));
    const failed = monthOrders.filter((order) => failedStatuses.includes(order.status));
    return {
      total: monthOrders.reduce((sum, order) => sum + order.amount, 0),
      paid: paid.reduce((sum, order) => sum + order.amount, 0),
      pending: pending.reduce((sum, order) => sum + order.amount, 0),
      failed: failed.reduce((sum, order) => sum + order.amount, 0),
      paidCount: paid.length,
      pendingCount: pending.length,
      failedCount: failed.length,
    };
  }, [monthOrders]);

  const totalStatusCount = monthOrders.length;
  const paidPercent = totalStatusCount ? Math.round((totals.paidCount / totalStatusCount) * 100) : 0;
  const pendingPercent = totalStatusCount ? Math.round((totals.pendingCount / totalStatusCount) * 100) : 0;
  const failedPercent = 100 - paidPercent - pendingPercent;

  const trendData = useMemo(() => {
    const captured = monthOrders.filter((order) => order.status === "CAPTURED");
    const [year, selectedMonthNumber] = selectedMonth.split("-").map(Number);
    const buckets = new Map<string, { label: string; amount: number; count: number }>();
    captured.forEach((order) => {
      const date = parseDate(order.date);
      let key: string;
      let label: string;
      if (trendPeriod === "Day") {
        key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
        label = `${date.getUTCDate()} ${months[date.getUTCMonth()]}`;
      } else if (trendPeriod === "Week") {
        key = date.toISOString().slice(0, 10);
        label = `${months[date.getUTCMonth()]} ${date.getUTCDate()}`;
      } else if (trendPeriod === "Month") {
        const week = Math.ceil(date.getUTCDate() / 7);
        key = `week-${week}`;
        label = `Week ${week}`;
      } else {
        key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
        label = months[date.getUTCMonth()];
      }
      const existing = buckets.get(key);
      buckets.set(key, {
        label,
        amount: (existing?.amount ?? 0) + order.amount,
        count: (existing?.count ?? 0) + 1,
      });
    });
    if (trendPeriod === "Day") {
      const dayCount = new Date(Date.UTC(year, selectedMonthNumber, 0)).getUTCDate();
      return Array.from({ length: dayCount }, (_, index) => {
        const date = new Date(Date.UTC(year, selectedMonthNumber - 1, index + 1));
        const key = date.toISOString().slice(0, 10);
        const bucket = buckets.get(key);
        return bucket ? { key, ...bucket } : { key, label: `${date.getUTCDate()} ${months[date.getUTCMonth()]}`, amount: 0, count: 0 };
      });
    }
    if (trendPeriod === "Week") {
      const lastDay = new Date(Date.UTC(year, selectedMonthNumber, 0)).getUTCDate();
      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(Date.UTC(year, selectedMonthNumber - 1, lastDay - 6 + index));
        const key = date.toISOString().slice(0, 10);
        const bucket = buckets.get(key);
        return bucket ? { key, ...bucket } : { key, label: `${months[date.getUTCMonth()]} ${date.getUTCDate()}`, amount: 0, count: 0 };
      });
    }
    if (trendPeriod === "Month") {
      return Array.from({ length: 5 }, (_, index) => {
        const key = `week-${index + 1}`;
        const bucket = buckets.get(key);
        return bucket ? { key, ...bucket } : { key, label: `Week ${index + 1}`, amount: 0, count: 0 };
      });
    }
    return Array.from({ length: 12 }, (_, index) => {
      const key = `${year}-${index}`;
      const bucket = buckets.get(key);
      return bucket ? { key, ...bucket } : { key, label: months[index], amount: 0, count: 0 };
    });
  }, [monthOrders, selectedMonth, trendPeriod]);

  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const displayedPage = Math.min(currentPage, pageCount);
  const visibleOrders = filteredOrders.slice((displayedPage - 1) * PAGE_SIZE, displayedPage * PAGE_SIZE);

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setMethodFilter("ALL");
    setExamFilter("ALL");
    setSelectedMonth(initialMonth);
    setCurrentPage(1);
    setSortKey("date");
    setSortDirection("desc");
  }

  function openEditor(order: Order) {
    setDraftStudent(order.student);
    setDraftExam(order.exam);
    setDraftAmount(String(order.amount));
    setDraftMethod(order.method);
    setDraftStatus(order.status);
    setModal({ type: "edit", order });
  }

  function saveOrder() {
    const amount = Number(draftAmount);
    if (modal?.type !== "edit" || !draftStudent.trim() || !draftExam.trim() || !Number.isFinite(amount) || amount < 0) {
      Alert.alert("Invalid transaction", "Enter a student, exam, and valid non-negative amount.");
      return;
    }
    setOrders((items) => items.map((item) =>
      item.id === modal.order.id
        ? { ...item, student: draftStudent.trim(), exam: draftExam.trim(), amount, method: draftMethod, status: draftStatus }
        : item
    ));
    setModal(null);
  }

  function deleteOrder() {
    if (modal?.type !== "delete") return;
    setOrders((items) => items.filter((item) => item.id !== modal.order.id));
    setModal(null);
  }

  function verifyPayment() {
    const pending = monthOrders.find((order) => pendingStatuses.includes(order.status));
    if (!pending) {
      Alert.alert("Verify Payment", "No pending transactions are available in this date range.");
      return;
    }
    setStatusFilter("PENDING");
    setModal({ type: "details", order: pending });
  }

  async function exportInvoices(rows: Order[] = monthOrders) {
    if (!rows.length) {
      Alert.alert("Payment Register", "There are no sample transactions to download.");
      return;
    }
    const headers = ["Transaction ID", "Order ID", "Student", "Exam", "Amount (INR)", "Payment Method", "Payment Status", "Date & Time"];
    const escapeCsv = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    const rowsCsv = rows.map((order) => [
      order.transaction,
      order.id,
      order.student,
      order.exam,
      order.amount,
      order.method,
      statusLabel(order.status),
      `${order.date} ${order.time}`,
    ]);
    await Share.share({
      title: "ExamPrep payment register",
      message: [headers, ...rowsCsv].map((row) => row.map(escapeCsv).join(",")).join("\r\n"),
    });
  }

  function markReviewed(order: Order) {
    setReviewedTransactions((current) =>
      current.includes(order.transaction) ? current : [...current, order.transaction]
    );
    Alert.alert("Transaction reviewed", `${order.transaction} marked as reviewed.`);
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.page, compact && styles.pageCompact]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heading}>
        <View style={styles.headingMark}>
          <Ionicons name="card-outline" size={25} color="#ffffff" />
        </View>
        <View style={styles.headingCopy}>
          <Text style={styles.title}>Payments Management</Text>
          <Text style={styles.subtitle}>Track and manage all payments, verify transactions and monitor payment activity.</Text>
        </View>
      </View>

      <View style={styles.dateRow}>
        <Pressable
          accessibilityLabel="Previous month"
          accessibilityRole="button"
          onPress={() => { setSelectedMonth((value) => shiftMonth(value, -1)); setCurrentPage(1); }}
          style={styles.dateArrow}
        >
          <Ionicons name="chevron-back" size={16} color="#303da0" />
        </Pressable>
        <View style={styles.dateLabel}>
          <Ionicons name="calendar-outline" size={16} color="#303da0" />
          <Text numberOfLines={1} style={styles.dateText}>{monthLabel(selectedMonth)}</Text>
        </View>
        <Pressable
          accessibilityLabel="Next month"
          accessibilityRole="button"
          onPress={() => { setSelectedMonth((value) => shiftMonth(value, 1)); setCurrentPage(1); }}
          style={styles.dateArrow}
        >
          <Ionicons name="chevron-forward" size={16} color="#303da0" />
        </Pressable>
      </View>

      <View style={styles.summaryGrid}>
        <SummaryCard color="blue" icon="card-outline" label="Total Payments" value={formatMoney(totals.total)} note={`${monthOrders.length} transactions`} />
        <SummaryCard color="green" icon="checkmark" label="Successful Payments" value={formatMoney(totals.paid)} note={`${totals.paidCount} captured`} />
        <SummaryCard color="orange" icon="time-outline" label="Pending Payments" value={formatMoney(totals.pending)} note={`${totals.pendingCount} awaiting`} />
        <SummaryCard color="red" icon="close" label="Failed Payments" value={formatMoney(totals.failed)} note={`${totals.failedCount} unsuccessful`} />
      </View>

      <View style={styles.panel}>
        <View style={styles.panelHeading}>
          <View style={styles.panelTitleRow}>
            <Ionicons name="analytics-outline" size={18} color="#155dff" />
            <Text style={styles.panelTitle}>Payment Trends</Text>
          </View>
          <View style={styles.periodSwitch}>
            {(["Day", "Week", "Month", "Year"] as TrendPeriod[]).map((period) => (
              <Pressable
                key={period}
                accessibilityRole="button"
                onPress={() => setTrendPeriod(period)}
                style={[styles.periodButton, trendPeriod === period && styles.periodButtonActive]}
              >
                <Text style={[styles.periodText, trendPeriod === period && styles.periodTextActive]}>{period}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <TrendChart data={trendData} />
        <View style={styles.chartCaption}>
          <View style={styles.legendRow}>
            <View style={styles.legendDot} />
            <Text style={styles.legendText}>Captured payments · {trendPeriod.toLowerCase()} view</Text>
          </View>
          <Text style={styles.capturedText}>
            {formatMoney(monthOrders.filter((order) => order.status === "CAPTURED").reduce((sum, order) => sum + order.amount, 0))} captured
          </Text>
        </View>
      </View>

      <View style={styles.analyticsRow}>
        <View style={[styles.panel, styles.statusPanel]}>
          <View style={styles.panelTitleRow}>
            <Ionicons name="pie-chart-outline" size={18} color="#155dff" />
            <Text style={styles.panelTitle}>Payment Status</Text>
          </View>
          <View style={styles.statusContent}>
            <View style={styles.statusRing}>
              <View style={styles.statusRingInner}>
                <Text style={styles.statusRingValue}>100%</Text>
                <Text style={styles.statusRingLabel}>Payments</Text>
              </View>
            </View>
            <View style={styles.statusLegend}>
              <LegendRow color="#16c99f" label="Paid" value={`${paidPercent}%`} />
              <LegendRow color="#ffad37" label="Pending" value={`${pendingPercent}%`} />
              <LegendRow color="#ff5660" label="Failed" value={`${failedPercent}%`} />
            </View>
          </View>
        </View>

        <View style={[styles.panel, styles.quickPanel]}>
          <View style={styles.panelTitleRow}>
            <Ionicons name="flash-outline" size={18} color="#155dff" />
            <Text style={styles.panelTitle}>Quick Actions</Text>
          </View>
          <View style={styles.quickActions}>
            <QuickAction icon="checkmark" label="Verify Payment" detail="Check payment status" onPress={verifyPayment} />
            <QuickAction icon="list-outline" label="View Transactions" detail="Browse all transactions" onPress={() => setViewAllOpen(true)} />
            <QuickAction icon="download-outline" label="Download Invoices" detail="Get payment register" onPress={exportInvoices} />
          </View>
        </View>
      </View>

      <View style={styles.transactionPanel}>
        <View style={styles.tableHeading}>
          <View style={styles.panelTitleRow}>
            <Ionicons name="grid-outline" size={18} color="#155dff" />
            <Text style={styles.panelTitle}>Payment Transactions</Text>
          </View>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#6c79a0" />
          <TextInput
            value={search}
            onChangeText={(value) => { setSearch(value); setCurrentPage(1); }}
            placeholder="Search by Transaction ID, Order ID, or Student..."
            placeholderTextColor="#8995a8"
            style={styles.searchInput}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <FilterChips values={["ALL", "PAID", "PENDING", "FAILED"] as StatusFilter[]} active={statusFilter} labels={{ ALL: "All Status", PAID: "Paid", PENDING: "Pending", FAILED: "Failed" }} onChange={(value) => { setStatusFilter(value as StatusFilter); setCurrentPage(1); }} />
          <FilterChips values={methods} active={methodFilter} onChange={(value) => { setMethodFilter(value); setCurrentPage(1); }} />
          <FilterChips values={exams} active={examFilter} onChange={(value) => { setExamFilter(value); setCurrentPage(1); }} />
        </ScrollView>

        <View style={styles.tableActions}>
          <Pressable onPress={() => setViewAllOpen(true)} style={styles.viewAllButton}>
            <Text style={styles.viewAllText}>View All</Text>
            <Ionicons name="arrow-forward" size={14} color="#155dff" />
          </Pressable>
          <Pressable onPress={resetFilters} style={styles.resetButton}>
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortRow}>
          <Text style={styles.sortLabel}>Sort by</Text>
          {(["date", "amount", "student", "status"] as const).map((key) => (
            <Pressable
              key={key}
              onPress={() => {
                if (sortKey === key) setSortDirection((value) => value === "asc" ? "desc" : "asc");
                else {
                  setSortKey(key);
                  setSortDirection(key === "date" || key === "amount" ? "desc" : "asc");
                }
                setCurrentPage(1);
              }}
              style={[styles.sortChip, sortKey === key && styles.sortChipSelected]}
            >
              <Text style={[styles.sortChipText, sortKey === key && styles.sortChipTextSelected]}>
                {key[0].toUpperCase() + key.slice(1)}{sortKey === key ? (sortDirection === "asc" ? " ↑" : " ↓") : ""}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.dataNote}>
          <Text style={styles.dataNoteText}>Sample UI transactions for layout and interaction testing only. These are not verified payment records.</Text>
        </View>

        {visibleOrders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderTop}>
              <View style={styles.orderIdentity}>
                <Pressable onPress={() => setModal({ type: "details", order })}>
                  <Text style={styles.transactionLink}>{order.transaction}</Text>
                </Pressable>
                <Text style={styles.orderId}>{order.id}</Text>
                <Text style={styles.studentName}>{order.student}</Text>
                <Text style={styles.muted}>{order.exam}</Text>
              </View>
              <View style={styles.orderRight}>
                <Text style={styles.amount}>{formatMoney(order.amount)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: `${statusColor(order.status)}16` }]}>
                  <View style={[styles.statusDot, { backgroundColor: statusColor(order.status) }]} />
                  <Text style={[styles.statusBadgeText, { color: statusColor(order.status) }]}>{statusLabel(order.status)}</Text>
                </View>
              </View>
            </View>
            <View style={styles.orderBottom}>
              <Text style={styles.muted}>{order.method} · {order.date}, {order.time}</Text>
              <View style={styles.rowActions}>
                <ActionButton icon="eye-outline" label={`View ${order.transaction}`} onPress={() => setModal({ type: "details", order })} />
                <ActionButton icon="download-outline" label={`Download ${order.transaction}`} onPress={() => { void exportInvoices([order]); }} />
                <ActionButton icon="create-outline" label={`Edit ${order.transaction}`} onPress={() => openEditor(order)} />
                <ActionButton icon="trash-outline" label={`Delete ${order.transaction}`} onPress={() => setModal({ type: "delete", order })} />
              </View>
            </View>
          </View>
        ))}

        {visibleOrders.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={30} color="#9aa3bc" />
            <Text style={styles.emptyTitle}>No transactions found</Text>
            <Text style={styles.muted}>Try changing your search or filters.</Text>
          </View>
        )}

        {filteredOrders.length > 0 && (
          <View style={styles.pagination}>
            <Pressable disabled={displayedPage === 1} onPress={() => setCurrentPage(displayedPage - 1)} style={[styles.pageButton, displayedPage === 1 && styles.pageButtonDisabled]}>
              <Ionicons name="chevron-back" size={16} color={displayedPage === 1 ? "#a8b2c3" : "#2563eb"} />
            </Pressable>
            <Text style={styles.pageText}>Page {displayedPage} of {pageCount}</Text>
            <Pressable disabled={displayedPage === pageCount} onPress={() => setCurrentPage(displayedPage + 1)} style={[styles.pageButton, displayedPage === pageCount && styles.pageButtonDisabled]}>
              <Ionicons name="chevron-forward" size={16} color={displayedPage === pageCount ? "#a8b2c3" : "#2563eb"} />
            </Pressable>
          </View>
        )}
      </View>

      <OrderModalView
        modal={modal}
        draftStudent={draftStudent}
        onChangeStudent={setDraftStudent}
        draftExam={draftExam}
        onChangeExam={setDraftExam}
        draftAmount={draftAmount}
        onChangeAmount={setDraftAmount}
        draftMethod={draftMethod}
        onChangeMethod={setDraftMethod}
        draftStatus={draftStatus}
        onChangeStatus={(value) => setDraftStatus(value as OrderStatus)}
        reviewed={modal?.type === "details" && reviewedTransactions.includes(modal.order.transaction)}
        onClose={() => setModal(null)}
        onSave={saveOrder}
        onDelete={deleteOrder}
        onMarkReviewed={() => {
          if (modal?.type === "details") markReviewed(modal.order);
        }}
      />
      <AllTransactionsModal
        visible={viewAllOpen}
        orders={filteredOrders}
        onClose={() => setViewAllOpen(false)}
        onView={(order) => { setViewAllOpen(false); setModal({ type: "details", order }); }}
      />
    </ScrollView>
  );
}

function SummaryCard({
  color,
  icon,
  label,
  value,
  note,
}: {
  color: "blue" | "green" | "orange" | "red";
  icon: "card-outline" | "checkmark" | "time-outline" | "close";
  label: string;
  value: string;
  note: string;
}) {
  const palette = {
    blue: { border: "#d2e0ff", background: "#f0f4ff", icon: "#0755ee" },
    green: { border: "#ccefe7", background: "#f0fbf8", icon: "#00a983" },
    orange: { border: "#f5e4d1", background: "#fff8f0", icon: "#ff8e1c" },
    red: { border: "#f4dce1", background: "#fff4f5", icon: "#f6384a" },
  }[color];

  return (
    <View style={[styles.summaryCard, { borderColor: palette.border, backgroundColor: palette.background }]}>
      <View style={[styles.summaryIcon, { backgroundColor: palette.icon }]}>
        <Ionicons name={icon} size={18} color="#ffffff" />
      </View>
      <View style={styles.summaryCopy}>
        <Text numberOfLines={1} style={styles.summaryLabel}>{label}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
        <Text style={[styles.summaryNote, color === "orange" && styles.summaryNoteOrange]}>{note}</Text>
      </View>
    </View>
  );
}

function TrendChart({
  data,
}: {
  data: Array<{ key: string; label: string; amount: number; count: number }>;
}) {
  const [plotWidth, setPlotWidth] = useState(240);
  const plotHeight = 170;
  const maxAmount = Math.max(...data.map((point) => point.amount), 1);
  const hasPayments = data.some((point) => point.count > 0);
  const yLabels = [0, 1, 2, 3].map((index) => {
    const amount = Math.round(maxAmount * (1 - index / 3));
    return amount >= 1000
      ? `₹${(amount / 1000).toFixed(amount >= 10000 ? 0 : 1)}k`
      : formatMoney(amount);
  });
  const coordinates = data.map((point, index) => ({
    ...point,
    x: data.length <= 1 ? plotWidth / 2 : 5 + index * ((plotWidth - 10) / (data.length - 1)),
    y: 12 + (1 - point.amount / maxAmount) * 124,
  }));
  const labelIndexes = new Set(
    coordinates.length <= 5
      ? coordinates.map((_, index) => index)
      : [0, Math.round((coordinates.length - 1) / 3), Math.round((coordinates.length - 1) * 2 / 3), coordinates.length - 1]
  );

  return (
    <View style={styles.chart}>
      <View style={styles.yAxis}>
        {yLabels.map((label, index) => (
          <Text key={`${label}-${index}`} style={styles.yLabel}>{label}</Text>
        ))}
      </View>
      <View style={styles.plot} onLayout={(event) => setPlotWidth(event.nativeEvent.layout.width)}>
        {[0, 1, 2, 3].map((line) => (
          <View key={line} style={[styles.gridLine, { top: `${(line / 3) * 100}%` }]} />
        ))}
        {!hasPayments && <Text style={styles.chartEmpty}>No captured sample payments for this month.</Text>}
        {coordinates.slice(1).map((point, index) => {
          const previous = coordinates[index];
          const dx = point.x - previous.x;
          const dy = point.y - previous.y;
          const length = Math.sqrt((dx * dx) + (dy * dy));
          const angle = Math.atan2(dy, dx) * (180 / Math.PI);
          return (
            <View
              key={`line-${point.key}`}
              pointerEvents="none"
              style={[
                styles.chartLineSegment,
                {
                  left: (previous.x + point.x - length) / 2,
                  top: (previous.y + point.y) / 2,
                  width: length,
                  transform: [{ rotate: `${angle}deg` }],
                },
              ]}
            />
          );
        })}
        {coordinates.map((point) => (
          <Pressable
            key={point.key}
            accessibilityRole="button"
            accessibilityLabel={`${point.label}: ${formatMoney(point.amount)} from ${point.count} captured transactions`}
            onPress={() => Alert.alert(
              `${point.label} · ${formatMoney(point.amount)}`,
              point.count ? `${point.count} captured transaction${point.count === 1 ? "" : "s"}` : "No captured payments in this interval."
            )}
            style={[styles.chartPoint, { left: point.x - 7, top: point.y - 7 }]}
          />
        ))}
        {coordinates.map((point, index) => labelIndexes.has(index) && (
          <Text
            key={`label-${point.key}`}
            numberOfLines={1}
            style={[
              styles.xLabel,
              {
                left: Math.max(0, Math.min(plotWidth - 54, point.x - 27)),
                top: plotHeight + 3,
              },
            ]}
          >
            {point.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

function LegendRow({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <View style={styles.statusLegendRow}>
      <View style={[styles.statusLegendDot, { backgroundColor: color }]} />
      <Text style={styles.statusLegendLabel}>{label}</Text>
      <Text style={styles.statusLegendValue}>{value}</Text>
    </View>
  );
}

function QuickAction({
  icon,
  label,
  detail,
  onPress,
}: {
  icon: "checkmark" | "list-outline" | "download-outline";
  label: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.quickAction}>
      <View style={styles.quickIcon}>
        <Ionicons name={icon} size={17} color="#155dff" />
      </View>
      <View style={styles.quickCopy}>
        <Text style={styles.quickLabel}>{label}</Text>
        <Text style={styles.quickDetail}>{detail}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#155dff" />
    </Pressable>
  );
}

function FilterChips({
  values,
  active,
  labels,
  onChange,
}: {
  values: string[];
  active: string;
  labels?: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.filterGroup}>
      {values.map((value) => (
        <Pressable
          key={value}
          accessibilityRole="button"
          onPress={() => onChange(value)}
          style={[styles.filterChip, active === value && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, active === value && styles.filterChipTextActive]}>
            {labels?.[value] ?? (value === "ALL" ? "All" : value)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function ActionButton({
  icon,
  label,
  onPress,
}: {
  icon: "eye-outline" | "download-outline" | "create-outline" | "trash-outline";
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.actionButton}>
      <Ionicons name={icon} size={17} color="#155dff" />
    </Pressable>
  );
}

function OrderModalView({
  modal,
  draftStudent,
  onChangeStudent,
  draftExam,
  onChangeExam,
  draftAmount,
  onChangeAmount,
  draftMethod,
  onChangeMethod,
  draftStatus,
  onChangeStatus,
  reviewed,
  onClose,
  onSave,
  onDelete,
  onMarkReviewed,
}: {
  modal: OrderModal;
  draftStudent: string;
  onChangeStudent: (value: string) => void;
  draftExam: string;
  onChangeExam: (value: string) => void;
  draftAmount: string;
  onChangeAmount: (value: string) => void;
  draftMethod: string;
  onChangeMethod: (value: string) => void;
  draftStatus: OrderStatus;
  onChangeStatus: (value: string) => void;
  reviewed: boolean;
  onClose: () => void;
  onSave: () => void;
  onDelete: () => void;
  onMarkReviewed: () => void;
}) {
  const order = modal?.order;
  return (
    <Modal visible={modal !== null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <Pressable accessibilityLabel="Close dialog" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.modalCard}>
          <Text style={styles.modalEyebrow}>
            {modal?.type === "details" ? "TRANSACTION DETAILS" : modal?.type === "edit" ? "SAMPLE TRANSACTION" : "SAMPLE DATA"}
          </Text>
          <Text style={styles.modalTitle}>
            {modal?.type === "details" ? order?.transaction : modal?.type === "edit" ? "Edit Transaction" : "Remove this transaction?"}
          </Text>
          {modal?.type === "details" && order && (
            <View style={styles.detailList}>
              <DetailLine label="Order" value={order.id} />
              <DetailLine label="Student" value={order.student} />
              <DetailLine label="Email" value={order.email} />
              <DetailLine label="Exam" value={order.exam} />
              <DetailLine label="Amount" value={formatMoney(order.amount)} />
              <DetailLine label="Method" value={order.method} />
              <DetailLine label="Status" value={statusLabel(order.status)} />
              <DetailLine label="Date & time" value={`${order.date}, ${order.time}`} />
              <DetailLine label="Subscription access" value={order.subscription} />
            </View>
          )}
          {modal?.type === "edit" && (
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Student name</Text>
              <TextInput value={draftStudent} onChangeText={onChangeStudent} style={styles.fieldInput} />
              <Text style={styles.fieldLabel}>Exam</Text>
              <TextInput value={draftExam} onChangeText={onChangeExam} style={styles.fieldInput} />
              <Text style={styles.fieldLabel}>Amount (₹)</Text>
              <TextInput value={draftAmount} onChangeText={onChangeAmount} keyboardType="decimal-pad" style={styles.fieldInput} />
              <Text style={styles.fieldLabel}>Payment method</Text>
              <FilterChips values={["UPI", "Card", "Net Banking"]} active={draftMethod} onChange={onChangeMethod} />
              <Text style={styles.fieldLabel}>Payment status</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <FilterChips
                  values={["CAPTURED", "PENDING", "AUTHORIZED", "FAILED", "REFUND_PENDING", "REFUNDED"]}
                  active={draftStatus}
                  labels={{ CAPTURED: "Paid", PENDING: "Pending", AUTHORIZED: "Pending", FAILED: "Failed", REFUND_PENDING: "Pending refund", REFUNDED: "Refunded" }}
                  onChange={onChangeStatus}
                />
              </ScrollView>
            </View>
          )}
          {modal?.type === "delete" && order && (
            <Text style={styles.deleteText}>Remove <Text style={styles.detailStrong}>{order.transaction}</Text> from the local sample records?</Text>
          )}
          <View style={styles.modalActions}>
            {modal?.type === "details" ? (
              <>
                <ModalButton label={reviewed ? "Reviewed" : "Mark as reviewed"} onPress={onMarkReviewed} disabled={reviewed} />
                <ModalButton label="Close" secondary onPress={onClose} />
              </>
            ) : modal?.type === "edit" || modal?.type === "delete" ? (
              <>
                <ModalButton label="Cancel" secondary onPress={onClose} />
                <ModalButton label={modal.type === "edit" ? "Save" : "Remove"} onPress={modal.type === "edit" ? onSave : onDelete} />
              </>
            ) : (
              <ModalButton label="Close" secondary onPress={onClose} />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailLine}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function ModalButton({
  label,
  secondary,
  disabled,
  onPress,
}: {
  label: string;
  secondary?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={[styles.modalButton, secondary ? styles.modalButtonSecondary : styles.modalButtonPrimary, disabled && styles.modalButtonDisabled]}>
      <Text style={[styles.modalButtonText, !secondary && styles.modalButtonTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

function AllTransactionsModal({
  visible,
  orders,
  onClose,
  onView,
}: {
  visible: boolean;
  orders: Order[];
  onClose: () => void;
  onView: (order: Order) => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.viewAllCard}>
          <View style={styles.viewAllHeader}>
            <View>
              <Text style={styles.modalEyebrow}>PAYMENT HISTORY</Text>
              <Text style={styles.modalTitle}>All Payment Transactions</Text>
              <Text style={styles.viewAllCount}>{orders.length} transaction{orders.length === 1 ? "" : "s"} matching the current filters</Text>
            </View>
            <Pressable accessibilityLabel="Close all transactions" onPress={onClose} style={styles.modalClose}>
              <Ionicons name="close" size={20} color="#526078" />
            </Pressable>
          </View>
          <ScrollView style={styles.viewAllList} showsVerticalScrollIndicator={false}>
            {orders.map((order) => (
              <Pressable key={order.transaction} onPress={() => onView(order)} style={styles.viewAllRow}>
                <View>
                  <Text style={styles.transactionLink}>{order.transaction}</Text>
                  <Text style={styles.studentName}>{order.student}</Text>
                  <Text style={styles.muted}>{order.date}, {order.time}</Text>
                </View>
                <View style={styles.viewAllAmount}>
                  <Text style={styles.amount}>{formatMoney(order.amount)}</Text>
                  <Text style={[styles.statusBadgeText, { color: statusColor(order.status) }]}>{statusLabel(order.status)}</Text>
                </View>
              </Pressable>
            ))}
            {orders.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>No transactions match the current filters.</Text>
              </View>
            )}
          </ScrollView>
          <Pressable onPress={onClose} style={[styles.modalButton, styles.modalButtonSecondary, styles.closeAllButton]}>
            <Text style={styles.modalButtonText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f6fc" },
  page: { width: "100%", maxWidth: 1120, alignSelf: "center", padding: 16, paddingBottom: 36, gap: 12 },
  pageCompact: { paddingHorizontal: 10 },
  heading: { minHeight: 58, flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 2 },
  headingMark: { width: 52, height: 52, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: "#6038f3", shadowColor: "#5528ed", shadowOpacity: 0.18, shadowRadius: 8, elevation: 3 },
  headingCopy: { flex: 1 },
  title: { color: "#101c63", fontSize: 21, fontWeight: "800", letterSpacing: -0.4 },
  subtitle: { marginTop: 4, color: "#263568", fontSize: 11, lineHeight: 16 },
  dateRow: { alignSelf: "flex-end", maxWidth: "100%", minHeight: 40, flexDirection: "row", alignItems: "center", gap: 6 },
  dateArrow: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#cbc8ff", borderRadius: 9, backgroundColor: "#ffffff" },
  dateLabel: { maxWidth: 260, minHeight: 40, flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 10, borderWidth: 1, borderColor: "#cbc8ff", borderRadius: 11, backgroundColor: "rgba(255,255,255,.95)" },
  dateText: { flexShrink: 1, color: "#182461", fontSize: 11, fontWeight: "700" },

  summaryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  summaryCard: { width: "48%", minWidth: 150, minHeight: 92, flexGrow: 1, flexBasis: 150, flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 12, borderWidth: 1, borderRadius: 14 },
  summaryIcon: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 17 },
  summaryCopy: { flex: 1, minWidth: 0 },
  summaryLabel: { color: "#101b56", fontSize: 11, fontWeight: "700" },
  summaryValue: { marginTop: 5, color: "#10184f", fontSize: 20, fontWeight: "800" },
  summaryNote: { marginTop: 5, color: "#17a765", fontSize: 9, fontWeight: "600" },
  summaryNoteOrange: { color: "#e35043" },

  panel: { minWidth: 0, borderWidth: 1, borderColor: "#e2e5f4", borderRadius: 14, backgroundColor: "#ffffff", padding: 12, gap: 8 },
  panelHeading: { minHeight: 34, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  panelTitleRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  panelTitle: { color: "#121e5b", fontSize: 14, fontWeight: "800" },
  periodSwitch: { flexDirection: "row", gap: 2, padding: 3, borderRadius: 18, backgroundColor: "#f1f0ff" },
  periodButton: { minWidth: 40, minHeight: 27, alignItems: "center", justifyContent: "center", paddingHorizontal: 7, borderRadius: 15 },
  periodButtonActive: { backgroundColor: "#6340ef" },
  periodText: { color: "#17215a", fontSize: 9, fontWeight: "700" },
  periodTextActive: { color: "#ffffff" },
  chart: { height: 205, flexDirection: "row", marginTop: 8 },
  yAxis: { width: 55, height: 170, justifyContent: "space-between", alignItems: "flex-end", paddingRight: 8, paddingTop: 2, paddingBottom: 2 },
  yLabel: { color: "#596894", fontSize: 9, fontWeight: "600" },
  plot: { flex: 1, height: 170, position: "relative", borderBottomWidth: 1, borderBottomColor: "#e6e9fa" },
  gridLine: { position: "absolute", left: 0, right: 0, borderTopWidth: 1, borderTopColor: "#e6e9fa" },
  chartLineSegment: { position: "absolute", height: 2, backgroundColor: "#7956f6", transformOrigin: "center" },
  chartPoint: { position: "absolute", width: 14, height: 14, borderWidth: 2, borderColor: "#6b43f3", borderRadius: 7, backgroundColor: "#ffffff" },
  xLabel: { position: "absolute", width: 54, color: "#596894", fontSize: 8, fontWeight: "600", textAlign: "center" },
  chartEmpty: { position: "absolute", top: 72, left: 0, right: 0, color: "#7180a7", fontSize: 11, textAlign: "center" },
  chartCaption: { minHeight: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  legendDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: "#7956f6" },
  legendText: { color: "#33416e", fontSize: 9, fontWeight: "600" },
  capturedText: { color: "#5636ce", fontSize: 10, fontWeight: "800" },

  analyticsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statusPanel: { flexGrow: 1, flexBasis: 280, minHeight: 205 },
  quickPanel: { flexGrow: 1, flexBasis: 280, minHeight: 205 },
  statusContent: { minHeight: 155, flexDirection: "row", alignItems: "center", justifyContent: "space-around", gap: 12, paddingTop: 5 },
  statusRing: { width: 116, height: 116, alignItems: "center", justifyContent: "center", borderRadius: 58, borderWidth: 18, borderColor: "#16c99f", backgroundColor: "#ffffff" },
  statusRingInner: { width: 76, height: 76, alignItems: "center", justifyContent: "center", borderRadius: 38, backgroundColor: "#ffffff" },
  statusRingValue: { color: "#101b56", fontSize: 18, fontWeight: "800" },
  statusRingLabel: { color: "#243264", fontSize: 9, fontWeight: "600" },
  statusLegend: { minWidth: 105, gap: 12 },
  statusLegendRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  statusLegendDot: { width: 10, height: 10, borderRadius: 5 },
  statusLegendLabel: { flex: 1, color: "#162258", fontSize: 11 },
  statusLegendValue: { color: "#111b54", fontSize: 11, fontWeight: "800" },
  quickActions: { gap: 6, marginTop: 6 },
  quickAction: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 8, borderWidth: 1, borderColor: "#e3e6f2", borderRadius: 10, backgroundColor: "#ffffff" },
  quickIcon: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 16, backgroundColor: "#edf2ff" },
  quickCopy: { flex: 1 },
  quickLabel: { color: "#1248d7", fontSize: 10, fontWeight: "800" },
  quickDetail: { marginTop: 2, color: "#243974", fontSize: 9 },

  transactionPanel: { minWidth: 0, borderWidth: 1, borderColor: "#e2e5f4", borderRadius: 14, backgroundColor: "#ffffff", paddingBottom: 8, overflow: "hidden" },
  tableHeading: { minHeight: 48, justifyContent: "center", paddingHorizontal: 12 },
  searchBox: { height: 42, flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 10, marginBottom: 8, paddingHorizontal: 10, borderWidth: 1, borderColor: "#dcdcff", borderRadius: 10 },
  searchInput: { flex: 1, color: "#13205a", fontSize: 12 },
  filterRow: { gap: 8, paddingHorizontal: 10, paddingBottom: 8 },
  filterGroup: { flexDirection: "row", gap: 5 },
  filterChip: { minHeight: 34, alignItems: "center", justifyContent: "center", paddingHorizontal: 11, borderWidth: 1, borderColor: "#dfe3f1", borderRadius: 17, backgroundColor: "#ffffff" },
  filterChipActive: { borderColor: "#7956f6", backgroundColor: "#f1efff" },
  filterChipText: { color: "#526078", fontSize: 10, fontWeight: "700" },
  filterChipTextActive: { color: "#6340ef" },
  tableActions: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 10, paddingBottom: 8 },
  sortRow: { alignItems: "center", gap: 6, paddingHorizontal: 10, paddingBottom: 8 },
  sortLabel: { color: "#647098", fontSize: 9, fontWeight: "700" },
  sortChip: { minHeight: 28, alignItems: "center", justifyContent: "center", paddingHorizontal: 8, borderWidth: 1, borderColor: "#dfe3f1", borderRadius: 14 },
  sortChipSelected: { borderColor: "#7956f6", backgroundColor: "#f1efff" },
  sortChipText: { color: "#526078", fontSize: 9, fontWeight: "700" },
  sortChipTextSelected: { color: "#6340ef" },
  viewAllButton: { height: 34, flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, borderWidth: 1, borderColor: "#dcdcff", borderRadius: 9, backgroundColor: "#f8f7ff" },
  viewAllText: { color: "#155dff", fontSize: 10, fontWeight: "800" },
  resetButton: { height: 34, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 9, borderWidth: 1, borderColor: "#dcdcff", borderRadius: 9, backgroundColor: "#ffffff" },
  resetText: { color: "#155dff", fontSize: 10, fontWeight: "800" },
  dataNote: { marginHorizontal: 10, marginBottom: 8, paddingVertical: 7, paddingHorizontal: 8, borderWidth: 1, borderColor: "#f1edff", borderRadius: 8, backgroundColor: "#faf9ff" },
  dataNoteText: { color: "#687394", fontSize: 9, lineHeight: 13 },

  orderCard: { marginHorizontal: 10, marginBottom: 8, gap: 8, padding: 11, borderWidth: 1, borderColor: "#e4e7f2", borderRadius: 12, backgroundColor: "#ffffff" },
  orderTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
  orderIdentity: { flex: 1, gap: 3 },
  transactionLink: { color: "#155dff", fontSize: 11, fontWeight: "800" },
  orderId: { color: "#38486d", fontSize: 10, fontWeight: "700" },
  studentName: { color: "#172b4d", fontSize: 13, fontWeight: "700" },
  muted: { color: "#71809b", fontSize: 10, lineHeight: 14 },
  orderRight: { alignItems: "flex-end", gap: 7 },
  amount: { color: "#172b4d", fontSize: 13, fontWeight: "800" },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 12 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusBadgeText: { fontSize: 9, fontWeight: "800" },
  orderBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  rowActions: { flexDirection: "row", gap: 5 },
  actionButton: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#e2e7f1", borderRadius: 8, backgroundColor: "#ffffff" },
  emptyState: { alignItems: "center", justifyContent: "center", gap: 5, minHeight: 120, padding: 18 },
  emptyTitle: { color: "#526078", fontSize: 12, fontWeight: "700" },
  pagination: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  pageButton: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#dce5f7", borderRadius: 9, backgroundColor: "#ffffff" },
  pageButtonDisabled: { opacity: 0.45 },
  pageText: { color: "#526078", fontSize: 10, fontWeight: "700" },

  modalBackdrop: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16, backgroundColor: "rgba(17,31,55,.58)" },
  modalCard: { width: "100%", maxWidth: 440, gap: 12, padding: 18, borderRadius: 16, backgroundColor: "#ffffff" },
  modalEyebrow: { color: "#2454e8", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  modalTitle: { marginTop: 3, color: "#172b4d", fontSize: 20, fontWeight: "800" },
  detailList: { gap: 8 },
  detailLine: { minHeight: 38, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, borderBottomWidth: 1, borderBottomColor: "#eef0f7" },
  detailLabel: { color: "#64748b", fontSize: 11 },
  detailValue: { flexShrink: 1, textAlign: "right", color: "#172b4d", fontSize: 11, fontWeight: "700" },
  detailStrong: { color: "#172b4d", fontWeight: "800" },
  fieldGroup: { gap: 7 },
  fieldLabel: { color: "#526078", fontSize: 12, fontWeight: "700" },
  fieldInput: { height: 44, paddingHorizontal: 11, borderWidth: 1, borderColor: "#dce3ee", borderRadius: 9, color: "#172b4d", fontSize: 13 },
  deleteText: { color: "#64748b", fontSize: 12, lineHeight: 18 },
  modalActions: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap", gap: 10, marginTop: 4 },
  modalButton: { minWidth: 92, height: 42, alignItems: "center", justifyContent: "center", paddingHorizontal: 14, borderRadius: 9 },
  modalButtonSecondary: { borderWidth: 1, borderColor: "#dce3ee", backgroundColor: "#ffffff" },
  modalButtonPrimary: { backgroundColor: "#2454e8" },
  modalButtonDisabled: { opacity: 0.55 },
  modalButtonText: { color: "#526078", fontSize: 12, fontWeight: "700" },
  modalButtonTextPrimary: { color: "#ffffff" },
  viewAllCard: { width: "100%", maxWidth: 520, maxHeight: "88%", padding: 16, borderRadius: 16, backgroundColor: "#ffffff" },
  viewAllHeader: { flexDirection: "row", justifyContent: "space-between", gap: 10, paddingBottom: 12 },
  viewAllCount: { marginTop: 4, color: "#71809b", fontSize: 10 },
  modalClose: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#e2e7f1", borderRadius: 17 },
  viewAllList: { maxHeight: 430 },
  viewAllRow: { minHeight: 72, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 7, padding: 10, borderWidth: 1, borderColor: "#e5e8f2", borderRadius: 10 },
  viewAllAmount: { alignItems: "flex-end", gap: 5 },
  closeAllButton: { alignSelf: "flex-end", marginTop: 10 },
});
