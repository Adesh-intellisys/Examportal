import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Bell, BookOpen, CalendarDays, ChartNoAxesColumn, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, CreditCard, Gift, GraduationCap, Home, LogOut, Menu, Percent, Pencil, Plus, Search, Settings, Sparkles, Tag, Ticket, Trash2, Trophy, Users, X } from "lucide-react-native";
import {
  Animated,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type OfferStatus = "Active" | "Inactive";
type StatusFilter = "All" | OfferStatus;

type Offer = {
  id: number;
  title: string;
  exam: string;
  plan: string;
  discount: number;
  startsOn: string;
  endsOn: string;
  status: OfferStatus;
  coupon: string;
};

type OfferDraft = Omit<Offer, "id" | "discount"> & {
  discount: string;
};

const initialOffers: Offer[] = [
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

const emptyDraft = (): OfferDraft => ({
  title: "",
  exam: "",
  plan: "",
  discount: "",
  startsOn: "",
  endsOn: "",
  status: "Active",
  coupon: "",
});

const adminSections = [
  [Home, "Dashboard"], [Users, "Users"], [CalendarDays, "Exams"],
  [ClipboardList, "Questions"], [CreditCard, "Subscriptions"], [Tag, "Offer"],
  [CreditCard, "Orders & Payments"], [Ticket, "Coupons"],
  [ChartNoAxesColumn, "Reports"], [Bell, "Notifications"],
  [Settings, "Settings & Support"], [LogOut, "Logout"],
] as const;

const offerIdeas = [
  { Icon: GraduationCap, label: "FMGE", description: "Special pricing on FMGE prep", search: "FMGE", background: "#eeeaff", border: "#e7e0ff", button: "#6650d8" },
  { Icon: CircleHelp, label: "JEE Offer", description: "A better deal on JEE courses", search: "JEE Offer", background: "#ffeaf2", border: "#f8dce7", button: "#cc4e88" },
  { Icon: BookOpen, label: "NEET Offer", description: "Save on NEET preparation", search: "NEET Offer", background: "#e2f8ef", border: "#d7f1e6", button: "#09a87d" },
  { Icon: GraduationCap, label: "CET Offer", description: "A fresh offer for CET learners", search: "CET Offer", background: "#e7f1ff", border: "#dce9fc", button: "#397bea" },
  { Icon: Gift, label: "Subscription Offer", description: "Unlock premium study access", search: "Subscription", background: "#fff0e1", border: "#f9e5d1", button: "#ed922b" },
  { Icon: CalendarDays, label: "Limited-time Offer", description: "A special deal while it lasts", search: "Limited-time", background: "#f2eaff", border: "#e8dcfb", button: "#8559d7" },
];

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function OfferField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: "default" | "numeric";
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType={keyboardType}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        style={styles.input}
        value={value}
      />
    </View>
  );
}

function OfferSelectField({
  label,
  value,
  placeholder,
  options,
  onSelect,
  isOpen,
  onToggle,
  onClose,
  openAbove = false,
}: {
  label: string;
  value: string;
  placeholder: string;
  options: readonly string[];
  onSelect: (value: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  openAbove?: boolean;
}) {
  const listOptions = placeholder ? [placeholder, ...options] : options;
  return (
    <View style={[styles.field, isOpen && styles.selectFieldOpen]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        accessibilityLabel={`${label}: ${value || placeholder}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onTouchStart={(event) => event.stopPropagation()}
        onPress={onToggle}
        style={styles.selectInput}
      >
        <Text style={[styles.selectText, !value && styles.datePlaceholder]}>{value || placeholder}</Text>
        <ChevronDown color="#17243a" size={15} />
      </Pressable>
      {isOpen && (
        <View style={[styles.selectOptions, openAbove && styles.selectOptionsAbove]}>
          {listOptions.map((option, index) => {
            const isPlaceholder = Boolean(placeholder) && index === 0;
            const isSelected = isPlaceholder ? !value : value === option;
            return (
              <Pressable
                accessibilityRole="button"
                key={`${option}-${index}`}
                onTouchStart={(event) => event.stopPropagation()}
                onPress={() => { onSelect(isPlaceholder ? "" : option); onClose(); }}
                style={[styles.selectOption, isSelected && (isPlaceholder ? styles.selectPlaceholderSelected : styles.selectOptionSelected)]}
              >
                <Text style={[styles.selectOptionText, isSelected && styles.selectOptionTextSelected, isPlaceholder && isSelected && styles.selectPlaceholderTextSelected]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const colors = {
  purple: "#6957ff",
  purpleDark: "#523dde",
  ink: "#101b3b",
  muted: "#777f99",
  border: "#e8eaf4",
  surface: "#ffffff",
  canvas: "#f7f8ff",
  green: "#16865f",
  blue: "#523dde",
  placeholder: "#8d96aa",
};

export default function AdminOffersScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const isCompact = windowWidth <= 560;
  const useCompactOfferRows = windowWidth < 900;
  const offerCardWidth = windowWidth <= 560 ? "48%" : windowWidth <= 1200 ? "31%" : "15%";
  const pageIntro = useRef(new Animated.Value(0)).current;
  const searchFocus = useRef(new Animated.Value(0)).current;
  const [offers, setOffers] = useState(initialOffers);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [isStatusMenuVisible, setIsStatusMenuVisible] = useState(false);
  const [openSelect, setOpenSelect] = useState<"exam" | "plan" | "status" | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [draft, setDraft] = useState<OfferDraft>(emptyDraft);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [activeDateField, setActiveDateField] = useState<"startsOn" | "endsOn" | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [formError, setFormError] = useState("");

  useEffect(() => {
    Animated.timing(pageIntro, {
      toValue: 1,
      duration: 420,
      useNativeDriver: true,
    }).start();
  }, [pageIntro]);

  const activeCount = offers.filter((offer) => offer.status === "Active").length;
  const inactiveCount = offers.length - activeCount;
  const averageDiscount = offers.length
    ? Math.round(offers.reduce((total, offer) => total + offer.discount, 0) / offers.length)
    : 0;

  const visibleOffers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return offers.filter((offer) => {
      const matchesSearch =
        !normalizedSearch ||
        [offer.title, offer.exam, offer.plan, offer.coupon]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesStatus = statusFilter === "All" || offer.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [offers, search, statusFilter]);
  const pageSize = 4;
  const pageCount = Math.max(1, Math.ceil(visibleOffers.length / pageSize));
  const displayedPage = Math.min(currentPage, pageCount);
  const pageOffers = visibleOffers.slice((displayedPage - 1) * pageSize, displayedPage * pageSize);

  function updateSearch(value: string) {
    setSearch(value);
    setCurrentPage(1);
  }

  function animateSearchFocus(focused: boolean) {
    Animated.timing(searchFocus, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }

  const searchFocusShadowStyle = {
    shadowColor: "#6957ff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: searchFocus.interpolate({ inputRange: [0, 1], outputRange: [0, 0.16] }),
    shadowRadius: searchFocus.interpolate({ inputRange: [0, 1], outputRange: [0, 8] }),
    elevation: searchFocus.interpolate({ inputRange: [0, 1], outputRange: [0, 3] }),
  };

  function closeForm() {
    setOpenSelect(null);
    setIsFormVisible(false);
    setEditingOffer(null);
    setDraft(emptyDraft());
    setActiveDateField(null);
    setFormError("");
  }

  function openNewOffer() {
    setOpenSelect(null);
    setEditingOffer(null);
    setDraft(emptyDraft());
    setActiveDateField(null);
    setFormError("");
    setIsFormVisible(true);
  }

  function openEditOffer(offer: Offer) {
    setOpenSelect(null);
    setEditingOffer(offer);
    setDraft({ ...offer, discount: String(offer.discount) });
    setActiveDateField(null);
    setFormError("");
    setIsFormVisible(true);
  }

  function saveOffer() {
    setFormError("");
    const exam = draft.exam.trim();
    const title = draft.title.trim() || `${exam} Offer`;
    const plan = draft.plan.trim();
    const coupon = draft.coupon.trim().toUpperCase();
    const discount = Number(draft.discount);
    const isValidDate = (value: string) =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

    if (!exam || !plan || !coupon) {
      setFormError("Complete the exam, subscription plan, and coupon code.");
      return;
    }

    if (!Number.isFinite(discount) || discount < 1 || discount > 100) {
      setFormError("Enter a discount between 1% and 100%.");
      return;
    }

    if (
      !isValidDate(draft.startsOn) ||
      !isValidDate(draft.endsOn) ||
      draft.endsOn < draft.startsOn
    ) {
      setFormError("Choose valid dates and make sure the end date is on or after the start date.");
      return;
    }

    const nextOffer: Offer = {
      ...draft,
      id: editingOffer?.id ?? Date.now(),
      title,
      exam,
      plan,
      discount,
      coupon,
    };

    if (editingOffer) {
      setOffers((current) =>
        current.map((offer) => (offer.id === editingOffer.id ? nextOffer : offer)),
      );
    } else {
      setOffers((current) => [nextOffer, ...current]);
    }
    closeForm();
  }

  function confirmDelete(offer: Offer) {
    Alert.alert("Delete offer?", `Remove "${offer.title}" from the offer list?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => setOffers((current) => current.filter((item) => item.id !== offer.id)),
      },
    ]);
  }

  function updateDraft(field: keyof OfferDraft, value: string) {
    setFormError("");
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function openDatePicker(field: "startsOn" | "endsOn") {
    const selected = draft[field] ? new Date(`${draft[field]}T00:00:00`) : new Date();
    setCalendarMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
    setActiveDateField((current) => current === field ? null : field);
  }

  function selectCalendarDate(day: number) {
    if (!activeDateField) return;
    const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    updateDraft(activeDateField, value);
    setActiveDateField(null);
  }

  function renderCalendar() {
    if (!activeDateField) return null;
    const firstWeekday = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay();
    const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
    const days = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
    return (
      <View style={styles.calendarPanel}>
        <View style={styles.calendarHeader}>
          <Pressable accessibilityLabel="Previous month" onPress={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))} style={styles.calendarNav}>
            <ChevronLeft size={16} color="#17243a" />
          </Pressable>
          <Text style={styles.calendarMonth}>{calendarMonth.toLocaleDateString("en", { month: "long", year: "numeric" })}</Text>
          <Pressable accessibilityLabel="Next month" onPress={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))} style={styles.calendarNav}>
            <ChevronRight size={16} color="#17243a" />
          </Pressable>
        </View>
        <View style={styles.calendarGrid}>
          {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <Text key={`weekday-${index}`} style={styles.calendarWeekday}>{day}</Text>)}
          {days.map((day, index) => day ? (
            <Pressable key={`day-${day}`} onPress={() => selectCalendarDate(day)} style={styles.calendarDay}>
              <Text style={styles.calendarDayText}>{day}</Text>
            </Pressable>
          ) : <View key={`empty-${index}`} style={styles.calendarDay} />)}
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Open admin menu"
          accessibilityRole="button"
          onPress={() => setIsMenuVisible(true)}
          style={styles.menuButton}
        >
          <Menu color="#17204c" size={22} />
        </Pressable>
        <Animated.View style={[styles.globalSearch, searchFocusShadowStyle, { borderColor: searchFocus.interpolate({ inputRange: [0, 1], outputRange: ["#e1dcff", "#8f7bff"] }) }]}>
          <Search color="#3525a9" size={17} />
          <TextInput accessibilityLabel="Search offers" onBlur={() => animateSearchFocus(false)} onChangeText={updateSearch} onFocus={() => animateSearchFocus(true)} placeholder="Search offers, exams..." placeholderTextColor="#687193" style={styles.globalSearchInput} value={search} />
        </Animated.View>
        <View style={styles.headerAccount}>
          <View style={styles.notificationIcon}>
          <Bell color="#101b4b" size={21} />
            <Text style={styles.notificationCount}>2</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </View>
          {!isCompact && <Text style={styles.headerName}>Akash</Text>}
          {!isCompact && <ChevronDown color="#101b4b" size={15} />}
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: pageIntro, transform: [{ translateY: pageIntro.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
      <ScrollView
        contentContainerStyle={styles.pageContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <View style={styles.heroGift}><Text style={styles.heroGiftEmoji}>🎁</Text><Sparkles color="#f0a324" size={15} style={styles.heroSparkle} /></View>
          <View style={styles.titleCopy}>
            <Text style={styles.eyebrow}>OFFER MANAGEMENT</Text>
            <Text style={styles.pageTitle}>Offers</Text>
            <Text style={styles.pageSubtitle}>Manage and configure special offers for users.</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={openNewOffer}
            style={styles.addButton}
          >
            <Plus color="#fff" size={17} /><Text style={styles.addButtonText}>Add Offer</Text>
          </Pressable>
        </View>

        <View style={[styles.statsGrid, isCompact && styles.statsGridCompact]}>
          <View style={[styles.statCard, isCompact && styles.statCardCompact, styles.totalCard]}>
            <View style={[styles.statIcon, isCompact && styles.statIconCompact, styles.totalStatIcon]}><Gift color="#a96600" size={22} /></View>
            <View style={styles.statCopy}>
              <Text style={[styles.statLabel, isCompact && styles.statLabelCompact]}>Total Offers</Text>
              <View style={[styles.statValueRow, isCompact && styles.statValueRowCompact]}>
                <Text style={[styles.statValue, isCompact && styles.statValueCompact]}>{offers.length}</Text>
                <View style={styles.statNoteRow}><ArrowRight color="#198f67" size={13} /><Text style={[styles.statNote, isCompact && styles.statNoteCompact]}>+2 This Month</Text></View>
              </View>
            </View>
            <Gift color="#bd720e" size={64} style={styles.statDecoration} />
          </View>
          <View style={[styles.statCard, isCompact && styles.statCardCompact, styles.activeCard]}>
            <View style={[styles.statIcon, isCompact && styles.statIconCompact, styles.activeStatIcon]}><Check color="#079667" size={22} /></View>
            <View style={styles.statCopy}>
              <Text style={[styles.statLabel, isCompact && styles.statLabelCompact]}>Active Offers</Text>
              <View style={[styles.statValueRow, isCompact && styles.statValueRowCompact]}>
                <Text style={[styles.statValue, isCompact && styles.statValueCompact]}>{activeCount}</Text>
                <Text style={[styles.statNote, isCompact && styles.statNoteCompact]}>{offers.length ? Math.round(activeCount / offers.length * 100) : 0}% Active</Text>
              </View>
            </View>
            <Check color="#159f79" size={64} style={styles.statDecoration} />
          </View>
          <View style={[styles.statCard, isCompact && styles.statCardCompact, styles.inactiveCard]}>
            <View style={[styles.statIcon, isCompact && styles.statIconCompact, styles.inactiveStatIcon]}><ArrowDown color="#8e9db7" size={22} /></View>
            <View style={styles.statCopy}>
              <Text style={[styles.statLabel, isCompact && styles.statLabelCompact]}>Inactive Offers</Text>
              <View style={[styles.statValueRow, isCompact && styles.statValueRowCompact]}>
                <Text style={[styles.statValue, isCompact && styles.statValueCompact]}>{inactiveCount}</Text>
                <Text style={[styles.statNote, styles.statNoteBlue, isCompact && styles.statNoteCompact]}>{offers.length ? Math.round(inactiveCount / offers.length * 100) : 0}% Inactive</Text>
              </View>
            </View>
            <ArrowDown color="#3974ce" size={64} style={styles.statDecoration} />
          </View>
          <View style={[styles.statCard, isCompact && styles.statCardCompact, styles.averageCard]}>
            <View style={[styles.statIcon, isCompact && styles.statIconCompact, styles.averageStatIcon]}><Percent color="#fff" size={22} /></View>
            <View style={styles.statCopy}>
              <Text style={[styles.statLabel, isCompact && styles.statLabelCompact]}>Average Discount</Text>
              <View style={[styles.statValueRow, isCompact && styles.statValueRowCompact]}>
                <Text style={[styles.statValue, isCompact && styles.statValueCompact]}>{averageDiscount}%</Text>
                <Text style={[styles.statNote, styles.statNotePink, isCompact && styles.statNoteCompact]}>Across all offers</Text>
              </View>
            </View>
            <Trophy color="#e84584" size={64} style={styles.statDecoration} />
          </View>
        </View>

        <View style={styles.offerListSection}>
        <View style={[styles.listHeading, isCompact && styles.listHeadingNarrow]}>
          <Text style={styles.sectionTitle}>Offer List</Text>
          <View style={styles.listControls}>
            <Animated.View style={[styles.tableSearch, searchFocusShadowStyle, { borderColor: searchFocus.interpolate({ inputRange: [0, 1], outputRange: ["#e5e8f2", "#8f7bff"] }) }]}>
              <Search color="#818ba3" size={16} />
              <TextInput
                accessibilityLabel="Search offer list"
                onChangeText={updateSearch}
                onBlur={() => animateSearchFocus(false)}
                onFocus={() => animateSearchFocus(true)}
                placeholder="Search offers..."
                placeholderTextColor={colors.placeholder}
                style={styles.tableSearchInput}
                value={search}
              />
            </Animated.View>
            <Pressable
              accessibilityLabel={`Filter offers: ${statusFilter === "All" ? "All Status" : statusFilter}`}
              accessibilityRole="button"
              onPress={() => setIsStatusMenuVisible(true)}
              style={styles.statusFilterButton}
            >
              <Text style={styles.statusFilterText}>{statusFilter === "All" ? "All Status" : statusFilter}</Text>
              <ChevronDown color="#303951" size={15} />
            </Pressable>
          </View>
        </View>

        {visibleOffers.length ? (
          <View style={styles.tableCard}>
            {useCompactOfferRows ? (
              <View style={styles.compactOfferList}>
                {pageOffers.map((offer, index) => (
                  <View key={offer.id} style={styles.compactOfferCard}>
                    <View style={styles.compactOfferTop}>
                      <View style={styles.compactOfferNameWrap}>
                        <Text style={styles.compactOfferIndex}>{(displayedPage - 1) * pageSize + index + 1}</Text>
                        <Text numberOfLines={1} style={styles.compactOfferName}>{offer.title}</Text>
                      </View>
                      <Pressable accessibilityLabel={`Set ${offer.title} ${offer.status === "Active" ? "inactive" : "active"}`} onPress={() => setOffers((items) => items.map((item) => item.id === offer.id ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" } : item))} style={[styles.statusBadge, offer.status === "Active" ? styles.activeBadge : styles.inactiveBadge]}>
                        <View style={[styles.statusDot, offer.status === "Active" ? styles.activeDot : styles.inactiveDot]} /><Text style={[styles.statusText, offer.status === "Active" ? styles.activeText : styles.inactiveText]}>{offer.status}</Text>
                      </Pressable>
                    </View>
                    <View style={styles.compactOfferDetails}>
                      <View style={styles.compactOfferDetail}><Text style={styles.compactDetailLabel}>Applies to</Text><Text numberOfLines={1} style={styles.compactDetailValue}>{offer.exam}</Text></View>
                      <View style={styles.compactOfferDetail}><Text style={styles.compactDetailLabel}>Plan</Text><Text numberOfLines={1} style={styles.compactDetailValue}>{offer.plan}</Text></View>
                      <View style={styles.compactOfferDetail}><Text style={styles.compactDetailLabel}>Discount</Text><Text style={[styles.compactDetailValue, styles.discountValue]}>{offer.discount}% OFF</Text></View>
                      <View style={styles.compactOfferDetail}><Text style={styles.compactDetailLabel}>Validity</Text><Text numberOfLines={1} style={styles.compactDetailValue}>{formatDate(offer.startsOn)} - {formatDate(offer.endsOn)}</Text></View>
                    </View>
                    <View style={styles.compactOfferBottom}>
                      <Text style={styles.couponCode}>{offer.coupon}</Text>
                      <View style={styles.rowActions}>
                        <Pressable accessibilityLabel={`Edit ${offer.title}`} onPress={() => openEditOffer(offer)} style={styles.rowAction}><Pencil color="#1e3a8a" size={17} /></Pressable>
                        <Pressable accessibilityLabel={`Delete ${offer.title}`} onPress={() => confirmDelete(offer)} style={styles.rowAction}><Trash2 color="#991b1b" size={17} /></Pressable>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.tableContent}>
                <View style={styles.tableLabels}>
                  <View style={[styles.tableLabel, styles.labelNumber]} />
                  <View style={[styles.tableLabel, styles.labelTitle]}><Tag color="#6355db" size={14} /><Text style={styles.tableLabelText}>Offer Title</Text></View>
                  <View style={[styles.tableLabel, styles.labelExam]}><GraduationCap color="#6355db" size={14} /><Text style={styles.tableLabelText}>Exam</Text></View>
                  <View style={[styles.tableLabel, styles.labelPlan]}><CreditCard color="#6355db" size={14} /><Text style={styles.tableLabelText}>Subscription Plan</Text></View>
                  <View style={[styles.tableLabel, styles.labelDiscount]}><Text style={styles.percentLabel}>%</Text><Text style={styles.tableLabelText}>Discount</Text></View>
                  <View style={[styles.tableLabel, styles.labelValidity]}><CalendarDays color="#6355db" size={14} /><Text style={styles.tableLabelText}>Validity</Text></View>
                  <View style={[styles.tableLabel, styles.labelStatus]}><Check color="#6355db" size={14} /><Text style={styles.tableLabelText}>Offer Status</Text></View>
                  <View style={[styles.tableLabel, styles.labelCoupon]}><Ticket color="#6355db" size={14} /><Text style={styles.tableLabelText}>Coupon Code</Text></View>
                  <View style={[styles.tableLabel, styles.labelActions]}><Settings color="#6355db" size={14} /><Text style={styles.tableLabelText}>Actions</Text></View>
                </View>
                <View style={styles.tableHeader}>
                  <Text style={[styles.tableHeaderText, styles.colNumber]}>#</Text>
                  <Text style={[styles.tableHeaderText, styles.colTitle]}>Title</Text>
                  <Text style={[styles.tableHeaderText, styles.colExam]}>Applies To</Text>
                  <Text style={[styles.tableHeaderText, styles.colPlan]}>Plan</Text>
                  <Text style={[styles.tableHeaderText, styles.colDiscount]}>Discount</Text>
                  <Text style={[styles.tableHeaderText, styles.colValidity]}>Validity</Text>
                  <Text style={[styles.tableHeaderText, styles.colStatus]}>Status</Text>
                  <Text style={[styles.tableHeaderText, styles.colCoupon]}>Coupon Code</Text>
                  <Text style={[styles.tableHeaderText, styles.colActions]}>Actions</Text>
                </View>
                {pageOffers.map((offer, index) => (
                  <View key={offer.id} style={styles.tableRow}>
                    <Text style={[styles.tableCell, styles.colNumber]}>{(displayedPage - 1) * pageSize + index + 1}</Text>
                    <Text numberOfLines={1} style={[styles.tableCell, styles.colTitle, styles.tableOfferTitle]}>{offer.title}</Text>
                    <Text style={[styles.tableCell, styles.colExam]}>{offer.exam}</Text>
                    <Text numberOfLines={1} style={[styles.tableCell, styles.colPlan]}>{offer.plan}</Text>
                    <Text style={[styles.tableCell, styles.colDiscount, styles.discountValue]}>{offer.discount}% OFF</Text>
                    <Text style={[styles.tableCell, styles.colValidity]}>{formatDate(offer.startsOn)} - {formatDate(offer.endsOn)}</Text>
                    <Pressable accessibilityLabel={`Set ${offer.title} ${offer.status === "Active" ? "inactive" : "active"}`} onPress={() => setOffers((items) => items.map((item) => item.id === offer.id ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" } : item))} style={[styles.statusBadge, styles.colStatus, offer.status === "Active" ? styles.activeBadge : styles.inactiveBadge]}>
                      <View style={[styles.statusDot, offer.status === "Active" ? styles.activeDot : styles.inactiveDot]} /><Text style={[styles.statusText, offer.status === "Active" ? styles.activeText : styles.inactiveText]}>{offer.status}</Text>
                    </Pressable>
                    <Text style={[styles.tableCell, styles.colCoupon, styles.couponCode]}>{offer.coupon}</Text>
                    <View style={[styles.rowActions, styles.colActions]}>
                      <Pressable accessibilityLabel={`Edit ${offer.title}`} onPress={() => openEditOffer(offer)} style={styles.rowAction}><Pencil color="#1e3a8a" size={17} /></Pressable>
                      <Pressable accessibilityLabel={`Delete ${offer.title}`} onPress={() => confirmDelete(offer)} style={styles.rowAction}><Trash2 color="#991b1b" size={17} /></Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )}
            <View style={styles.tableFooter}>
              <Text style={styles.tableFooterText}>Showing {visibleOffers.length ? (displayedPage - 1) * pageSize + 1 : 0} - {Math.min(displayedPage * pageSize, visibleOffers.length)} of {visibleOffers.length} Offers</Text>
              {pageCount > 1 && <View style={styles.pagination}>
                <Pressable accessibilityLabel="Previous page" disabled={displayedPage === 1} onPress={() => setCurrentPage((page) => Math.max(1, page - 1))} style={styles.pageButton}><ChevronLeft color={displayedPage === 1 ? "#b7bbca" : "#6e63dc"} size={15} /></Pressable>
                <Text style={styles.pageNumber}>{displayedPage}</Text>
                <Pressable accessibilityLabel="Next page" disabled={displayedPage === pageCount} onPress={() => setCurrentPage((page) => Math.min(pageCount, page + 1))} style={styles.pageButton}><ChevronRight color={displayedPage === pageCount ? "#b7bbca" : "#6e63dc"} size={15} /></Pressable>
              </View>}
            </View>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No offers found</Text>
            <Text style={styles.emptyDescription}>
              Try another search or add an offer to get started.
            </Text>
          </View>
        )}

        </View>

        <View style={styles.possibleOffers}>
          <View style={styles.possibleHeading}>
            <View style={styles.possibleTitleRow}><Gift color="#f0a324" size={19} /><Text style={styles.possibleOffersTitle}>Possible Offers</Text></View>
            <Pressable accessibilityRole="button" onPress={() => updateSearch("")} style={styles.viewAllButton}>
              <Text style={styles.viewAllText}>View All</Text><ArrowRight color="#5848cf" size={14} />
            </Pressable>
          </View>
          <View style={styles.offerTypeGrid}>
            {offerIdeas.map(({ Icon, label, description, search: searchValue, background, border, button }) => (
              <View key={label} style={[styles.offerTypeCard, { width: offerCardWidth, backgroundColor: background, borderColor: border }]}>
                <View style={styles.offerTypeTop}>
                  <View style={styles.offerIdeaIcon}><Icon color="#5145c4" size={17} /></View>
                  <Text numberOfLines={1} style={styles.offerTypeTitle}>{label}</Text>
                </View>
                <Text style={styles.offerTypeDescription}>{description}</Text>
                <Icon color="#7860e8" size={46} style={styles.offerTypeWatermark} />
                <Pressable accessibilityRole="button" onPress={() => updateSearch(searchValue)} style={[styles.getOfferButton, { backgroundColor: button }]}>
                  <Text style={styles.getOfferText}>Get Offer</Text><ArrowRight color="#fff" size={12} />
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      </Animated.View>
      <Modal
        animationType="fade"
        onRequestClose={() => setIsStatusMenuVisible(false)}
        transparent
        visible={isStatusMenuVisible}
      >
        <Pressable accessibilityLabel="Close status filter" onPress={() => setIsStatusMenuVisible(false)} style={styles.statusMenuBackdrop}>
          <View style={styles.statusMenu}>
            {(["All", "Active", "Inactive"] as StatusFilter[]).map((option) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: statusFilter === option }}
                key={option}
                onPress={() => { setStatusFilter(option); setCurrentPage(1); setIsStatusMenuVisible(false); }}
                style={[styles.statusMenuOption, statusFilter === option && styles.statusMenuOptionSelected]}
              >
                <Text style={[styles.statusMenuOptionText, statusFilter === option && styles.statusMenuOptionTextSelected]}>{option === "All" ? "All Status" : option}</Text>
                {statusFilter === option && <Check color="#6752e8" size={16} />}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        animationType="fade"
        onRequestClose={closeForm}
        transparent
        visible={isFormVisible}
      >
        <View style={[styles.modalBackdrop, isCompact && styles.modalBackdropCompact]}>
          <SafeAreaView edges={["bottom"]} style={styles.modalSafeArea}>
            <View style={[styles.modalSheet, isCompact && styles.modalSheetCompact]}>
              <View style={styles.modalHeading}>
                <View>
                  <Text style={styles.modalKicker}>OFFER MANAGEMENT</Text>
                  <Text style={styles.modalTitle}>
                    {editingOffer ? "Edit Offer" : "Create an Offer"}
                  </Text>
                  <Text style={styles.modalSubtitle}>Enter offer details below</Text>
                </View>
                <Pressable
                  accessibilityLabel="Close offer form"
                  accessibilityRole="button"
                  onPress={closeForm}
                  style={styles.closeButton}
                >
                  <X color="#777f95" size={19} />
                </Pressable>
              </View>
              <ScrollView
                key={`${editingOffer?.id ?? "new"}-${isFormVisible}`}
                keyboardShouldPersistTaps="always"
                nestedScrollEnabled
                onScrollBeginDrag={() => openSelect && setOpenSelect(null)}
                onTouchStart={() => openSelect && setOpenSelect(null)}
                showsVerticalScrollIndicator={false}
                style={styles.formScroll}
              >
                <View style={[styles.formRow, (openSelect === "exam" || openSelect === "plan") && styles.formRowOpen, isCompact && styles.formRowCompact]}>
                  <View style={styles.formColumn}>
                    <OfferSelectField
                      isOpen={openSelect === "exam"}
                      label="Exam"
                      onClose={() => setOpenSelect(null)}
                      onSelect={(value) => updateDraft("exam", value)}
                      onToggle={() => setOpenSelect((current) => current === "exam" ? null : "exam")}
                      options={["All Exams", "FMGE", "JEE", "NEET", "MHT-CET"]}
                      placeholder="Select exam"
                      value={draft.exam}
                    />
                  </View>
                  <View style={styles.formColumn}>
                    <OfferSelectField
                      isOpen={openSelect === "plan"}
                      label="Subscription Plan"
                      onClose={() => setOpenSelect(null)}
                      onSelect={(value) => updateDraft("plan", value)}
                      onToggle={() => setOpenSelect((current) => current === "plan" ? null : "plan")}
                      options={["Basic Plan", "Standard Plan", "Premium Plan", "Annual Plan"]}
                      placeholder="Select subscription plan"
                      value={draft.plan}
                    />
                  </View>
                </View>
                <View style={[styles.formRow, isCompact && styles.formRowCompact]}>
                  <View style={styles.formColumn}>
                    <OfferField
                      keyboardType="numeric"
                      label="Discount (%)"
                      onChangeText={(value) => updateDraft("discount", value)}
                      placeholder="1-100"
                      value={draft.discount}
                    />
                  </View>
                  <View style={styles.formColumn}>
                    <OfferField
                      label="Coupon Code"
                      onChangeText={(value) => updateDraft("coupon", value)}
                      placeholder="e.g. NEET20"
                      value={draft.coupon}
                    />
                  </View>
                </View>
                <View style={[styles.formRow, isCompact && styles.formRowCompact]}>
                  <View style={styles.formColumn}>
                    <View style={styles.field}>
                      <Text style={styles.fieldLabel}>Start Date</Text>
                      <Pressable accessibilityRole="button" accessibilityLabel="Choose start date" onPress={() => openDatePicker("startsOn")} style={styles.dateInput}>
                        <Text style={[styles.dateInputText, !draft.startsOn && styles.datePlaceholder]}>{draft.startsOn || "YYYY-MM-DD"}</Text>
                        <CalendarDays size={15} color="#596273" />
                      </Pressable>
                      {activeDateField === "startsOn" && renderCalendar()}
                    </View>
                  </View>
                  <View style={styles.formColumn}>
                    <View style={styles.field}>
                      <Text style={styles.fieldLabel}>End Date</Text>
                      <Pressable accessibilityRole="button" accessibilityLabel="Choose end date" onPress={() => openDatePicker("endsOn")} style={styles.dateInput}>
                        <Text style={[styles.dateInputText, !draft.endsOn && styles.datePlaceholder]}>{draft.endsOn || "YYYY-MM-DD"}</Text>
                        <CalendarDays size={15} color="#596273" />
                      </Pressable>
                      {activeDateField === "endsOn" && renderCalendar()}
                    </View>
                  </View>
                </View>
                <View style={[styles.formRow, openSelect === "status" && styles.formRowOpen, isCompact && styles.formRowCompact]}>
                  <View style={styles.formColumn}>
                    <OfferSelectField
                      isOpen={openSelect === "status"}
                      label="Offer Status"
                      onClose={() => setOpenSelect(null)}
                      onSelect={(value) => updateDraft("status", value)}
                      onToggle={() => setOpenSelect((current) => current === "status" ? null : "status")}
                      options={["Active", "Inactive"]}
                      openAbove
                      placeholder=""
                      value={draft.status}
                    />
                  </View>
                  {!isCompact && <View style={styles.formColumn} />}
                </View>
              </ScrollView>
              {!!formError && <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text>}
              <View style={styles.modalActions}>
                <Pressable onPress={closeForm} style={styles.cancelButton}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
                <Pressable onPress={saveOffer} style={styles.saveButton}>
                  <Text style={styles.saveButtonText}>
                    {editingOffer ? "Save changes" : "Save Offer"}
                  </Text>
                </Pressable>
              </View>
            </View>
          </SafeAreaView>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        onRequestClose={() => setIsMenuVisible(false)}
        transparent
        visible={isMenuVisible}
      >
        <View style={styles.drawerBackdrop}>
          <Pressable
            accessibilityLabel="Close admin menu"
            onPress={() => setIsMenuVisible(false)}
            style={styles.drawerDismiss}
          />
          <SafeAreaView edges={["top", "bottom"]} style={styles.drawer}>
            <View style={styles.drawerBrandRow}>
              <View style={styles.drawerBrandMark}><GraduationCap color="#d4c9ff" size={25} /></View>
              <View><Text style={styles.drawerBrand}>EduPrep</Text><Text style={styles.drawerCaption}>Admin Panel</Text></View>
            </View>
            <ScrollView contentContainerStyle={styles.drawerSections}>
              {adminSections.map(([Icon, section]) => (
                <Pressable
                  key={section}
                  onPress={() => setIsMenuVisible(false)}
                  style={[
                    styles.drawerItem,
                    section === "Offer" && styles.drawerItemSelected,
                  ]}
                >
                  <Icon color={section === "Offer" ? "#fff" : "#c6d0e8"} size={18} />
                  <Text
                    style={[
                      styles.drawerItemText,
                      section === "Offer" && styles.drawerItemTextSelected,
                    ]}
                  >
                    {section}
                  </Text>
                </Pressable>
              ))}
              <View style={styles.drawerPromo}>
                <Trophy color="#ffc248" size={34} />
                <Text style={styles.drawerPromoTitle}>Grow Your Platform</Text>
                <Text style={styles.drawerPromoBody}>Manage offers and boost enrollments!</Text>
                <View style={styles.drawerPromoButton}><Text style={styles.drawerPromoButtonText}>View Analytics</Text><ArrowRight color="#fff" size={13} /></View>
              </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  header: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    gap: 8,
    backgroundColor: "#ffffff",
    borderBottomColor: "#ececf7",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  menuButton: {
    width: 36,
    height: 40,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  menuIcon: {
    color: colors.surface,
    fontSize: 21,
  },
  headerAccount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  notificationIcon: { position: "relative", width: 28, height: 34, alignItems: "center", justifyContent: "center" },
  notificationCount: { position: "absolute", top: 0, right: 0, minWidth: 15, height: 15, paddingHorizontal: 3, color: "#fff", backgroundColor: "#fa5275", borderRadius: 8, fontSize: 9, textAlign: "center", overflow: "hidden" },
  headerName: { color: "#101b4b", fontSize: 10, fontWeight: "700" },
  headerBell: {
    color: colors.surface,
    fontSize: 22,
  },
  avatar: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eee8ff",
    borderColor: "#fff",
    borderWidth: 2,
    borderRadius: 17,
  },
  avatarText: {
    color: colors.purpleDark,
    fontSize: 15,
    fontWeight: "700",
  },
  pageContent: {
    width: "100%",
    maxWidth: 1600,
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 36,
  },
  titleRow: {
    minHeight: 104,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 14,
    padding: 12,
    backgroundColor: "#ebe5ff",
    borderColor: "#e2dcff",
    borderWidth: 1,
    borderRadius: 17,
    elevation: 2,
  },
  eyebrow: { marginBottom: 2, color: "#7256dc", fontSize: 8, fontWeight: "800", letterSpacing: 1.1 },
  heroGiftEmoji: { fontSize: 42, textShadowColor: "rgba(79,48,181,0.25)", textShadowOffset: { width: 0, height: 5 }, textShadowRadius: 7 },
  heroSparkle: { position: "absolute", top: 3, right: 1 },
  titleCopy: {
    flex: 1,
  },
  pageTitle: {
    color: colors.ink,
    fontSize: 25,
    fontWeight: "800",
  },
  pageSubtitle: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 10,
  },
  addButton: {
    minHeight: 42,
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9,
    backgroundColor: colors.purple,
    borderRadius: 13,
    elevation: 4,
  },
  addButtonText: {
    color: colors.surface,
    fontSize: 10,
    fontWeight: "700",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 7,
    marginBottom: 15,
  },
  statsGridCompact: { flexDirection: "column", gap: 8 },
  statCard: {
    position: "relative",
    minHeight: 112,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    justifyContent: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 2,
  },
  statCardCompact: { minHeight: 76, gap: 12, paddingHorizontal: 14, paddingVertical: 10 },
  statCopy: { zIndex: 1, flex: 1, minWidth: 0 },
  statValueRow: { alignItems: "flex-start" },
  statValueRowCompact: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  statIcon: {
    width: 54,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    elevation: 3,
  },
  statIconCompact: { width: 43, height: 43, borderRadius: 22 },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  activeDot: {
    backgroundColor: "#22c55e",
  },
  inactiveDot: {
    backgroundColor: "#c5c1c8",
  },
  statLabel: {
    marginBottom: 3,
    color: colors.ink,
    fontSize: 13,
    fontWeight: "600",
  },
  statLabelCompact: { marginBottom: 1, fontSize: 12 },
  statValue: {
    marginTop: 0,
    color: colors.ink,
    fontSize: 31,
    fontWeight: "800",
  },
  statValueCompact: { fontSize: 22 },
  statNote: {
    color: colors.green,
    fontSize: 11,
    fontWeight: "700",
  },
  statNoteBlue: { color: "#3874cf" },
  statNoteCompact: { fontSize: 10, textAlign: "right" },
  statNoteRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  statDecoration: { position: "absolute", right: 8, bottom: 3, opacity: 0.12 },
  listHeading: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  listHeadingNarrow: { flexDirection: "column", alignItems: "stretch", gap: 10 },
  listControls: { flexDirection: "row", alignItems: "center", gap: 8 },
  tableSearch: { height: 38, flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 10, backgroundColor: "#fafbff", borderColor: "#e5e8f2", borderWidth: 1, borderRadius: 10 },
  tableSearchInput: { flex: 1, minWidth: 0, padding: 0, color: colors.ink, fontSize: 11, borderWidth: 0, outlineStyle: "none" },
  statusFilterButton: { height: 38, minWidth: 102, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6, paddingHorizontal: 9, backgroundColor: "#fff", borderColor: "#e5e8f2", borderWidth: 1, borderRadius: 10 },
  statusMenuBackdrop: { flex: 1, justifyContent: "center", alignItems: "flex-end", paddingHorizontal: 20, backgroundColor: "rgba(11,20,46,0.22)" },
  statusMenu: { width: 184, padding: 6, backgroundColor: "#fff", borderColor: "#e4e5f1", borderWidth: 1, borderRadius: 14, shadowColor: "#17204c", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 18, elevation: 8 },
  statusMenuOption: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, borderRadius: 9 },
  statusMenuOptionSelected: { backgroundColor: "#f0edff" },
  statusMenuOptionText: { color: "#303951", fontSize: 14, fontWeight: "600" },
  statusMenuOptionTextSelected: { color: "#5943d1", fontWeight: "700" },
  statusFilterText: { color: "#303951", fontSize: 10, fontWeight: "600" },
  sectionTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800",
    paddingLeft: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.purple,
  },
  offerListSection: {
    marginBottom: 15,
    paddingHorizontal: 9,
    paddingTop: 8,
    paddingBottom: 9,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
  },
  resultsCount: {
    color: colors.muted,
    fontSize: 11,
  },
  searchInput: {
    minHeight: 39,
    marginBottom: 10,
    paddingHorizontal: 13,
    color: colors.ink,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 9,
    borderWidth: 1,
    fontSize: 13,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 13,
  },
  filterButton: {
    minHeight: 32,
    minWidth: 66,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    backgroundColor: "#efedf1",
    borderRadius: 17,
  },
  filterButtonSelected: {
    backgroundColor: colors.purple,
  },
  filterText: {
    color: "#615b65",
    fontSize: 11,
    fontWeight: "600",
  },
  filterTextSelected: {
    color: colors.surface,
  },
  offerList: {
    gap: 10,
  },
  offerCard: {
    padding: 14,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
  },
  offerCardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  offerTitleGroup: {
    flex: 1,
  },
  offerTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "700",
  },
  offerExam: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 11,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 15,
  },
  activeBadge: {
    backgroundColor: "#e9f8ee",
  },
  inactiveBadge: {
    backgroundColor: "#f0eef1",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },
  activeText: {
    color: colors.green,
  },
  inactiveText: {
    color: colors.muted,
  },
  offerDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },
  detailBlock: {
    flex: 1,
  },
  discountBlock: {
    alignItems: "flex-end",
  },
  detailLabel: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  detailValue: {
    marginTop: 4,
    color: colors.ink,
    fontSize: 12,
    fontWeight: "600",
  },
  discountValue: {
    marginTop: 0,
    color: colors.ink,
    fontSize: 10,
    fontWeight: "800",
  },
  offerMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  validity: {
    flex: 1,
    color: colors.muted,
    fontSize: 10,
  },
  couponCode: {
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 5,
    color: "#5145c4",
    backgroundColor: "#f0edff",
    borderColor: "#b9a7ff",
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 9,
    fontSize: 10,
    fontWeight: "700",
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 10,
  },
  editButton: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 11,
    backgroundColor: "#f1edf4",
    borderRadius: 7,
  },
  editButtonText: {
    color: colors.purple,
    fontSize: 11,
    fontWeight: "700",
  },
  deleteButton: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 11,
    backgroundColor: "#fff0f1",
    borderRadius: 7,
  },
  deleteButtonText: {
    color: "#bd4051",
    fontSize: 11,
    fontWeight: "700",
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 32,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 11,
    borderWidth: 1,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "700",
  },
  emptyDescription: {
    marginTop: 5,
    color: colors.muted,
    fontSize: 12,
    textAlign: "center",
  },
  possibleOffers: {
    marginTop: 2,
    padding: 12,
    backgroundColor: "#faf8ff",
    borderColor: "#eae9f6",
    borderWidth: 1,
    borderRadius: 18,
    elevation: 2,
  },
  possibleOffersTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800",
  },
  possibleHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 11 },
  viewAllButton: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 5, paddingLeft: 8 },
  viewAllText: { color: "#5848cf", fontSize: 11, fontWeight: "700" },
  offerTypeGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 8 },
  offerTypeCard: { minHeight: 116, justifyContent: "space-between", padding: 11, borderWidth: 1, borderRadius: 16, overflow: "hidden", elevation: 2 },
  offerTypeTop: { flexDirection: "row", alignItems: "center", gap: 7 },
  offerIdeaIcon: { width: 27, height: 27, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.65)", borderRadius: 8 },
  offerTypeTitle: { flex: 1, color: "#202947", fontSize: 10, fontWeight: "700" },
  offerTypeDescription: { zIndex: 1, maxWidth: 150, marginTop: 3, color: "#384263", fontSize: 9, lineHeight: 13 },
  offerTypeWatermark: { position: "absolute", right: 7, bottom: 8, opacity: 0.14, transform: [{ rotate: "-12deg" }] },
  getOfferButton: { zIndex: 1, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 20 },
  getOfferText: { color: "#fff", fontSize: 9, fontWeight: "700" },
  offerTypes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 11,
  },
  offerTypeChip: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    backgroundColor: colors.surface,
    borderRadius: 14,
  },
  offerTypeText: {
    color: colors.purple,
    fontSize: 10,
    fontWeight: "600",
  },
  modalBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
    backgroundColor: "rgba(25, 31, 44, 0.52)",
  },
  modalBackdropCompact: { padding: 10 },
  modalSafeArea: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  modalSheet: {
    width: "100%",
    maxWidth: 500,
    maxHeight: "90%",
    paddingHorizontal: 20,
    paddingTop: 19,
    backgroundColor: colors.surface,
    borderColor: "#e5defd",
    borderWidth: 1,
    borderRadius: 20,
    boxShadow: "0 24px 64px rgba(42, 28, 106, 0.28)",
    overflow: "visible",
  },
  modalSheetCompact: { paddingHorizontal: 17, paddingTop: 20 },
  modalHeading: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginTop: -19,
    marginHorizontal: -20,
    marginBottom: 16,
    paddingTop: 21,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: "#f5f2ff",
    borderBottomColor: "#eee9ff",
    borderBottomWidth: 1,
  },
  modalTitle: {
    color: "#17243a",
    fontSize: 20,
    fontWeight: "800",
  },
  modalKicker: { alignSelf: "flex-start", marginBottom: 6, paddingHorizontal: 9, paddingVertical: 3, color: "#7056e8", backgroundColor: "#eae4ff", borderRadius: 10, fontSize: 9, fontWeight: "800", letterSpacing: 1.2, overflow: "hidden" },
  modalSubtitle: {
    marginTop: 3,
    color: "#667085",
    fontSize: 13,
  },
  closeButton: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    borderRadius: 14,
  },
  closeButtonText: {
    color: "#17243a",
    fontSize: 19,
    lineHeight: 22,
  },
  field: {
    position: "relative",
    marginBottom: 10,
  },
  formRow: { flexDirection: "row", gap: 12 },
  formRowOpen: { position: "relative", zIndex: 40, elevation: 40 },
  formRowCompact: { flexDirection: "column", gap: 0 },
  formColumn: { position: "relative", flex: 1, minWidth: 0, overflow: "visible" },
  formScroll: { flexShrink: 1 },
  fieldLabel: {
    marginBottom: 5,
    color: "#303754",
    fontSize: 11,
    fontWeight: "700",
  },
  input: {
    minHeight: 39,
    paddingHorizontal: 12,
    color: colors.ink,
    backgroundColor: colors.surface,
    borderColor: "#e1e3ef",
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 12,
    textAlign: "center",
  },
  selectFieldOpen: { zIndex: 20, elevation: 20 },
  selectInput: { minHeight: 39, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 10, backgroundColor: "#fcfbff", borderColor: "#e1e3ef", borderWidth: 1, borderRadius: 10 },
  selectText: { flex: 1, color: colors.ink, fontSize: 12, textAlign: "center" },
  selectOptions: { position: "absolute", top: 58, left: 0, right: 0, maxHeight: 180, padding: 4, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 9, zIndex: 30, elevation: 12 },
  selectOptionsAbove: { top: "auto", bottom: 58 },
  selectOption: { minHeight: 26, justifyContent: "center", paddingHorizontal: 10, borderRadius: 6 },
  selectOptionSelected: { backgroundColor: "#f0edff" },
  selectPlaceholderSelected: { backgroundColor: "#2672d6", borderRadius: 0 },
  selectOptionText: { color: colors.ink, fontSize: 12 },
  selectOptionTextSelected: { color: colors.purpleDark, fontWeight: "700" },
  selectPlaceholderTextSelected: { color: "#fff", fontWeight: "500" },
  dateInput: {
    minHeight: 39,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    backgroundColor: "#fcfbff",
    borderColor: "#e1e3ef",
    borderRadius: 10,
    borderWidth: 1,
  },
  dateInputText: { flex: 1, color: colors.ink, fontSize: 12, textAlign: "center" },
  datePlaceholder: { color: colors.placeholder },
  calendarPanel: {
    marginTop: 6,
    padding: 8,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
  },
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  calendarNav: { width: 27, height: 27, alignItems: "center", justifyContent: "center" },
  calendarMonth: { color: "#17243a", fontSize: 12, fontWeight: "700" },
  calendarGrid: { flexDirection: "row", flexWrap: "wrap" },
  calendarWeekday: {
    width: "14.285%",
    paddingVertical: 4,
    color: colors.muted,
    fontSize: 9,
    fontWeight: "700",
    textAlign: "center",
  },
  calendarDay: {
    width: "14.285%",
    height: 27,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarDayText: { color: "#17243a", fontSize: 10 },
  formError: { marginTop: 2, color: "#b42318", fontSize: 10 },
  statusSelect: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderColor: "#d8dee8",
    borderRadius: 7,
    borderWidth: 1,
  },
  statusSelectText: {
    color: "#17243a",
    fontSize: 12,
  },
  statusSelectChevron: {
    color: "#17243a",
    fontSize: 15,
  },
  statusOptions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  statusOption: {
    minHeight: 24,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9,
    backgroundColor: "#f0eef1",
    borderRadius: 18,
  },
  statusOptionSelected: {
    backgroundColor: colors.purple,
  },
  statusOptionText: {
    color: "#5c5660",
    fontSize: 8,
    fontWeight: "600",
  },
  statusOptionTextSelected: {
    color: colors.surface,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 9,
    marginTop: 3,
    paddingTop: 13,
    paddingBottom: 16,
    borderTopColor: "#f0eef7",
    borderTopWidth: 1,
  },
  cancelButton: {
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 125,
    paddingHorizontal: 18,
    backgroundColor: "#ffffff",
    borderColor: "#cbd3df",
    borderWidth: 1,
    borderRadius: 10,
  },
  cancelButtonText: {
    color: "#514b55",
    fontSize: 10,
    fontWeight: "700",
  },
  saveButton: {
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 125,
    paddingHorizontal: 18,
    backgroundColor: colors.blue,
    borderRadius: 10,
    boxShadow: "0 6px 15px rgba(105, 76, 220, 0.24)",
  },
  saveButtonText: {
    color: colors.surface,
    fontSize: 10,
    fontWeight: "700",
  },
  drawerBackdrop: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(20, 15, 23, 0.45)",
  },
  drawerDismiss: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  drawer: {
    width: 270,
    maxWidth: "82%",
    paddingHorizontal: 17,
    paddingTop: 23,
    backgroundColor: "#07152d",
  },
  drawerBrand: {
    color: colors.surface,
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  drawerBrandRow: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 17 },
  drawerBrandMark: { width: 38, height: 38, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 12 },
  drawerPromo: { alignItems: "center", gap: 8, marginTop: 18, paddingHorizontal: 12, paddingVertical: 16, backgroundColor: "rgba(107,73,239,0.22)", borderColor: "rgba(140,117,255,0.4)", borderWidth: 1, borderRadius: 18 },
  drawerPromoTitle: { color: "#fff", fontSize: 14, fontWeight: "800", textAlign: "center" },
  drawerPromoBody: { color: "#e0e5fb", fontSize: 10, lineHeight: 15, textAlign: "center" },
  drawerPromoButton: { minHeight: 32, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, marginTop: 2, paddingHorizontal: 11, backgroundColor: colors.purple, borderRadius: 17 },
  drawerPromoButtonText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  drawerCaption: {
    marginTop: 2,
    color: "#cbd2e4",
    fontSize: 9,
  },
  drawerSections: {
    paddingBottom: 20,
  },
  drawerItem: {
    minHeight: 43,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: 7,
  },
  drawerItemSelected: {
    backgroundColor: "rgba(255,255,255,0.17)",
  },
  drawerItemText: {
    color: "#f7f2f8",
    fontSize: 13,
    fontWeight: "500",
  },
  drawerItemTextSelected: {
    color: colors.surface,
    fontWeight: "800",
  },
  possibleTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  globalSearch: {
    height: 40,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 11,
    backgroundColor: "#eeeaff",
    borderColor: "#e1dcff",
    borderWidth: 1,
    borderRadius: 22,
  },
  globalSearchInput: { flex: 1, minWidth: 0, padding: 0, color: "#172459", fontSize: 12, borderWidth: 0, outlineStyle: "none" },
  heroGift: { position: "relative", width: 58, height: 58, alignItems: "center", justifyContent: "center", backgroundColor: "#f7f4ff", borderRadius: 30 },
  totalStatIcon: { backgroundColor: "rgba(255,255,255,0.67)" },
  activeStatIcon: { backgroundColor: "#c3f0de" },
  inactiveStatIcon: { backgroundColor: "#f9fbff" },
  totalCard: { backgroundColor: "#fff0e2", borderColor: "#ffead4" },
  activeCard: { backgroundColor: "#e1f8ef", borderColor: "#d4f3e7" },
  inactiveCard: { backgroundColor: "#e7f0ff", borderColor: "#dce8fb" },
  averageCard: { backgroundColor: "#fff0f6", borderColor: "#f8d4e4" },
  averageStatIcon: { backgroundColor: "#e84584" },
  statNotePink: { color: "#c22b65" },
  tableCard: { marginTop: 1, paddingBottom: 8, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 16, overflow: "hidden" },
  tableContent: { width: "100%" },
  compactOfferList: { width: "100%", paddingHorizontal: 9 },
  compactOfferCard: { marginTop: 9, padding: 12, backgroundColor: "#fff", borderColor: colors.border, borderWidth: 1, borderRadius: 12 },
  compactOfferTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  compactOfferNameWrap: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 8 },
  compactOfferIndex: { color: colors.muted, fontSize: 11 },
  compactOfferName: { flex: 1, color: colors.ink, fontSize: 13, fontWeight: "800" },
  compactOfferDetails: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12 },
  compactOfferDetail: { width: "48%", minWidth: 0, gap: 3 },
  compactDetailLabel: { color: colors.muted, fontSize: 10, fontWeight: "600" },
  compactDetailValue: { color: colors.ink, fontSize: 11, fontWeight: "600" },
  compactOfferBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 10, paddingTop: 8, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth },
  tableLabels: { height: 45, flexDirection: "row", alignItems: "center", paddingHorizontal: 8, backgroundColor: "#eeedff", borderBottomColor: "#e4e1ff", borderBottomWidth: 1 },
  tableLabel: { height: 34, flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 3 },
  tableLabelText: { color: colors.ink, fontSize: 9, fontWeight: "700" },
  percentLabel: { color: "#6759e5", fontSize: 15, fontWeight: "800" },
  labelNumber: { flex: 34, minWidth: 24 },
  labelTitle: { flex: 175, minWidth: 0 },
  labelExam: { flex: 100, minWidth: 0 },
  labelPlan: { flex: 140, minWidth: 0 },
  labelDiscount: { flex: 92, minWidth: 0 },
  labelValidity: { flex: 170, minWidth: 0 },
  labelStatus: { flex: 105, minWidth: 0 },
  labelCoupon: { flex: 112, minWidth: 0 },
  labelActions: { flex: 78, minWidth: 0 },
  tableHeader: { height: 40, flexDirection: "row", alignItems: "center", paddingHorizontal: 8, backgroundColor: "#fafbff", borderBottomColor: "#eff0f6", borderBottomWidth: 1 },
  tableHeaderText: { color: "#4e5870", fontSize: 10, fontWeight: "700" },
  tableRow: { minHeight: 52, flexDirection: "row", alignItems: "center", paddingHorizontal: 8, borderBottomColor: "#eff0f6", borderBottomWidth: StyleSheet.hairlineWidth },
  tableCell: { color: "#3d465e", fontSize: 10 },
  tableOfferTitle: { color: "#171d34", fontWeight: "700" },
  colNumber: { flex: 34, minWidth: 24 },
  colTitle: { flex: 175, minWidth: 0 },
  colExam: { flex: 100, minWidth: 0 },
  colPlan: { flex: 140, minWidth: 0 },
  colDiscount: { flex: 92, minWidth: 0 },
  colValidity: { flex: 170, minWidth: 0 },
  colStatus: { flex: 105, minWidth: 0 },
  colCoupon: { flex: 112, minWidth: 0 },
  colActions: { flex: 78, minWidth: 0 },
  rowActions: { flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: 5 },
  rowAction: { width: 30, height: 34, alignItems: "center", justifyContent: "center" },
  tableFooter: { minHeight: 39, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, paddingHorizontal: 10, paddingTop: 7 },
  tableFooterText: { flex: 1, color: colors.muted, fontSize: 10 },
  pagination: { flexDirection: "row", alignItems: "center", gap: 6 },
  pageButton: { width: 26, height: 26, alignItems: "center", justifyContent: "center", backgroundColor: "#f4f3ff", borderColor: "#e8e6fb", borderWidth: 1, borderRadius: 7 },
  pageNumber: { width: 26, height: 26, paddingTop: 5, color: "#fff", backgroundColor: "#5948df", borderRadius: 7, fontSize: 10, fontWeight: "700", textAlign: "center" },
});
