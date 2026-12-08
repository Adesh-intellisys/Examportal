import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

type DiscountType = "Percentage" | "Flat";
type Coupon = {
  id: number;
  code: string;
  discountType: DiscountType;
  value: number;
  maxDiscount: number;
  minOrder: number;
  exam: string;
  plan: string;
  startsAt: string;
  expiresAt: string;
  usageLimit: number;
  used: number;
  active: boolean;
};
type CouponForm = Omit<Coupon, "id" | "used">;
type CouponModal =
  | { type: "edit"; id: number }
  | { type: "create" }
  | { type: "details"; id: number }
  | { type: "delete"; id: number }
  | null;

const initialCoupons: Coupon[] = [
  { id: 1, code: "STUDENT20", discountType: "Percentage", value: 20, maxDiscount: 500, minOrder: 100, exam: "JEE, NEET", plan: "All Plans", startsAt: "2026-10-01", expiresAt: "2026-12-31", usageLimit: 500, used: 120, active: true },
  { id: 2, code: "NEET50", discountType: "Flat", value: 50, maxDiscount: 50, minOrder: 500, exam: "NEET", plan: "Premium", startsAt: "2026-11-01", expiresAt: "2026-12-31", usageLimit: 300, used: 80, active: true },
  { id: 3, code: "JEE100", discountType: "Flat", value: 100, maxDiscount: 100, minOrder: 1000, exam: "JEE", plan: "All Plans", startsAt: "2026-10-01", expiresAt: "2026-11-30", usageLimit: 500, used: 250, active: false },
  { id: 4, code: "WELCOME10", discountType: "Percentage", value: 10, maxDiscount: 300, minOrder: 500, exam: "All Exams", plan: "Monthly", startsAt: "2026-12-01", expiresAt: "2027-01-31", usageLimit: 200, used: 45, active: true },
];

const exams = ["JEE", "NEET", "CET", "FMGE", "All Exams"];
const plans = ["Monthly", "6 Months", "1 Year", "All Plans", "Premium"];
const statuses = ["All", "Active", "Expired", "Inactive"] as const;
const pageSizes = [4, 6, 10] as const;

const emptyForm = (): CouponForm => ({
  code: "",
  discountType: "Percentage",
  value: 20,
  maxDiscount: 500,
  minOrder: 100,
  exam: "JEE",
  plan: "Monthly",
  startsAt: "2026-12-01",
  expiresAt: "2026-12-31",
  usageLimit: 500,
  active: true,
});

const money = (value: number) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

function dateLabel(value: string) {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function displayDiscount(coupon: Pick<Coupon, "discountType" | "value">) {
  return coupon.discountType === "Percentage"
    ? `${coupon.value}% OFF`
    : `${money(coupon.value)} OFF`;
}

function couponStatus(coupon: Coupon) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  if (coupon.expiresAt < today) return "Expired";
  return coupon.active ? "Active" : "Inactive";
}

export default function CouponsScreen() {
  const { width } = useWindowDimensions();
  const isCompact = width < 760;
  const hideHeroMark = width < 580;
  const [coupons, setCoupons] = useState(initialCoupons);
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<(typeof statuses)[number]>("All");
  const [sortBy, setSortBy] = useState("newest");
  const [pageSize, setPageSize] = useState<(typeof pageSizes)[number]>(4);
  const [currentPage, setCurrentPage] = useState(1);
  const [modal, setModal] = useState<CouponModal>(null);
  const [form, setForm] = useState<CouponForm>(emptyForm());
  const [formError, setFormError] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [examOptionsOpen, setExamOptionsOpen] = useState(false);

  const filteredCoupons = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = coupons.filter((coupon) => {
      const matchesSearch = !query || coupon.code.toLowerCase().includes(query);
      const matchesExam = examFilter === "All" || coupon.exam.toLowerCase().includes(examFilter.toLowerCase());
      const matchesStatus = statusFilter === "All" || couponStatus(coupon) === statusFilter;
      return matchesSearch && matchesExam && matchesStatus;
    });
    filtered.sort((left, right) => {
      if (sortBy === "oldest") return left.id - right.id;
      if (sortBy === "discount") return right.value - left.value;
      if (sortBy === "usage") return right.used - left.used;
      if (sortBy === "expiry") return left.expiresAt.localeCompare(right.expiresAt);
      return right.id - left.id;
    });
    return filtered;
  }, [coupons, examFilter, search, sortBy, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredCoupons.length / pageSize));
  const displayedPage = Math.min(currentPage, pageCount);
  const visibleCoupons = filteredCoupons.slice((displayedPage - 1) * pageSize, displayedPage * pageSize);
  const editorOpen = modal?.type === "create" || modal?.type === "edit";
  const selectedCoupon = modal && "id" in modal ? coupons.find((item) => item.id === modal.id) : undefined;
  const discountAmount = form.discountType === "Percentage"
    ? Math.min((form.minOrder * form.value) / 100, form.maxDiscount)
    : form.value;

  function openEditor(coupon?: Coupon) {
    setExamOptionsOpen(false);
    setForm(coupon ? {
      code: coupon.code,
      discountType: coupon.discountType,
      value: coupon.value,
      maxDiscount: coupon.maxDiscount,
      minOrder: coupon.minOrder,
      exam: coupon.exam,
      plan: coupon.plan,
      startsAt: coupon.startsAt,
      expiresAt: coupon.expiresAt,
      usageLimit: coupon.usageLimit,
      active: coupon.active,
    } : emptyForm());
    setFormError("");
    setModal(coupon ? { type: "edit", id: coupon.id } : { type: "create" });
  }

  function saveCoupon() {
    const code = form.code.trim().toUpperCase();
    const editingId = modal?.type === "edit" ? modal.id : null;
    const existing = editingId === null ? undefined : coupons.find((coupon) => coupon.id === editingId);

    if (!/^[A-Z0-9_-]{3,24}$/.test(code)) {
      setFormError("Use 3–24 letters, numbers, underscores, or hyphens for the code.");
      return;
    }
    if (coupons.some((coupon) => coupon.code === code && coupon.id !== editingId)) {
      setFormError("This coupon code already exists.");
      return;
    }
    if (!Number.isFinite(form.value) || form.value <= 0 || (form.discountType === "Percentage" && form.value > 100)
      || !Number.isFinite(form.maxDiscount) || form.maxDiscount <= 0
      || !Number.isFinite(form.minOrder) || form.minOrder < 0
      || !Number.isInteger(form.usageLimit) || form.usageLimit <= 0) {
      setFormError("Enter valid discount, amount, and usage values.");
      return;
    }
    const validDate = (value: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const date = new Date(`${value}T00:00:00`);
      const [year, month, day] = value.split("-").map(Number);
      return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
    };
    if (!validDate(form.startsAt) || !validDate(form.expiresAt) || form.expiresAt < form.startsAt) {
      setFormError("End date must be on or after the start date.");
      return;
    }
    if (existing && form.usageLimit < existing.used) {
      setFormError("Usage limit cannot be lower than coupons already redeemed.");
      return;
    }

    const saved: Coupon = { ...form, code, id: editingId ?? Date.now(), used: existing?.used ?? 0 };
    setCoupons((items) => editingId
      ? items.map((item) => item.id === editingId ? saved : item)
      : [saved, ...items]);
    setCurrentPage(1);
    setModal(null);
    setFormError("");
  }

  function toggleCoupon(id: number) {
    setCoupons((items) => items.map((item) => item.id === id ? { ...item, active: !item.active } : item));
  }

  function setField<K extends keyof CouponForm>(key: K, value: CouponForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>
        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.eyebrow}>OFFERS & COUPONS</Text>
            <Text style={styles.heroTitle}>Manage Your <Text style={styles.purple}>Coupons</Text> – Drive More Enrollments</Text>
            <Text style={styles.heroSubtitle}>Create, manage and track discount coupons to boost student enrollment.</Text>
            <Pressable accessibilityRole="button" onPress={() => openEditor()} style={styles.primaryButton}>
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.primaryButtonText}>Create Coupon</Text>
            </Pressable>
          </View>
          {!hideHeroMark && <View style={styles.heroMark} accessibilityElementsHidden>
            <Ionicons name="pricetag" size={58} color="#a17aff" />
            <Text style={styles.heroPercent}>%</Text>
          </View>}
        </View>

        <View style={styles.listCard}>
          <View style={[styles.listHeading, isCompact && styles.listHeadingCompact]}>
            <View>
              <Text style={styles.sectionTitle}>Coupon List</Text>
              <Text style={styles.listSubtitle}>{filteredCoupons.length} coupons</Text>
            </View>
            <View style={[styles.searchBox, isCompact && styles.searchBoxCompact, searchFocused && styles.searchBoxFocused]}>
              <Ionicons name="search-outline" size={18} color="#6a43dc" />
              <TextInput
                accessibilityLabel="Search coupon code"
                value={search}
                onChangeText={(value) => { setSearch(value); setCurrentPage(1); }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Search by coupon code..."
                placeholderTextColor="#8992a8"
                style={styles.searchInput}
              />
              {search.length > 0 && <Pressable onPress={() => setSearch("")} accessibilityLabel="Clear search"><Ionicons name="close-circle" size={18} color="#64748b" /></Pressable>}
            </View>
          </View>

          <View style={[styles.filters, isCompact && styles.filtersCompact]}>
            <FilterGroup label="Exam" values={["All", ...exams]} selected={examFilter} onSelect={(value) => { setExamFilter(value); setCurrentPage(1); }} />
            <FilterGroup label="Status" values={[...statuses]} selected={statusFilter} onSelect={(value) => { setStatusFilter(value as (typeof statuses)[number]); setCurrentPage(1); }} />
            <FilterGroup label="Sort" values={["newest", "oldest", "discount", "usage", "expiry"]} selected={sortBy} labels={["Newest", "Oldest", "Discount", "Most used", "Ending soon"]} onSelect={setSortBy} />
          </View>

          <View style={styles.couponRows}>
            {visibleCoupons.map((coupon) => {
              const usage = Math.min(100, Math.round((coupon.used / coupon.usageLimit) * 100));
              return (
                <View key={coupon.id} style={[styles.couponRow, isCompact && styles.couponRowCompact]}>
                  <View style={[styles.couponIdentity, isCompact && styles.couponIdentityCompact]}>
                    <Text style={styles.couponCode}>{coupon.code}</Text>
                    <Text style={styles.discountBadge}>{displayDiscount(coupon)}</Text>
                  </View>
                  <View style={[styles.couponInfo, isCompact && styles.couponInfoCompact]}>
                    <Text style={styles.infoLine}><Text style={styles.infoLabel}>Exam:</Text> {coupon.exam}</Text>
                    <Text style={styles.infoLine}><Text style={styles.infoLabel}>Plan:</Text> {coupon.plan}</Text>
                    <Text style={styles.infoLine}>{dateLabel(coupon.startsAt)} – {dateLabel(coupon.expiresAt)}</Text>
                  </View>
                  <View style={styles.usage}>
                    <Text style={styles.infoLabel}>Used {coupon.used}/{coupon.usageLimit}</Text>
                    <View style={styles.usageTrack}><View style={[styles.usageFill, { width: `${usage}%` }]} /></View>
                  </View>
                  <View style={styles.statusActions}>
                    <Pressable onPress={() => toggleCoupon(coupon.id)} accessibilityRole="switch" accessibilityState={{ checked: coupon.active }} accessibilityLabel={`${coupon.active ? "Deactivate" : "Activate"} ${coupon.code}`} style={[styles.switch, coupon.active && styles.switchOn]}>
                      <View style={[styles.switchKnob, coupon.active && styles.switchKnobOn]} />
                    </Pressable>
                    <Text style={[styles.statusText, { color: couponStatus(coupon) === "Active" ? "#11825a" : couponStatus(coupon) === "Expired" ? "#b44850" : "#7c8496" }]}>{couponStatus(coupon)}</Text>
                  </View>
                  <View style={styles.actions}>
                    <ActionButton label={`View ${coupon.code}`} icon="eye-outline" onPress={() => setModal({ type: "details", id: coupon.id })} />
                    <ActionButton label={`Edit ${coupon.code}`} icon="create-outline" onPress={() => openEditor(coupon)} />
                    <ActionButton label={`Delete ${coupon.code}`} icon="trash-outline" danger onPress={() => setModal({ type: "delete", id: coupon.id })} />
                  </View>
                </View>
              );
            })}
            {filteredCoupons.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.sectionTitle}>No coupons found</Text>
                <Text style={styles.muted}>Try another code or adjust the filters.</Text>
              </View>
            )}
          </View>

          <View style={styles.pagination}>
            <Text style={styles.muted}>Items per page</Text>
            {pageSizes.map((size) => (
              <Pressable key={size} onPress={() => { setPageSize(size); setCurrentPage(1); }} style={[styles.pageSize, size === pageSize && styles.pageSizeSelected]}>
                <Text style={[styles.pageSizeText, size === pageSize && styles.pageSizeTextSelected]}>{size}</Text>
              </Pressable>
            ))}
            <View style={styles.pageControls}>
              <Pressable accessibilityLabel="Previous page" disabled={displayedPage === 1} onPress={() => setCurrentPage(displayedPage - 1)} style={styles.pageArrow}><Ionicons name="chevron-back" size={17} color={displayedPage === 1 ? "#b3b9c9" : "#5030b3"} /></Pressable>
              <Text style={styles.pageText}>{displayedPage} / {pageCount}</Text>
              <Pressable accessibilityLabel="Next page" disabled={displayedPage === pageCount} onPress={() => setCurrentPage(displayedPage + 1)} style={styles.pageArrow}><Ionicons name="chevron-forward" size={17} color={displayedPage === pageCount ? "#b3b9c9" : "#5030b3"} /></Pressable>
            </View>
          </View>
        </View>
      </View>

      <Modal visible={modal !== null} transparent animationType="fade" onRequestClose={() => setModal(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, editorOpen && styles.editorModal]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalEyebrow}>COUPONS</Text>
                <Text style={styles.modalTitle}>
                  {editorOpen ? (modal?.type === "edit" ? "Edit Coupon" : "Create Coupon") : modal?.type === "details" ? selectedCoupon?.code : "Delete coupon?"}
                </Text>
              </View>
              <Pressable accessibilityLabel="Close dialog" onPress={() => setModal(null)} style={styles.closeButton}><Ionicons name="close" size={22} color="#47516a" /></Pressable>
            </View>

            {editorOpen && (
              <ScrollView style={styles.editorScroll} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
                <Field label="Coupon Code *" value={form.code} onChangeText={(value) => setField("code", value.toUpperCase())} placeholder="STUDENT20" autoCapitalize="characters" />
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Discount Type *</Text>
                  <View style={styles.choiceRow}>
                    {(["Percentage", "Flat"] as const).map((value) => <Choice key={value} label={value} selected={form.discountType === value} onPress={() => setField("discountType", value)} />)}
                  </View>
                </View>
                <Field label={`Discount Value * (${form.discountType === "Percentage" ? "%" : "₹"})`} value={String(form.value)} onChangeText={(value) => setField("value", Number(value))} keyboardType="numeric" />
                <Field label="Maximum Discount Amount" value={String(form.maxDiscount)} onChangeText={(value) => setField("maxDiscount", Number(value))} keyboardType="numeric" />
                <Field label="Minimum Order Amount" value={String(form.minOrder)} onChangeText={(value) => setField("minOrder", Number(value))} keyboardType="numeric" />
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Select Exam *</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel="Select exam" accessibilityState={{ expanded: examOptionsOpen }} onPress={() => setExamOptionsOpen((open) => !open)} style={styles.selectField}>
                    <Text style={styles.selectText}>{form.exam}</Text>
                    <Ionicons name="chevron-down" size={16} color="#59647b" />
                  </Pressable>
                  {examOptionsOpen && (
                    <View style={styles.examOptions}>
                      {exams.map((value) => (
                        <Pressable key={value} onPress={() => { setField("exam", value); setExamOptionsOpen(false); }} style={styles.examOption}>
                          <Text style={[styles.selectText, form.exam === value && styles.examOptionSelected]}>{value}</Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
                <View style={[styles.fieldGroup, styles.fieldGroupFull]}>
                  <Text style={styles.fieldLabel}>Subscription Plan</Text>
                  <View style={styles.choiceRow}>{plans.map((value) => <Choice key={value} label={value} selected={form.plan === value} onPress={() => setField("plan", value)} />)}</View>
                </View>
                <Field label="Start Date * (YYYY-MM-DD)" value={form.startsAt} onChangeText={(value) => setField("startsAt", value)} placeholder="2026-12-01" />
                <Field label="End Date * (YYYY-MM-DD)" value={form.expiresAt} onChangeText={(value) => setField("expiresAt", value)} placeholder="2026-12-31" />
                <Field label="Usage Limit *" value={String(form.usageLimit)} onChangeText={(value) => setField("usageLimit", Number(value))} keyboardType="numeric" />
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Status</Text>
                  <Pressable onPress={() => setField("active", !form.active)} style={styles.statusChoice}>
                    <View style={[styles.switch, form.active && styles.switchOn]}><View style={[styles.switchKnob, form.active && styles.switchKnobOn]} /></View>
                    <Text style={styles.infoLabel}>{form.active ? "Active" : "Inactive"}</Text>
                  </Pressable>
                </View>
                <View style={styles.preview}>
                  <View style={styles.previewIcon}><Ionicons name="pricetag" size={20} color="#fff" /></View>
                  <View style={styles.previewCopy}>
                    <Text style={styles.previewTitle}>Discount Preview</Text>
                    <Text style={styles.previewText}>Final Amount: {money(Math.max(0, form.minOrder - discountAmount))} ({displayDiscount(form)} discount)</Text>
                  </View>
                </View>
                {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
                <View style={styles.modalActions}>
                  <ModalButton label="Cancel" secondary onPress={() => setModal(null)} />
                  <ModalButton label={modal?.type === "create" ? "Create Coupon" : "Save Coupon"} onPress={saveCoupon} />
                </View>
              </ScrollView>
            )}

            {modal?.type === "details" && selectedCoupon && (
              <View style={styles.details}>
                <Text style={styles.detailLine}>Discount: <Text style={styles.detailStrong}>{displayDiscount(selectedCoupon)}</Text></Text>
                <Text style={styles.detailLine}>Exam: <Text style={styles.detailStrong}>{selectedCoupon.exam}</Text></Text>
                <Text style={styles.detailLine}>Plan: <Text style={styles.detailStrong}>{selectedCoupon.plan}</Text></Text>
                <Text style={styles.detailLine}>Usage: <Text style={styles.detailStrong}>{selectedCoupon.used}/{selectedCoupon.usageLimit}</Text></Text>
                <Text style={styles.detailLine}>Dates: <Text style={styles.detailStrong}>{dateLabel(selectedCoupon.startsAt)} – {dateLabel(selectedCoupon.expiresAt)}</Text></Text>
                <Text style={styles.detailLine}>Status: <Text style={styles.detailStrong}>{selectedCoupon.active ? "Active" : "Inactive"}</Text></Text>
                <View style={styles.modalActions}><ModalButton label="Close" secondary onPress={() => setModal(null)} /><ModalButton label="Edit" onPress={() => openEditor(selectedCoupon)} /></View>
              </View>
            )}
            {modal?.type === "delete" && selectedCoupon && (
              <View style={styles.details}>
                <Text style={styles.detailLine}>Are you sure you want to delete <Text style={styles.detailStrong}>{selectedCoupon.code}</Text>?</Text>
                <View style={styles.modalActions}>
                  <ModalButton label="Cancel" secondary onPress={() => setModal(null)} />
                  <ModalButton label="Delete" onPress={() => { setCoupons((items) => items.filter((item) => item.id !== selectedCoupon.id)); setModal(null); }} />
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function FilterGroup({ label, values, selected, labels, onSelect }: {
  label: string;
  values: string[];
  selected: string;
  labels?: string[];
  onSelect: (value: string) => void;
}) {
  return (
    <View style={styles.filterGroup}>
      <Text style={styles.filterLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChoices}>
        {values.map((value, index) => <Choice key={value} label={labels?.[index] ?? value} selected={value === selected} onPress={() => onSelect(value)} compact />)}
      </ScrollView>
    </View>
  );
}

function Choice({ label, selected, onPress, compact = false }: { label: string; selected: boolean; onPress: () => void; compact?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[styles.choice, compact && styles.compactChoice, selected && styles.choiceSelected]}>
      <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function Field({ label, value, onChangeText, ...props }: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: "numeric" | "default";
  autoCapitalize?: "characters" | "none" | "sentences" | "words";
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} placeholder={props.placeholder} keyboardType={props.keyboardType ?? "default"} autoCapitalize={props.autoCapitalize} placeholderTextColor="#929bad" style={styles.field} />
    </View>
  );
}

function ActionButton({ label, icon, onPress, danger = false }: { label: string; icon: "eye-outline" | "create-outline" | "trash-outline"; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.actionButton, danger && styles.dangerAction]}>
      <Ionicons name={icon} size={17} color={danger ? "#d34452" : "#5c37c8"} />
      <Text style={[styles.actionText, danger && styles.dangerText]}>{danger ? "Delete" : "Edit"}</Text>
    </Pressable>
  );
}

function ModalButton({ label, secondary, onPress }: { label: string; secondary?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.modalButton, secondary ? styles.secondaryButton : styles.primaryModalButton]}>
      <Text style={[styles.modalButtonText, !secondary && styles.primaryModalButtonText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 36, backgroundColor: "#f5f6fc" },
  content: { width: "100%", maxWidth: 1300, alignSelf: "center", gap: 16 },
  hero: { minHeight: 220, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16, overflow: "hidden", padding: 24, borderRadius: 16, backgroundColor: "#0a1740" },
  heroCopy: { flex: 1, maxWidth: 760 },
  eyebrow: { color: "#eac25d", fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  heroTitle: { marginTop: 9, color: "#fff", fontSize: 29, lineHeight: 36, fontWeight: "800" },
  purple: { color: "#a17aff" },
  heroSubtitle: { marginTop: 8, color: "#d8def1", fontSize: 14, lineHeight: 21 },
  primaryButton: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 7, marginTop: 17, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 24, backgroundColor: "#6535df" },
  primaryButtonText: { color: "#fff", fontSize: 13, fontWeight: "800" },
  heroMark: { width: 140, height: 140, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#835bea", borderRadius: 72, backgroundColor: "#31196c" },
  heroPercent: { position: "absolute", color: "#fff", fontSize: 33, fontWeight: "900" },
  listCard: { padding: 17, borderWidth: 1, borderColor: "#e0e3ef", borderRadius: 14, backgroundColor: "#fff", gap: 14, shadowColor: "#182044", shadowOpacity: 0.06, shadowRadius: 12, elevation: 2 },
  listHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  listHeadingCompact: { flexDirection: "column", alignItems: "stretch" },
  sectionTitle: { color: "#172247", fontSize: 20, fontWeight: "800" },
  listSubtitle: { marginTop: 3, color: "#74809a", fontSize: 12 },
  searchBox: { width: "48%", minWidth: 210, minHeight: 40, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 11, borderWidth: 1, borderColor: "#d9deeb", borderRadius: 9, backgroundColor: "#fff" },
  searchBoxCompact: { width: "100%", minWidth: 0 },
  searchBoxFocused: { borderColor: "#7850ed" },
  searchInput: { flex: 1, minWidth: 0, paddingVertical: 8, color: "#172247", fontSize: 13 },
  filters: { gap: 10, paddingVertical: 2 },
  filtersCompact: { flexDirection: "column", alignItems: "stretch" },
  filterGroup: { flexDirection: "row", alignItems: "center", gap: 7 },
  filterLabel: { color: "#56617b", fontSize: 11, fontWeight: "800" },
  filterChoices: { flexDirection: "row", alignItems: "center", gap: 5 },
  choice: { alignItems: "center", justifyContent: "center", paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: "#e0e3ed", borderRadius: 18, backgroundColor: "#fff" },
  compactChoice: { paddingHorizontal: 9, paddingVertical: 6 },
  choiceSelected: { borderColor: "#6336dc", backgroundColor: "#f0ebff" },
  choiceText: { color: "#59647b", fontSize: 11, fontWeight: "700" },
  choiceTextSelected: { color: "#562bc9" },
  couponRows: { gap: 9 },
  couponRow: { flexDirection: "row", alignItems: "center", gap: 16, padding: 13, borderWidth: 1, borderColor: "#e7e8f1", borderRadius: 11, backgroundColor: "#fbfaff" },
  couponRowCompact: { flexWrap: "wrap", alignItems: "flex-start", gap: 10 },
  couponIdentity: { width: 145, alignItems: "flex-start", gap: 7 },
  couponIdentityCompact: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  couponCode: { color: "#172247", fontSize: 14, fontWeight: "900" },
  discountBadge: { overflow: "hidden", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16, backgroundColor: "#6032db", color: "#fff", fontSize: 10, fontWeight: "800" },
  couponInfo: { flex: 1, minWidth: 170, gap: 4 },
  couponInfoCompact: { flexBasis: "60%" },
  infoLine: { color: "#394563", fontSize: 11 },
  infoLabel: { color: "#263354", fontSize: 11, fontWeight: "800" },
  usage: { width: 110, gap: 7 },
  usageTrack: { height: 6, overflow: "hidden", borderRadius: 8, backgroundColor: "#e7e0fa" },
  usageFill: { height: 6, borderRadius: 8, backgroundColor: "#7144e7" },
  statusActions: { width: 82, alignItems: "center", gap: 5 },
  switch: { width: 38, height: 22, justifyContent: "center", padding: 3, borderRadius: 12, backgroundColor: "#cbd1df" },
  switchOn: { backgroundColor: "#1ab187" },
  switchKnob: { width: 16, height: 16, borderRadius: 9, backgroundColor: "#fff" },
  switchKnobOn: { alignSelf: "flex-end" },
  statusText: { fontSize: 10, fontWeight: "800" },
  actions: { flexDirection: "row", gap: 6 },
  actionButton: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 8, paddingVertical: 8, borderWidth: 1, borderColor: "#c7b8f3", borderRadius: 8, backgroundColor: "#fff" },
  actionText: { color: "#5c37c8", fontSize: 10, fontWeight: "800" },
  dangerAction: { borderColor: "#f0bcc2" },
  dangerText: { color: "#d34452" },
  emptyState: { alignItems: "center", paddingVertical: 28, gap: 5 },
  muted: { color: "#78839a", fontSize: 12 },
  pagination: { flexDirection: "row", alignItems: "center", gap: 7, paddingTop: 3 },
  pageSize: { minWidth: 29, height: 28, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#dfe2ec", borderRadius: 7 },
  pageSizeSelected: { borderColor: "#6336dc", backgroundColor: "#6336dc" },
  pageSizeText: { color: "#59647b", fontSize: 11, fontWeight: "700" },
  pageSizeTextSelected: { color: "#fff" },
  pageControls: { flexDirection: "row", alignItems: "center", gap: 6, marginLeft: "auto" },
  pageArrow: { width: 29, height: 28, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#dfe2ec", borderRadius: 7 },
  pageText: { color: "#56617b", fontSize: 11, fontWeight: "700" },
  modalBackdrop: { flex: 1, alignItems: "center", justifyContent: "center", padding: 18, backgroundColor: "rgba(7, 18, 48, 0.72)" },
  modalCard: { width: "100%", maxWidth: 520, maxHeight: "92%", padding: 20, borderRadius: 15, backgroundColor: "#fff", elevation: 10 },
  editorModal: { maxWidth: 680, paddingBottom: 12 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 13 },
  modalEyebrow: { color: "#7144d9", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  modalTitle: { marginTop: 3, color: "#172247", fontSize: 21, fontWeight: "900" },
  closeButton: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 18, backgroundColor: "#f0f1f6" },
  editorScroll: { flexGrow: 0 },
  form: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: 12, paddingBottom: 7 },
  fieldGroup: { flexGrow: 1, flexBasis: "45%", minWidth: 180, gap: 6 },
  fieldGroupFull: { flexBasis: "100%" },
  fieldLabel: { color: "#273452", fontSize: 11, fontWeight: "800" },
  field: { minHeight: 39, paddingHorizontal: 10, borderWidth: 1, borderColor: "#d9deeb", borderRadius: 8, color: "#172247", fontSize: 13 },
  selectField: { minHeight: 39, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 10, borderWidth: 1, borderColor: "#d9deeb", borderRadius: 8, backgroundColor: "#fff" },
  selectText: { color: "#273452", fontSize: 12, fontWeight: "600" },
  examOptions: { borderWidth: 1, borderColor: "#d9deeb", borderRadius: 8, backgroundColor: "#fff" },
  examOption: { paddingHorizontal: 10, paddingVertical: 8 },
  examOptionSelected: { color: "#6032db", fontWeight: "800" },
  choiceRow: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  statusChoice: { flexDirection: "row", alignItems: "center", gap: 9, minHeight: 38 },
  preview: { width: "100%", flexDirection: "row", alignItems: "center", gap: 11, padding: 12, borderRadius: 10, backgroundColor: "#eee9ff" },
  previewIcon: { width: 35, height: 35, alignItems: "center", justifyContent: "center", borderRadius: 11, backgroundColor: "#6233da" },
  previewCopy: { flex: 1 },
  previewTitle: { color: "#271a5e", fontSize: 12, fontWeight: "900" },
  previewText: { marginTop: 3, color: "#55477f", fontSize: 11 },
  errorText: { width: "100%", color: "#c23445", fontSize: 12, fontWeight: "700" },
  modalActions: { width: "100%", flexDirection: "row", justifyContent: "flex-end", gap: 9, marginTop: 6 },
  modalButton: { minWidth: 110, minHeight: 40, alignItems: "center", justifyContent: "center", paddingHorizontal: 14, borderRadius: 8 },
  secondaryButton: { borderWidth: 1, borderColor: "#cfc7e8", backgroundColor: "#fff" },
  primaryModalButton: { backgroundColor: "#6032db" },
  modalButtonText: { color: "#583baf", fontSize: 12, fontWeight: "800" },
  primaryModalButtonText: { color: "#fff" },
  details: { gap: 12 },
  detailLine: { color: "#64708a", fontSize: 13, lineHeight: 19 },
  detailStrong: { color: "#172247", fontWeight: "800" },
});
