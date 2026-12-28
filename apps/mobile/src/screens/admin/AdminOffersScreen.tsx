import { adminOfferScreenColors as colors, adminOffersScreenStyles as styles } from '../../theme/admin-offers';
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
import { useAdminStoredState } from './useAdminStoredState';
import { adminOffersTheme } from '../../theme/admin-offers';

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



export default function AdminOffersScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const isCompact = windowWidth <= 560;
  const useCompactOfferRows = windowWidth < 900;
  const offerCardWidth = windowWidth <= 560 ? "48%" : windowWidth <= 1200 ? "31%" : "15%";
  const pageIntro = useRef(new Animated.Value(0)).current;
  const searchFocus = useRef(new Animated.Value(0)).current;
  const [offers, setOffers] = useAdminStoredState<Offer[]>('examportal_admin_offers_v1', initialOffers);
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
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.safeArea, adminOffersTheme.screen]}>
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


