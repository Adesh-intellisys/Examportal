import React, { useEffect, useRef, useState } from "react";
import {
  View, Text, TextInput, Pressable, ScrollView, Image, Modal, StyleSheet, Platform,
} from "react-native";
import type { ScrollViewInstance } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  GraduationCap, FileText, Play, Star, CalendarDays, ArrowRight, Bell, Ban,
  X, Menu, Search, UserRound, Crown, CheckCircle2, Target, Zap, Trophy, Lock,
  ClipboardList, Clock, CircleHelp,
} from "lucide-react-native";
import {
  exams, navItems, getAvailableTests, colors, examTheme, statusTheme, subscribeGradient,
} from "../../theme/exam";
import type { Exam, ModalState, ModalType } from "../../theme/exam";

/* =====================================
   EXAM CARD
===================================== */

interface CardProps {
  exam: Exam;
  onDetails: (exam: Exam, type: ModalType) => void;
  onExplore: (exam: Exam) => void;
  onSubscribe: (exam: Exam) => void;
  onNotify: (exam: Exam) => void;
}

function ExamCard({ exam, onDetails, onExplore, onSubscribe, onNotify }: CardProps) {
  const t = examTheme[exam.color];
  const Icon = exam.icon;
  const isComing = exam.status === "Coming Soon";
  const isDeactive = exam.status === "Deactive";
  const isUnavailable = exam.status === "Unavailable";

  const st = isUnavailable ? statusTheme.unavailable
    : isDeactive ? statusTheme.deactive
    : isComing ? statusTheme.soon : statusTheme.active;

  const stats: { label: string; value: string; type: ModalType; icon: React.ReactNode }[] = [
    { label: "Tests", value: isUnavailable ? "—" : String(exam.tests), type: "tests",
      icon: <FileText size={19} color={t.accent} /> },
    { label: "Taken", value: isUnavailable ? "—" : String(exam.taken), type: "taken",
      icon: <Play size={19} color={t.accent} fill={t.accent} /> },
    { label: "Avg. Score", value: isUnavailable ? "—" : exam.score, type: "score",
      icon: <Star size={19} color={t.accent} /> },
  ];

  const handleAction = () => {
    if (isUnavailable) return;
    if (isDeactive) onSubscribe(exam);
    else if (isComing) onNotify(exam);
    else onExplore(exam);
  };

  return (
    <View style={c.card}>
      <LinearGradient colors={t.banner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={c.banner}>
        <View style={[c.circle, { width: 200, height: 200, top: -105, right: -35 }]} />
        <View style={[c.circle, { width: 240, height: 240, bottom: -160, left: "20%" }]} />
        <View style={c.wave} />

        <View style={[c.status, { backgroundColor: st.bg }]}>
          <View style={[c.statusDot, { backgroundColor: st.dot }]} />
          <Text style={[c.statusText, { color: st.text }]}>{exam.status}</Text>
        </View>

        <View style={{ maxWidth: "76%" }}>
          <Text style={c.examName}>{exam.name}</Text>
          <Text style={c.examFull}>{exam.full}</Text>
        </View>

        <View style={c.art} pointerEvents="none">
          <Icon size={105} strokeWidth={1.15} color="rgba(255,255,255,0.5)" />
          <GraduationCap size={43} color="rgba(255,255,255,0.8)" style={c.cap} />
        </View>
      </LinearGradient>

      <View style={c.body}>
        <View style={c.stats}>
          {stats.map((item, i) => (
            <Pressable
              key={item.label}
              disabled={isUnavailable}
              onPress={() => onDetails(exam, item.type)}
              style={({ pressed }) => [
                c.stat,
                i < 2 && c.statBorder,
                pressed && { backgroundColor: "#F2EFFF", borderRadius: 9 },
                isUnavailable && { opacity: 0.55 },
              ]}
            >
              {item.icon}
              <Text style={c.statLabel}>{item.label}</Text>
              <Text style={c.statValue}>{item.value}</Text>
            </Pressable>
          ))}
        </View>

        <View style={c.subjects}>
          <Text style={[c.subjectsTitle, { color: t.heading }]}>Key Subjects</Text>
          <View style={c.chips}>
            {exam.subjects.map(sub => (
              <View key={sub} style={[c.chip, { backgroundColor: t.chipBg }]}>
                <Text style={[c.chipText, { color: t.chipText }]}>{sub}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={c.avail}>
          <CalendarDays size={21} color={t.accent} />
          <View style={{ gap: 3 }}>
            <Text style={c.availLabel}>
              {isUnavailable ? "Exam Availability" : isComing ? "Expected Launch" : "Available Till"}
            </Text>
            <Text style={c.availValue}>
              {isUnavailable ? "Currently Unavailable" : exam.date}
            </Text>
          </View>
        </View>

        <Pressable disabled={isUnavailable} onPress={handleAction} style={({ pressed }) => pressed && { opacity: 0.85 }}>
          {isUnavailable ? (
            <View style={[c.action, c.actionDisabled]}>
              <Ban size={18} color="#858B9A" />
              <Text style={[c.actionText, { color: "#858B9A" }]}>Currently Unavailable</Text>
            </View>
          ) : (
            <LinearGradient
              colors={isDeactive ? subscribeGradient : t.action}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={c.action}
            >
              {isComing && <Bell size={17} color="#fff" />}
              <Text style={c.actionText}>
                {isDeactive ? "Subscribe Now – ₹300" : isComing ? "Notify Me" : "Explore & Start"}
              </Text>
              {!isComing && <ArrowRight size={18} color="#fff" />}
            </LinearGradient>
          )}
        </Pressable>
      </View>
    </View>
  );
}

/* =====================================
   EXAM MODAL
===================================== */

function ModalHeading({ label, title, subtitle, close, right, tinted }: {
  label: string; title: string; subtitle: string; close: () => void;
  right?: React.ReactNode; tinted?: boolean;
}) {
  return (
    <View style={[m.heading, tinted && m.headingTinted]}>
      <View style={{ flex: 1 }}>
        <Text style={m.label}>{label}</Text>
        <Text style={m.title}>{title}</Text>
        <Text style={m.subtitle}>{subtitle}</Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {right}
        <Pressable style={m.closeBtn} onPress={close}><X size={21} color="#6957FF" /></Pressable>
      </View>
    </View>
  );
}

function Empty({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <View style={m.empty}>
      {icon}
      <Text style={m.emptyTitle}>{title}</Text>
      <Text style={m.emptyText}>{text}</Text>
    </View>
  );
}

function DoneButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <LinearGradient colors={["#6957FF", "#5033D5"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={m.done}>
        <Text style={m.doneText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

interface ModalProps {
  modal: ModalState | null;
  close: () => void;
  onProceed: (exam: Exam) => void;
}

function ExamModal({ modal, close, onProceed }: ModalProps) {
  if (!modal) return null;
  const { exam, type } = modal;

  let content: React.ReactNode = null;
  let wide = false;

  if (type === "unavailable") {
    content = (
      <>
        <ModalHeading label={`${exam.name} EXAMINATION`} title="Exam Currently Unavailable"
          subtitle="This examination is temporarily unavailable." close={close} />
        <Empty icon={<Ban size={40} color="#6957FF" />}
          title={`${exam.name} is not available right now`}
          text="Please check again later for updates." />
        <DoneButton label="Okay" onPress={close} />
      </>
    );
  } else if (type === "subscription") {
    content = (
      <>
        <ModalHeading label="CET EXAMINATION" title="CET Subscription Plan"
          subtitle="Choose your examination access plan." close={close} />
        <View style={{ paddingTop: 20 }}>
          <View style={[m.plan, { borderColor: "#BCEBDC", backgroundColor: "#F2FCF8" }]}>
            <View style={[m.planIcon, { backgroundColor: "#E3F7EF" }]}><CheckCircle2 size={22} color="#00A879" /></View>
            <View style={{ flex: 1 }}>
              <Text style={m.planTag}>FIRST EXAM</Text>
              <Text style={m.planTitle}>Free Exam</Text>
              <Text style={m.planText}>Attempt your first CET examination without payment.</Text>
            </View>
            <Text style={{ color: "#00A879", fontSize: 17, fontWeight: "800" }}>FREE</Text>
          </View>

          <View style={[m.plan, { borderColor: "#F3D5AD", backgroundColor: "#FFF9F1" }]}>
            <View style={[m.planIcon, { backgroundColor: "#FFECD5" }]}><Crown size={22} color="#D98219" /></View>
            <View style={{ flex: 1 }}>
              <Text style={m.planTag}>SECOND EXAM</Text>
              <Text style={m.planTitle}>Premium Exam</Text>
              <Text style={m.planText}>Unlock your second CET examination with a subscription.</Text>
            </View>
            <Text style={{ color: "#D98219", fontSize: 21, fontWeight: "800" }}>₹300</Text>
          </View>

          <View style={m.includes}>
            <Text style={m.includesTitle}>Subscription Details</Text>
            {["Access to your second CET exam", "Practice and examination access", "Secure online examination"].map(txt => (
              <View key={txt} style={m.includesRow}>
                <CheckCircle2 size={16} color="#00A879" />
                <Text style={m.includesText}>{txt}</Text>
              </View>
            ))}
          </View>

          <View style={m.total}>
            <Text style={{ color: "#263653", fontSize: 13, fontWeight: "600" }}>Amount to Pay</Text>
            <Text style={{ color: "#D98219", fontSize: 23, fontWeight: "800" }}>₹300</Text>
          </View>

          <Pressable onPress={() => onProceed(exam)} style={{ marginTop: 17 }}>
            <LinearGradient colors={subscribeGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={m.pay}>
              <Text style={m.payText}>Proceed to Pay ₹300</Text>
              <ArrowRight size={19} color="#fff" />
            </LinearGradient>
          </Pressable>

          <View style={m.secure}>
            <Lock size={14} color="#929BAD" />
            <Text style={{ color: "#929BAD", fontSize: 10 }}>Secure payment • CET subscription</Text>
          </View>
        </View>
      </>
    );
  } else if (type === "tests") {
    wide = true;
    const rows = getAvailableTests(exam);
    content = (
      <>
        <ModalHeading tinted label={`${exam.name} EXAMINATION`} title="Available Tests"
          subtitle={`All available ${exam.name} mock tests and practice examinations.`}
          close={close}
          right={
            <View style={m.badge}>
              <ClipboardList size={16} color="#6957FF" />
              <Text style={m.badgeText}>{rows.length} Tests</Text>
            </View>
          } />
        <View style={{ paddingTop: 16 }}>
          <ScrollView style={{ maxHeight: 440 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
            {rows.length > 0 ? rows.map(test => (
              <View key={test.id} style={m.testRow}>
                <View style={m.testTop}>
                  <View style={m.testIcon}>
                    {test.id === 1 ? <Trophy size={24} color="#6957FF" /> : <ClipboardList size={23} color="#6957FF" />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={m.testName}>{test.name}</Text>
                    <Text style={m.testType}>{test.type}</Text>
                  </View>
                </View>
                <View style={m.testBottom}>
                  <View style={m.meta}>
                    <Clock size={18} color="#6957FF" />
                    <View style={{ gap: 4 }}>
                      <Text style={m.metaLabel}>Duration</Text>
                      <Text style={m.metaValue}>{test.duration}</Text>
                    </View>
                  </View>
                  <View style={m.meta}>
                    <CircleHelp size={19} color="#6957FF" />
                    <View style={{ gap: 4 }}>
                      <Text style={m.metaLabel}>Questions</Text>
                      <Text style={m.metaValue}>{test.questions}</Text>
                    </View>
                  </View>
                  <View style={m.testStatus}>
                    <View style={m.testStatusDot} />
                    <Text style={m.testStatusText}>{test.status}</Text>
                  </View>
                </View>
              </View>
            )) : (
              <Empty icon={<ClipboardList size={40} color="#6957FF" />}
                title="No Tests Available Yet" text={`New ${exam.name} tests will be available soon.`} />
            )}
          </ScrollView>

          <LinearGradient colors={["#EFEBFF", "#E6EAFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={m.footer}>
            <Trophy size={32} color="#6957FF" />
            <View style={{ flex: 1 }}>
              <Text style={m.footerTitle}>Prepare Smart. Score High!</Text>
              <Text style={m.footerText}>Take mock tests and track your performance.</Text>
            </View>
          </LinearGradient>
        </View>
      </>
    );
  } else {
    const data = {
      taken: {
        title: `${exam.name} Tests Taken`,
        subtitle: "Your completed examination history.",
        rows: exam.taken ? Array.from({ length: exam.taken }, (_, i) => `Mock Test ${i + 1} — Completed`) : [],
      },
      score: {
        title: `${exam.name} Average Score`,
        subtitle: "Your examination performance overview.",
        rows: [`Average Score: ${exam.score}`, `Tests Attempted: ${exam.taken}`, `Total Available Tests: ${exam.tests}`],
      },
      explore: {
        title: `Start ${exam.name} Preparation`,
        subtitle: `Prepare for ${exam.full}.`,
        rows: [`Available Tests: ${exam.tests}`, `Subjects: ${exam.subjects.join(", ")}`, `Availability: ${exam.date}`],
      },
    }[type];

    content = (
      <>
        <ModalHeading label={`${exam.name} EXAMINATION`} title={data.title} subtitle={data.subtitle} close={close} />
        <View style={{ gap: 10, marginVertical: 19 }}>
          {data.rows.length ? data.rows.map((item, i) => (
            <View key={i} style={m.row}>
              <View style={m.rowIcon}>
                {type === "taken" ? <CheckCircle2 size={19} color="#6957FF" /> : <ClipboardList size={19} color="#6957FF" />}
              </View>
              <Text style={m.rowText}>{item}</Text>
            </View>
          )) : (
            <Empty icon={<ClipboardList size={35} color="#6957FF" />}
              title="No completed tests yet" text="Start preparing to see your test history." />
          )}
        </View>
        <DoneButton label="Close" onPress={close} />
      </>
    );
  }

  return (
    <Modal transparent animationType="fade" visible onRequestClose={close}>
      <Pressable style={m.overlay} onPress={close}>
        <Pressable style={[m.modal, wide && m.modalWide]} onPress={e => e.stopPropagation()}>
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            {content}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* =====================================
   MAIN EXAM SCREEN
===================================== */

type ExamProps = {
  onNavigate?: (route: "Exam" | "Profile") => void;
};

export default function Exam({ onNavigate }: ExamProps) {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const [cardsY, setCardsY] = useState(0);

  const [search, setSearch] = useState("");
  const [activeNav, setActiveNav] = useState("Exams");
  const [modal, setModal] = useState<ModalState | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (isFocused) setActiveNav("Exams");
  }, [isFocused]);

  const filtered = exams.filter(e =>
    `${e.name} ${e.full} ${e.subjects.join(" ")}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleNavigation = (label: string) => {
    setActiveNav(label);
    setMenuOpen(false);
    if (label === "Profile") onNavigate?.("Profile");
    if (label === "Exams") onNavigate?.("Exam");
  };

  const proceedToPayment = () => {
    setModal(null);
    setToast("Payment gateway is not connected yet. Please integrate Razorpay to accept payments.");
  };

  const features = [
    { Icon: Target, color: "#805BFF", title: "Crack Your Goals", sub: "With Expert Guidance" },
    { Icon: Zap, color: "#00C6A1", title: "Smart Preparation", sub: "Study Smart, Score High" },
    { Icon: Trophy, color: "#FFAA24", title: "Bright Future", sub: "Build a Successful Career" },
  ];

  return (
    <View style={s.root}>
      {/* TOPBAR */}
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#101D42" }}>
        <LinearGradient colors={["#101D42", "#25205E"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.topbar}>
          <Pressable onPress={() => setMenuOpen(true)} style={s.iconBtn}>
            <Menu size={22} color="#fff" />
          </Pressable>

          <View style={s.search}>
            <Search size={20} color="#fff" />
            <TextInput
              placeholder="Search exams..."
              placeholderTextColor="#D0C9FF"
              value={search}
              onChangeText={setSearch}
              style={s.searchInput}
            />
            {!!search && (
              <Pressable onPress={() => setSearch("")}><X size={16} color="#fff" /></Pressable>
            )}
          </View>

          <Pressable style={s.bell} onPress={() => setToast("You have 3 notifications.")}>
            <Bell size={22} color="#fff" />
            <View style={s.bellBadge}><Text style={s.bellBadgeText}>3</Text></View>
          </Pressable>

          <Pressable onPress={() => setProfileOpen(!profileOpen)}>
            <View style={s.avatar}><UserRound size={22} color="#fff" /></View>
          </Pressable>
        </LinearGradient>
      </SafeAreaView>

      <ScrollView ref={scrollRef} contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* HERO */}
        <LinearGradient colors={["#263F70", "#315F96", "#4A83BD"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1434030216411-0b793f4b4171?auto=format&fit=crop&w=1000&q=90" }}
            style={s.heroImg}
          />

          <View style={s.badge}>
            <GraduationCap size={20} color="#9B7BFF" />
            <Text style={s.badgeText}>Your Dream, Our Mission</Text>
          </View>

          <Text style={s.h1}>Select Your <Text style={{ color: "#A98BFF" }}>Exam</Text></Text>
          <Text style={s.heroP}>Choose from JEE, NEET, CET and FMGE and start your journey towards success.</Text>

          <Pressable onPress={() => scrollRef.current?.scrollTo({ y: cardsY, animated: true })} style={{ alignSelf: "flex-start" }}>
            <LinearGradient colors={["#8B60FF", "#5424E5"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.start}>
              <Text style={s.startText}>Start Preparation</Text>
              <View style={s.startArrow}><ArrowRight size={20} color="#fff" /></View>
            </LinearGradient>
          </Pressable>

          <View style={{ gap: 8, marginTop: 23 }}>
            {features.map(({ Icon, color, title, sub }) => (
              <View key={title} style={s.feature}>
                <Icon size={34} color={color} />
                <View style={{ gap: 6, flex: 1 }}>
                  <Text style={s.featureTitle}>{title}</Text>
                  <Text style={s.featureSub}>{sub}</Text>
                </View>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* EXAM CARDS */}
        <View style={s.cardsSection} onLayout={e => setCardsY(e.nativeEvent.layout.y)}>
          <View style={{ marginBottom: 19, gap: 15 }}>
            <View>
              <Text style={s.eyebrow}>YOUR LEARNING JOURNEY</Text>
              <Text style={s.cardsTitle}>Select Your Examination</Text>
              <Text style={s.cardsSub}>Choose your preferred exam and continue your preparation.</Text>
            </View>
            <View style={s.countPill}>
              <Text style={s.countText}>{filtered.length} Exams Available</Text>
            </View>
          </View>

          {filtered.map(exam => (
            <ExamCard
              key={exam.id}
              exam={exam}
              onDetails={(e, type) =>
                setModal({ exam: e, type: e.status === "Unavailable" ? "unavailable" : type })}
              onExplore={e =>
                setModal({ exam: e, type: e.status === "Unavailable" ? "unavailable" : "explore" })}
              onSubscribe={e => setModal({ exam: e, type: "subscription" })}
              onNotify={() => setToast("You will be notified when this exam becomes available.")}
            />
          ))}

          {filtered.length === 0 && (
            <View style={s.noExams}>
              <Search size={35} color="#6957FF" />
              <Text style={s.noTitle}>No exams found</Text>
              <Text style={s.noText}>Try searching for JEE, NEET, CET or FMGE.</Text>
              <Pressable style={s.clearBtn} onPress={() => setSearch("")}>
                <Text style={{ color: "#fff" }}>Clear Search</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>

      {/* PROFILE MENU */}
      {profileOpen && (
        <>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setProfileOpen(false)} />
          <View style={[s.profileMenu, { top: insets.top + 66 }]}>
            <Text style={s.profileName}>Gayatri Gadbail</Text>
            <Text style={s.profileRole}>Student Account</Text>
            {["Profile", "Settings"].map(label => (
              <Pressable key={label} style={s.profileItem}
                onPress={() => { setProfileOpen(false); handleNavigation(label); }}>
                <Text style={s.profileItemText}>{label === "Profile" ? "My Profile" : label}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      {/* SIDEBAR DRAWER */}
      {menuOpen && (
        <View style={StyleSheet.absoluteFill}>
          <Pressable style={s.backdrop} onPress={() => setMenuOpen(false)} />
          <LinearGradient
            colors={["#07152D", "#101D42", "#17104B"]} locations={[0, 0.75, 1]}
            style={[s.sidebar, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 16 }]}
          >
            <View style={s.logo}>
              <GraduationCap size={43} color="#987BFF" fill="#6957FF" />
              <Text style={s.logoText}>Exam<Text style={{ color: "#9B7BFF" }}>Prep</Text></Text>
            </View>
            <Text style={s.caption}>MAIN MENU</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {navItems.map(([label, Icon]) => {
                const active = activeNav === label;
                return (
                  <Pressable key={label} onPress={() => handleNavigation(label)} style={{ marginBottom: 7 }}>
                    {active ? (
                      <LinearGradient colors={["#7147F5", "#4D26D4"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.navBtn}>
                        <Icon size={21} color="#fff" />
                        <Text style={[s.navText, { color: "#fff" }]}>{label}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={s.navBtn}>
                        <Icon size={21} color="#E4E8F8" />
                        <Text style={s.navText}>{label}</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={s.upgrade}>
              <Crown size={29} color="#FFAA24" fill="#FFAA24" />
              <Text style={s.upgradeTitle}>Upgrade to Premium Plan</Text>
              <Text style={s.upgradeText}>Get unlimited mock tests, advanced analytics and more!</Text>
              <Pressable onPress={() => { setMenuOpen(false); setToast("Premium plans coming soon!"); }}>
                <LinearGradient colors={["#7650FF", "#5427DB"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.upgradeBtn}>
                  <Text style={s.upgradeBtnText}>View Plans</Text>
                  <ArrowRight size={16} color="#fff" />
                </LinearGradient>
              </Pressable>
            </View>

            <View style={s.secureRow}>
              <CheckCircle2 size={15} color="#9BA9CC" />
              <Text style={{ color: "#9BA9CC", fontSize: 10 }}>Secure Examination Portal</Text>
            </View>
          </LinearGradient>
        </View>
      )}

      <ExamModal modal={modal} close={() => setModal(null)} onProceed={proceedToPayment} />

      {!!toast && (
        <View style={[s.toast, { bottom: insets.bottom + 25 }]}>
          <CheckCircle2 size={19} color="#126B56" />
          <Text style={s.toastText}>{toast}</Text>
          <Pressable onPress={() => setToast("")}><X size={16} color="#66718A" /></Pressable>
        </View>
      )}
    </View>
  );
}

/* =====================================
   STYLES
===================================== */

const c = StyleSheet.create({
  card: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 21, backgroundColor: "#fff",
    overflow: "hidden", marginBottom: 19,
    shadowColor: "#102344", shadowOpacity: 0.1, shadowRadius: 12, shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  banner: { minHeight: 190, paddingVertical: 26, paddingHorizontal: 21, overflow: "hidden", justifyContent: "center" },
  circle: { position: "absolute", borderRadius: 999, borderWidth: 1, borderColor: "rgba(255,255,255,0.15)", backgroundColor: "rgba(255,255,255,0.05)" },
  wave: {
    position: "absolute", left: "-10%", bottom: -59, width: "120%", height: 100,
    borderTopLeftRadius: 200, borderTopRightRadius: 200,
    backgroundColor: "rgba(255,255,255,0.11)", transform: [{ rotate: "-5deg" }],
  },
  status: {
    position: "absolute", top: 19, right: 16, flexDirection: "row", alignItems: "center",
    gap: 7, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 25, zIndex: 3,
  },
  statusDot: { width: 9, height: 9, borderRadius: 5 },
  statusText: { fontSize: 10, fontWeight: "800" },
  examName: { marginTop: 15, marginBottom: 11, color: "#fff", fontSize: 35, fontWeight: "900", letterSpacing: -0.8 },
  examFull: { color: "#fff", fontSize: 12, fontWeight: "600", lineHeight: 18, maxWidth: 220 },
  art: { position: "absolute", right: 10, bottom: 3, width: 112, height: 112, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-8deg" }] },
  cap: { position: "absolute", top: 0, right: 0 },

  body: { paddingTop: 17, paddingHorizontal: 15, paddingBottom: 15 },
  stats: { flexDirection: "row", paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: "#E7E8F2" },
  stat: { flex: 1, alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 7, paddingHorizontal: 2 },
  statBorder: { borderRightWidth: 1, borderRightColor: "#E6E7F1" },
  statLabel: { color: "#25365B", fontSize: 10, fontWeight: "600" },
  statValue: { color: "#102344", fontSize: 14, fontWeight: "800" },

  subjects: { minHeight: 77, marginTop: 13 },
  subjectsTitle: { fontSize: 12, fontWeight: "800", marginBottom: 9 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { paddingVertical: 6, paddingHorizontal: 9, borderRadius: 20 },
  chipText: { fontSize: 9, fontWeight: "700" },

  avail: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 49, marginTop: 7, paddingVertical: 5, paddingHorizontal: 3 },
  availLabel: { color: "#6D7890", fontSize: 10 },
  availValue: { color: "#102344", fontSize: 12, fontWeight: "800" },

  action: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, minHeight: 46, marginTop: 10, borderRadius: 30 },
  actionDisabled: { backgroundColor: "#E8EAF0", borderWidth: 1, borderColor: "#D8DCE5" },
  actionText: { color: "#fff", fontSize: 12, fontWeight: "800" },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(3,13,37,0.72)", justifyContent: "center", padding: 20 },
  modal: { maxHeight: "85%", padding: 25, borderRadius: 20, borderWidth: 1, borderColor: "#E7E2FF", backgroundColor: "#fff" },
  modalWide: { padding: 16, borderRadius: 24 },

  heading: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: "#E9EAF2" },
  headingTinted: { backgroundColor: "#EEEBFF", padding: 16, borderRadius: 16, borderBottomColor: "#E8E5FA" },
  label: { color: "#6957FF", fontSize: 10, fontWeight: "800", letterSpacing: 1.4 },
  title: { marginVertical: 8, color: "#102344", fontSize: 21, fontWeight: "800" },
  subtitle: { color: "#78839A", fontSize: 12, lineHeight: 19 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#F0EDFF", alignItems: "center", justifyContent: "center" },

  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 55, padding: 11, borderWidth: 1, borderColor: "#ECEAF6", borderRadius: 10, backgroundColor: "#FAFAFF" },
  rowIcon: { width: 35, height: 35, borderRadius: 9, backgroundColor: "#EEE9FF", alignItems: "center", justifyContent: "center" },
  rowText: { flex: 1, color: "#283958", fontSize: 12, fontWeight: "600" },

  empty: { alignItems: "center", gap: 9, paddingVertical: 30, paddingHorizontal: 10 },
  emptyTitle: { color: "#263655", fontSize: 14, fontWeight: "700", textAlign: "center" },
  emptyText: { color: "#8C96AA", fontSize: 12, textAlign: "center" },

  done: { minHeight: 43, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  doneText: { color: "#fff", fontSize: 13, fontWeight: "700" },

  plan: { flexDirection: "row", alignItems: "center", gap: 12, padding: 15, marginBottom: 12, borderWidth: 1, borderRadius: 13 },
  planIcon: { width: 42, height: 42, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  planTag: { color: "#8A93A5", fontSize: 10, fontWeight: "800" },
  planTitle: { marginVertical: 4, color: "#172747", fontSize: 15, fontWeight: "700" },
  planText: { color: "#7C879B", fontSize: 11, lineHeight: 16 },
  includes: { padding: 14, marginTop: 15, borderRadius: 11, backgroundColor: "#F6F7FC" },
  includesTitle: { marginBottom: 6, color: "#172747", fontSize: 13, fontWeight: "700" },
  includesRow: { flexDirection: "row", alignItems: "center", gap: 8, marginVertical: 5 },
  includesText: { color: "#59667D", fontSize: 11 },
  total: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 15, paddingHorizontal: 2, marginTop: 8, borderBottomWidth: 1, borderBottomColor: "#E9EDF4" },
  pay: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 11 },
  payText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  secure: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 12 },

  badge: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 8, paddingHorizontal: 8, borderRadius: 12, borderWidth: 1, borderColor: "#E4DDFF", backgroundColor: "#fff" },
  badgeText: { color: "#6957FF", fontSize: 11, fontWeight: "800" },
  testRow: { padding: 12, marginBottom: 10, borderWidth: 1, borderColor: "#EEECF8", borderRadius: 15, backgroundColor: "#fff", gap: 10 },
  testTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  testIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: "#EEEBFF", alignItems: "center", justifyContent: "center" },
  testName: { color: "#102344", fontSize: 14, fontWeight: "800", marginBottom: 4 },
  testType: { color: "#777F9A", fontSize: 12 },
  testBottom: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12, paddingLeft: 52 },
  meta: { flexDirection: "row", alignItems: "center", gap: 8 },
  metaLabel: { color: "#8990A3", fontSize: 11 },
  metaValue: { color: "#102344", fontSize: 13, fontWeight: "800" },
  testStatus: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 9, paddingHorizontal: 14, borderRadius: 30, backgroundColor: "#E0F7EB" },
  testStatusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#00B894" },
  testStatusText: { color: "#078849", fontSize: 12, fontWeight: "800" },
  footer: { flexDirection: "row", alignItems: "center", gap: 15, marginTop: 8, padding: 14, borderRadius: 15 },
  footerTitle: { color: "#4826BD", fontSize: 14, fontWeight: "800" },
  footerText: { color: "#69749A", fontSize: 12, marginTop: 4 },
});

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.section },
  content: { padding: 12, paddingBottom: 35 },

  topbar: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 13, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#383078" },
  iconBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  search: { flex: 1, height: 46, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 15, borderRadius: 30, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)", backgroundColor: "rgba(255,255,255,0.08)" },
  searchInput: { flex: 1, color: "#fff", fontSize: 13, padding: 0 },
  bell: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: "rgba(255,255,255,0.22)", backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  bellBadge: { position: "absolute", top: -3, right: -3, width: 17, height: 17, borderRadius: 9, borderWidth: 2, borderColor: "#101D42", backgroundColor: "#FF4D67", alignItems: "center", justifyContent: "center" },
  bellBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  avatar: { width: 43, height: 43, borderRadius: 22, borderWidth: 2, borderColor: "#A995FF", backgroundColor: "#6A4FE0", alignItems: "center", justifyContent: "center" },

  hero: { minHeight: 540, overflow: "hidden", borderWidth: 1, borderColor: "#5B8CC5", borderRadius: 22, paddingHorizontal: 18, paddingVertical: 25 },
  heroImg: { position: "absolute", right: 0, bottom: 0, width: "55%", height: "45%", opacity: 0.16, borderTopLeftRadius: 120 },
  badge: { flexDirection: "row", alignItems: "center", gap: 10, alignSelf: "flex-start", paddingVertical: 9, paddingHorizontal: 17, borderWidth: 1, borderColor: "#7654FF", borderRadius: 30, backgroundColor: "rgba(105,87,255,0.13)" },
  badgeText: { color: "#C2A8FF", fontSize: 13, fontWeight: "700" },
  h1: { marginTop: 17, marginBottom: 13, color: "#fff", fontSize: 30, lineHeight: 36, fontWeight: "900", letterSpacing: -1.5 },
  heroP: { color: "#C5D1EE", fontSize: 14, fontWeight: "500", lineHeight: 24 },
  start: {
    flexDirection: "row", alignItems: "center", gap: 20, minHeight: 57, marginTop: 24,
    paddingVertical: 6, paddingLeft: 25, paddingRight: 8, borderRadius: 35,
    ...Platform.select({
      ios: { shadowColor: "#6037FF", shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 6 },
    }),
  },
  startText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  startArrow: { width: 41, height: 41, borderRadius: 21, backgroundColor: "#28148B", alignItems: "center", justifyContent: "center" },
  feature: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 9, paddingHorizontal: 12, borderWidth: 1, borderColor: "rgba(83,112,223,0.3)", borderRadius: 15, backgroundColor: "rgba(13,31,78,0.7)" },
  featureTitle: { color: "#fff", fontSize: 12, fontWeight: "700" },
  featureSub: { color: "#BCC9E8", fontSize: 9 },

  cardsSection: { paddingTop: 30 },
  eyebrow: { color: "#6957FF", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  cardsTitle: { marginVertical: 6, color: "#102344", fontSize: 23, fontWeight: "800" },
  cardsSub: { color: "#768099", fontSize: 12 },
  countPill: { alignSelf: "flex-start", paddingVertical: 10, paddingHorizontal: 15, borderWidth: 1, borderColor: "#DDD7FF", borderRadius: 25, backgroundColor: "#fff" },
  countText: { color: "#6047D9", fontSize: 11, fontWeight: "700" },

  noExams: { alignItems: "center", gap: 8, padding: 20, paddingVertical: 55, borderWidth: 1, borderStyle: "dashed", borderColor: "#C9C2EE", borderRadius: 15, backgroundColor: "#fff" },
  noTitle: { color: "#102344", fontSize: 17, fontWeight: "700" },
  noText: { color: "#7A849D", fontSize: 13 },
  clearBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20, backgroundColor: "#6957FF" },

  profileMenu: { position: "absolute", right: 12, width: 175, padding: 7, borderWidth: 1, borderColor: "#E8E6F4", borderRadius: 12, backgroundColor: "#fff", elevation: 12, shadowColor: "#101D42", shadowOpacity: 0.18, shadowRadius: 15, shadowOffset: { width: 0, height: 12 } },
  profileName: { paddingHorizontal: 11, paddingTop: 8, color: "#102344", fontSize: 12, fontWeight: "700" },
  profileRole: { paddingHorizontal: 11, paddingBottom: 6, color: "#78839A", fontSize: 10 },
  profileItem: { padding: 11, borderRadius: 8 },
  profileItemText: { color: "#102344", fontSize: 14 },

  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(3,13,37,0.6)" },
  sidebar: { position: "absolute", top: 0, bottom: 0, left: 0, width: 250, paddingHorizontal: 15 },
  logo: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 5, paddingBottom: 34 },
  logoText: { color: "#fff", fontSize: 22, fontWeight: "800", letterSpacing: -0.7 },
  caption: { marginLeft: 10, marginBottom: 13, color: "#8493B6", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  navBtn: { height: 49, flexDirection: "row", alignItems: "center", gap: 15, paddingHorizontal: 13, borderRadius: 12 },
  navText: { color: "#E4E8F8", fontSize: 13, fontWeight: "600" },
  upgrade: { marginTop: 10, marginBottom: 20, padding: 17, borderWidth: 1, borderColor: "rgba(139,112,255,0.5)", borderRadius: 17, backgroundColor: "rgba(105,87,255,0.14)" },
  upgradeTitle: { marginTop: 10, marginBottom: 7, color: "#fff", fontSize: 14, fontWeight: "700", lineHeight: 20 },
  upgradeText: { marginBottom: 12, color: "#D1D9EF", fontSize: 11, lineHeight: 18 },
  upgradeBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 38, borderRadius: 22 },
  upgradeBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  secureRow: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 4 },

  toast: { position: "absolute", left: 20, right: 20, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 14, paddingHorizontal: 17, borderWidth: 1, borderColor: "#D6EFE7", borderRadius: 12, backgroundColor: "#fff", elevation: 10, shadowColor: "#07152D", shadowOpacity: 0.15, shadowRadius: 12 },
  toastText: { flex: 1, color: "#126B56", fontSize: 12, fontWeight: "700" },
});
