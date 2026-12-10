import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  initialNotifications,
  type NotificationTone,
  type StudentNotification,
} from "../../theme/Studentnotification";

type Filter = "all" | "unread" | "read";

/* Native driver is not available on Web, so turn it on only for Android/iOS */
const NATIVE = Platform.OS !== "web";

const toneColors: Record<NotificationTone, { background: string; foreground: string }> = {
  blue: { background: "#e9e6ff", foreground: "#5b47e8" },
  green: { background: "#dff5e6", foreground: "#1f9a45" },
  orange: { background: "#fff0dc", foreground: "#f08a1c" },
  purple: { background: "#f1e4fb", foreground: "#9b3bd0" },
  cyan: { background: "#e1f1ff", foreground: "#1479d4" },
  gold: { background: "#ffe9d6", foreground: "#e8702a" },
  coupon: { background: "#dff5e6", foreground: "#1f9a45" },
  red: { background: "#ffe3e6", foreground: "#e5384f" },
};

const menuItems: { label: string; icon: string; active?: boolean }[] = [
  { label: "Dashboard", icon: "🏠" },
  { label: "My Exams", icon: "📝" },
  { label: "Schedule Exam", icon: "📅" },
  { label: "My Results", icon: "🏆" },
  { label: "Subscriptions", icon: "💎" },
  { label: "Notifications", icon: "🔔", active: true },
  { label: "Profile", icon: "👤" },
  { label: "Settings", icon: "⚙️" },
];

const footerItems: { label: string; icon: string }[] = [
  { label: "Help & Support", icon: "🛟" },
  { label: "Logout", icon: "🚪" },
];

const animateLayout = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

/* ---------- Small animated pieces ---------- */
function PulseDot() {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIVE }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIVE }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] });

  return <Animated.View style={[styles.unreadDot, { opacity, transform: [{ scale }] }]} />;
}

function PopBadge({ value }: { value: number }) {
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scale.setValue(0.5);
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: NATIVE }).start();
  }, [value, scale]);

  return (
    <Animated.View style={[styles.headingBadge, { transform: [{ scale }] }]}>
      <Text style={styles.headingBadgeText}>{value}</Text>
    </Animated.View>
  );
}

/* ---------- Notification card ---------- */
function NotificationCard({
  item,
  index,
  wideLayout,
  onOpen,
}: {
  item: StudentNotification;
  index: number;
  wideLayout: boolean;
  onOpen: (item: StudentNotification) => void;
}) {
  const tone = toneColors[item.tone];
  const enter = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;
  const unreadAnim = useRef(new Animated.Value(item.unread ? 1 : 0)).current;
  const firstIndex = useRef(index).current;

  /* one-by-one entrance: each card slides in from the right after the previous one */
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 520,
      delay: 150 + Math.min(firstIndex, 10) * 130,
      easing: Easing.out(Easing.back(1.1)),
      useNativeDriver: NATIVE,
    }).start();
  }, [enter, firstIndex]);

  useEffect(() => {
    Animated.timing(unreadAnim, {
      toValue: item.unread ? 1 : 0,
      duration: 350,
      useNativeDriver: false,
    }).start();
  }, [item.unread, unreadAnim]);

  const pressTo = (value: number) =>
    Animated.spring(press, { toValue: value, speed: 40, bounciness: 6, useNativeDriver: NATIVE }).start();

  const backgroundColor = unreadAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#ffffff", "#f1eeff"],
  });
  const translateX = enter.interpolate({ inputRange: [0, 1], outputRange: [60, 0] });
  const opacity = enter.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 0.8, 1] });

  const status = (
    <View style={styles.statusRow}>
      <View style={[styles.statusDot, item.unread && styles.unreadStatusDot]} />
      <Text style={styles.statusText}>{item.unread ? "Unread" : "Read"}</Text>
    </View>
  );

  const pill = (
    <Text
      style={[
        styles.category,
        wideLayout && styles.categoryWide,
        { color: tone.foreground, backgroundColor: tone.background },
      ]}
    >
      {item.category}
    </Text>
  );

  return (
    <Animated.View style={{ opacity, transform: [{ translateX }, { scale: press }] }}>
      <Animated.View style={[styles.card, { backgroundColor, borderLeftColor: tone.foreground }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.title}. ${item.unread ? "Unread" : "Read"}. Tap to open message.`}
          onPress={() => onOpen(item)}
          onPressIn={() => pressTo(0.985)}
          onPressOut={() => pressTo(1)}
          style={[styles.cardRow, !wideLayout && styles.cardRowMobile]}
        >
          <View style={[styles.icon, !wideLayout && styles.iconMobile, { backgroundColor: tone.background }]}>
            <Text style={[styles.iconText, { color: tone.foreground }]}>{item.icon}</Text>
          </View>

          <View style={styles.copy}>
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              {item.unread && <PulseDot />}
            </View>
            <Text style={styles.detail} numberOfLines={wideLayout ? 1 : 2}>
              {item.detail}
            </Text>
            {!wideLayout && (
              <View style={styles.metaRow}>
                {pill}
                <Text style={styles.time}>◷ {item.time}</Text>
                <View style={styles.metaSpacer} />
                {status}
              </View>
            )}
          </View>

          {wideLayout && (
            <>
              {pill}
              <Text style={styles.timeWide}>◷  {item.time}</Text>
              <View style={styles.statusWide}>{status}</View>
            </>
          )}
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

/* ---------- Top banner (drops in from above) ---------- */
function TopBanner({ unreadCount, onViewAll }: { unreadCount: number; onViewAll: () => void }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE,
    }).start();
  }, [anim]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-18, 0] });

  return (
    <Animated.View style={[styles.banner, { opacity: anim, transform: [{ translateY }] }]}>
      <View style={styles.bannerLeft}>
        <View style={styles.bannerIcon}>
          <Text style={styles.bannerIconText}>i</Text>
        </View>
        <Text style={styles.bannerText}>
          {unreadCount === 0
            ? "You're all caught up"
            : `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
        </Text>
      </View>
      <Pressable onPress={onViewAll}>
        <Text style={styles.bannerLink}>View all notifications →</Text>
      </Pressable>
    </Animated.View>
  );
}

/* ---------- Drop-down popup (slides in from the top) ---------- */
function NotificationPopup({
  item,
  onClose,
}: {
  item: StudentNotification;
  onClose: () => void;
}) {
  const tone = toneColors[item.tone];
  const anim = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);
  const topInset = Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) + 10 : 56;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE,
    }).start();
  }, [anim]);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    Animated.timing(anim, {
      toValue: 0,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: NATIVE,
    }).start(() => onClose());
  };

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-420, 0] });

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={close}>
      <View style={styles.popRoot}>
        <Animated.View style={[styles.popBackdrop, { opacity: anim }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close message"
            onPress={close}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.popPanel,
            { paddingTop: topInset, opacity: anim, transform: [{ translateY }] },
          ]}
        >
          <View style={[styles.popAccent, { backgroundColor: tone.foreground }]} />
          <View style={styles.popHeader}>
            <View style={[styles.popIcon, { backgroundColor: tone.background }]}>
              <Text style={[styles.popIconText, { color: tone.foreground }]}>{item.icon}</Text>
            </View>
            <View style={styles.popTitleGroup}>
              <Text style={styles.popTitle}>{item.title}</Text>
              <View style={styles.popMeta}>
                <Text
                  style={[
                    styles.category,
                    { color: tone.foreground, backgroundColor: tone.background },
                  ]}
                >
                  {item.category}
                </Text>
                <Text style={styles.time}>◷ {item.time}</Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close message"
              onPress={close}
              hitSlop={10}
              style={styles.popClose}
            >
              <Text style={styles.popCloseText}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.popBody}>{item.body}</Text>

          <View style={styles.popFooter}>
            <View style={styles.popReadDot} />
            <Text style={styles.popReadText}>Marked as read</Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

/* ---------- Sidebar ---------- */
function Sidebar({
  compact = false,
  drawer = false,
  unreadCount,
  onNavigate,
}: {
  compact?: boolean;
  drawer?: boolean;
  unreadCount: number;
  onNavigate: () => void;
}) {
  return (
    <View style={[styles.sidebar, compact && styles.sidebarCompact, drawer && styles.sidebarDrawer]}>
      <View style={[styles.brand, compact && styles.brandCompact]}>
        <View style={styles.brandMark}>
          <Text style={styles.brandLetter}>E</Text>
        </View>
        {!compact && (
          <View>
            <Text style={styles.brandName}>
              Exam<Text style={styles.brandAccent}>Prep</Text>
            </Text>
            <Text style={styles.brandCaption}>Manage. Serve. Succeed.</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.menuScroll} contentContainerStyle={styles.menu} showsVerticalScrollIndicator={false}>
        {menuItems.map((m) => (
          <Pressable
            key={m.label}
            accessibilityRole="button"
            accessibilityState={{ selected: !!m.active }}
            onPress={onNavigate}
            style={[styles.menuItem, compact && styles.menuItemCompact, m.active && styles.menuItemActive]}
          >
            <Text style={styles.menuIcon}>{m.icon}</Text>
            {!compact && <Text style={styles.menuText}>{m.label}</Text>}
            {!compact && m.active && unreadCount > 0 && (
              <View style={styles.menuBadge}>
                <Text style={styles.menuBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.sidebarBottom}>
        {footerItems.map((f) => (
          <Pressable
            key={f.label}
            accessibilityRole="button"
            onPress={onNavigate}
            style={[styles.menuItem, compact && styles.menuItemCompact]}
          >
            <Text style={styles.menuIcon}>{f.icon}</Text>
            {!compact && (
              <Text style={[styles.menuText, f.label === "Logout" && styles.logoutText]}>{f.label}</Text>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/* ---------- Screen ---------- */
export default function StudentNotifications() {
  const { width } = useWindowDimensions();
  const wideLayout = width > 760;
  const showDrawer = width <= 520;

  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<StudentNotification | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerAnim = useRef(new Animated.Value(0)).current;

  const unreadCount = notifications.filter((n) => n.unread).length;
  const counts: Record<Filter, number> = {
    all: notifications.length,
    unread: unreadCount,
    read: notifications.length - unreadCount,
  };
  const items = useMemo(
    () =>
      notifications.filter((n) =>
        filter === "all" ? true : filter === "unread" ? n.unread : !n.unread,
      ),
    [filter, notifications],
  );

  /* tap a card: mark it read automatically and show only its message in the popup */
  const openCard = (item: StudentNotification) => {
    if (item.unread) {
      animateLayout();
      setNotifications((cur) => cur.map((n) => (n.id === item.id ? { ...n, unread: false } : n)));
    }
    setSelected({ ...item, unread: false });
  };

  const markAllRead = () => {
    animateLayout();
    setNotifications((cur) => cur.map((n) => ({ ...n, unread: false })));
  };

  const changeFilter = (value: Filter) => {
    animateLayout();
    setFilter(value);
  };

  const openDrawer = () => {
    setDrawerOpen(true);
    Animated.timing(drawerAnim, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE,
    }).start();
  };
  const closeDrawer = () => {
    Animated.timing(drawerAnim, { toValue: 0, duration: 220, useNativeDriver: NATIVE }).start(({ finished }) => {
      if (finished) setDrawerOpen(false);
    });
  };

  const tabLabel: Record<Filter, string> = { all: "All", unread: "Unread", read: "Read" };
  const tabIcon: Record<Filter, string> = { all: "▦", unread: "●", read: "✓" };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.layout}>
        {!showDrawer && <Sidebar compact={!wideLayout} unreadCount={unreadCount} onNavigate={() => {}} />}

        <View style={styles.main}>
          <ScrollView
            contentContainerStyle={[styles.screen, wideLayout ? styles.screenWide : styles.screenMobile]}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              {showDrawer && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open navigation"
                  onPress={openDrawer}
                  style={styles.menuButton}
                >
                  <Text style={styles.menuButtonText}>☰</Text>
                </Pressable>
              )}
              <View style={[styles.headingIcon, !wideLayout && styles.headingIconMobile]}>
                <Text style={styles.headingIconText}>🔔</Text>
                {unreadCount > 0 && <PopBadge value={unreadCount} />}
              </View>
              <View style={styles.headingTextGroup}>
                <Text style={[styles.heading, !wideLayout && styles.headingMobile]}>Notifications</Text>
                <Text style={[styles.subtitle, !wideLayout && styles.subtitleMobile]}>
                  Stay updated with exam reminders, results and important announcements.
                </Text>
              </View>
              {wideLayout && (
                <View style={styles.profile}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>G</Text>
                  </View>
                  <View>
                    <Text style={styles.profileName}>Gayatri Gadbail</Text>
                    <Text style={styles.profileRole}>Student</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Panel */}
            <View style={[styles.panel, !wideLayout && styles.panelMobile]}>
              {/* Banner now at the top */}
              <TopBanner unreadCount={unreadCount} onViewAll={() => changeFilter("all")} />

              <View style={styles.toolbar}>
                <View style={[styles.tabs, !wideLayout && styles.tabsMobile]} accessibilityRole="tablist">
                  {(["all", "unread", "read"] as Filter[]).map((value) => {
                    const isSelected = filter === value;
                    return (
                      <Pressable
                        key={value}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => changeFilter(value)}
                        style={[styles.tab, !wideLayout && styles.tabMobile, isSelected && styles.selectedTab]}
                      >
                        <Text style={[styles.tabIcon, isSelected && styles.selectedTabText]}>{tabIcon[value]}</Text>
                        <Text
                          style={[
                            styles.tabText,
                            !wideLayout && styles.tabTextMobile,
                            isSelected && styles.selectedTabText,
                          ]}
                        >
                          {tabLabel[value]} ({counts[value]})
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Pressable
                  accessibilityRole="button"
                  disabled={unreadCount === 0}
                  onPress={markAllRead}
                  style={({ pressed }) => [
                    styles.markReadButton,
                    !wideLayout && styles.markReadButtonMobile,
                    unreadCount === 0 && styles.disabledButton,
                    pressed && unreadCount > 0 && styles.pressedButton,
                  ]}
                >
                  <Text style={[styles.markReadText, unreadCount === 0 && styles.disabledText]}>
                    ✓ Mark all as read
                  </Text>
                </Pressable>
              </View>

              {/* key={filter} remounts the list so the one-by-one animation replays on every tab change */}
              <View key={filter}>
                {items.length > 0 ? (
                  items.map((item, index) => (
                    <NotificationCard
                      key={item.id}
                      item={item}
                      index={index}
                      wideLayout={wideLayout}
                      onOpen={openCard}
                    />
                  ))
                ) : (
                  <Text style={styles.emptyState}>There are no {filter} notifications.</Text>
                )}
              </View>
            </View>
          </ScrollView>
        </View>

        {showDrawer && drawerOpen && (
          <View style={styles.drawerOverlay}>
            <Animated.View style={[styles.drawerBackdrop, { opacity: drawerAnim }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close navigation"
                onPress={closeDrawer}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
            <Animated.View
              style={[
                styles.drawerPanel,
                {
                  transform: [
                    { translateX: drawerAnim.interpolate({ inputRange: [0, 1], outputRange: [-320, 0] }) },
                  ],
                },
              ]}
            >
              <Sidebar drawer unreadCount={unreadCount} onNavigate={closeDrawer} />
            </Animated.View>
          </View>
        )}
      </View>

      {selected && <NotificationPopup item={selected} onClose={() => setSelected(null)} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f3f1fd" },
  layout: { flex: 1, flexDirection: "row", backgroundColor: "#f3f1fd" },
  main: { flex: 1, minWidth: 0, backgroundColor: "#f3f1fd" },

  /* Sidebar */
  sidebar: { width: 248, flexShrink: 0, backgroundColor: "#0f1b3d", paddingBottom: 16 },
  sidebarCompact: { width: 72 },
  sidebarDrawer: { flex: 1, width: "100%" },
  brand: { minHeight: 82, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20 },
  brandCompact: { justifyContent: "center", paddingHorizontal: 0 },
  brandMark: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#6957ff",
  },
  brandLetter: { color: "#fff", fontSize: 18, fontWeight: "800" },
  brandName: { color: "#fff", fontSize: 20, fontWeight: "800" },
  brandAccent: { color: "#8e7dff" },
  brandCaption: { marginTop: 2, color: "#aab5d0", fontSize: 9 },
  menuScroll: { flex: 1 },
  menu: { paddingHorizontal: 12, paddingTop: 16, paddingBottom: 12, gap: 4 },
  menuItem: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  menuItemCompact: { justifyContent: "center", paddingHorizontal: 0 },
  menuItemActive: { backgroundColor: "#6957ff" },
  menuIcon: { width: 24, fontSize: 18, textAlign: "center" },
  menuText: { flex: 1, color: "#fff", fontSize: 13, fontWeight: "600" },
  logoutText: { color: "#ff8b98" },
  menuBadge: {
    minWidth: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#0f1b3d",
  },
  menuBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  sidebarBottom: {
    marginHorizontal: 12,
    paddingTop: 12,
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },

  /* Drawer */
  drawerOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: "row",
    zIndex: 5,
    elevation: 5,
  },
  drawerBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(8,16,40,0.5)",
  },
  drawerPanel: { width: "78%", maxWidth: 300 },

  /* Screen */
  screen: { flexGrow: 1, paddingBottom: 24 },
  screenWide: { padding: 20 },
  screenMobile: { padding: 12 },

  /* Header */
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  menuButton: { width: 30, height: 40, alignItems: "center", justifyContent: "center" },
  menuButtonText: { color: "#182440", fontSize: 22 },
  headingIcon: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#e6e1ff",
  },
  headingIconMobile: { width: 44, height: 44, borderRadius: 14 },
  headingIconText: { fontSize: 24 },
  headingBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: "#ef3f4e",
  },
  headingBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  headingTextGroup: { flex: 1, gap: 3 },
  heading: { color: "#151d3c", fontSize: 26, fontWeight: "800" },
  headingMobile: { fontSize: 21 },
  subtitle: { color: "#4a5570", fontSize: 13, lineHeight: 18 },
  subtitleMobile: { fontSize: 11, lineHeight: 15 },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: "#fff",
  },
  avatar: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#6957ff",
  },
  avatarText: { color: "#fff", fontWeight: "700" },
  profileName: { color: "#182440", fontSize: 13, fontWeight: "700" },
  profileRole: { color: "#75809a", fontSize: 12 },

  /* Panel */
  panel: { width: "100%", padding: 12, borderRadius: 18, backgroundColor: "#fff" },
  panelMobile: { padding: 10, borderRadius: 16 },
  toolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tabsMobile: { width: "100%", flexWrap: "nowrap", gap: 6 },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: "#f1f2f7",
  },
  tabMobile: { flex: 1, justifyContent: "center", paddingHorizontal: 4, paddingVertical: 9, gap: 3 },
  selectedTab: { backgroundColor: "#6957ff" },
  tabIcon: { color: "#536078", fontSize: 11 },
  tabText: { color: "#2d3957", fontSize: 13, fontWeight: "600" },
  tabTextMobile: { fontSize: 11.5 },
  selectedTabText: { color: "#fff" },
  markReadButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#6957ff",
    borderRadius: 24,
    backgroundColor: "#fff",
  },
  markReadButtonMobile: { width: "100%", alignItems: "center" },
  disabledButton: { borderColor: "#dfe3ed" },
  pressedButton: { opacity: 0.7 },
  markReadText: { color: "#4838b2", fontSize: 13, fontWeight: "700" },
  disabledText: { color: "#8992a6" },

  /* Card */
  card: {
    marginBottom: 8,
    borderLeftWidth: 3,
    borderRadius: 12,
    shadowColor: "#1b2a5c",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  cardRowMobile: { alignItems: "flex-start", gap: 10, paddingHorizontal: 10 },
  icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  iconMobile: { width: 40, height: 40, marginTop: 2 },
  iconText: { fontSize: 21 },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  title: { flexShrink: 1, color: "#182440", fontSize: 14, fontWeight: "800" },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#2675ff" },
  detail: { color: "#3d4863", fontSize: 12, lineHeight: 17 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 5 },
  metaSpacer: { flex: 1 },
  category: {
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    fontSize: 10.5,
    fontWeight: "700",
    textAlign: "center",
  },
  categoryWide: { width: 130, fontSize: 11, paddingVertical: 5 },
  time: { color: "#75809a", fontSize: 10.5 },
  timeWide: { width: 120, color: "#2d3957", fontSize: 12, textAlign: "left" },
  statusWide: { width: 80 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  statusDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: "#a0a7b5" },
  unreadStatusDot: { backgroundColor: "#2675ff" },
  statusText: { color: "#2d3957", fontSize: 11 },
  chevron: { color: "#2d3957", fontSize: 26, lineHeight: 28 },

  emptyState: { paddingVertical: 32, color: "#75809a", fontSize: 13, textAlign: "center" },

  /* Banner (top) */
  banner: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#ece8ff",
  },
  bannerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  bannerIcon: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#4838e0",
  },
  bannerIconText: { color: "#fff", fontWeight: "800" },
  bannerText: { color: "#4838b2", fontSize: 13, fontWeight: "600" },
  bannerLink: { color: "#3326c4", fontSize: 13, fontWeight: "700" },

  /* Popup (drops from the top) */
  popRoot: { flex: 1, alignItems: "center" },
  popBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(8,16,40,0.55)",
  },
  popPanel: {
    width: "100%",
    maxWidth: 560,
    paddingHorizontal: 18,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: "#fff",
    shadowColor: "#0b1230",
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 16,
  },
  popAccent: { position: "absolute", top: 0, left: 0, right: 0, height: 4 },
  popHeader: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 14 },
  popIcon: { width: 46, height: 46, alignItems: "center", justifyContent: "center", borderRadius: 14 },
  popIconText: { fontSize: 23 },
  popTitleGroup: { flex: 1, gap: 6 },
  popTitle: { color: "#182440", fontSize: 17, fontWeight: "800", lineHeight: 22 },
  popMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  popClose: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#f1f2f7",
  },
  popCloseText: { color: "#2d3957", fontSize: 14, fontWeight: "700" },
  popBody: { color: "#3d4863", fontSize: 14, lineHeight: 22 },
  popFooter: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 16 },
  popReadDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: "#1f9a45" },
  popReadText: { color: "#1f7a3a", fontSize: 12, fontWeight: "600" },
});