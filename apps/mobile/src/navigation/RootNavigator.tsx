import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  BackHandler,
  Easing,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { StackActions } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import DashboardScreen from "../screens/student/DashboardScreen";
import ProfileScreen from "../screens/student/ProfileScreen";
import ExamSelectionScreen from "../screens/student/ExamSelectionScreen";
import ScheduleScreen from "../screens/student/ScheduleScreen";
import MyScheduleScreen from "../screens/student/MyScheduleScreen";
import ResultsScreen from "../screens/student/ResultsScreen";
import BookmarksScreen from "../screens/student/BookmarksScreen";
import NotificationsScreen from "../screens/student/NotificationsScreen";
import SubscriptionsScreen from "../screens/student/SubscriptionsScreen";
import OffersScreen from "../screens/student/OffersScreen";
import PaymentHistoryScreen from "../screens/student/PaymentHistoryScreen";
import SettingsScreen from "../screens/student/SettingsScreen";
import {
  JeeScreen,
  NeetScreen,
  CetScreen,
  FmgeScreen,
  SubjectTestsScreen,
  MockTestsScreen,
  PracticeScreen,
  OnlineExamScreen,
  HistoryScreen,
} from "../screens/student/ComingsoonScreen";

import { colors } from "../theme/colors";
import { radius, spacing } from "../theme/spacing";

export type RootStackParamList = {
  Dashboard: undefined;
  Profile: undefined;
  ExamSelection: undefined;
  Jee: undefined;
  Neet: undefined;
  Cet: undefined;
  Fmge: undefined;
  SubjectTests: undefined;
  MockTests: undefined;
  Practice: undefined;
  OnlineExam: undefined;
  Schedule: undefined;
  MySchedule: undefined;
  Results: undefined;
  History: undefined;
  Bookmarks: undefined;
  Notifications: undefined;
  Subscriptions: undefined;
  Offers: undefined;
  PaymentHistory: undefined;
  Settings: undefined;
};

type RouteName = keyof RootStackParamList;

type MenuItem = { name: RouteName; label: string; icon: string };

// TODO: replace with the signed-in user from your AuthContext / useAuth hook
const USER_NAME = "Vedika Sapkal";
const menuGroups: { title: string; items: MenuItem[] }[] = [
  {
    title: "",
    items: [
      { name: "Dashboard", label: "Dashboard", icon: "⌂" },
      { name: "Profile", label: "Profile", icon: "♙" },
      { name: "ExamSelection", label: "My Exams", icon: "▣" },
      { name: "SubjectTests", label: "Preparation", icon: "◫" },
      { name: "MockTests", label: "Mock Tests", icon: "▤" },
      { name: "Practice", label: "Practice Questions", icon: "?" },
      { name: "Results", label: "Results", icon: "▥" },
      { name: "History", label: "History", icon: "◷" },
      { name: "Bookmarks", label: "Bookmarks", icon: "◆" },
      { name: "Settings", label: "Settings", icon: "⚙" },
    ],
  },
];

const allItems = menuGroups.flatMap((group) => group.items);

const bottomItems: MenuItem[] = [
  { name: "Dashboard", label: "Home", icon: "⌂" },
  { name: "ExamSelection", label: "Exams", icon: "🎓" },
  { name: "MySchedule", label: "Schedule", icon: "🗓️" },
  { name: "Results", label: "Results", icon: "📊" },
];

type BottomTabItem = { name: string; label: string; icon: string };

const DRAWER_WIDTH = 290;
const SIDEBAR_WIDTH = 184;
const DESKTOP_BREAKPOINT = 1024;

const showLogoutNotice = () => {
  const unavailableMessage = "The authentication logout flow is not connected yet.";
  const confirmLogout = () => {
    if (Platform.OS === "web") {
      const webAlert = (globalThis as unknown as { alert?: (text: string) => void }).alert;
      webAlert?.(unavailableMessage);
    } else {
      Alert.alert("Logout unavailable", unavailableMessage);
    }
  };

  if (Platform.OS === "web") {
    const webConfirm = (globalThis as unknown as { confirm?: (text: string) => boolean }).confirm;
    if (webConfirm?.("Are you sure you want to log out?")) confirmLogout();
  } else {
    Alert.alert("Log out?", "Are you sure you want to log out of your student account?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: confirmLogout },
    ]);
  }
};

/* ---------- Avatar: profile photo with initial fallback ---------- */
function Avatar({ name, size = 42 }: { name: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {failed ? (
        <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
      ) : (
        <Image
          source={require("../../assets/vedika.jpg")}
          style={{ width: size, height: size }}
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}

function BellIcon() {
  return (
    <View style={styles.bellIcon}>
      <View style={styles.bellBody} />
      <View style={styles.bellBase} />
      <View style={styles.bellClapper} />
    </View>
  );
}

/* ---------- Menu row with staggered entrance + web hover ---------- */
function DrawerItem({
  item,
  index,
  active,
  progress,
  onPress,
}: {
  item: MenuItem;
  index: number;
  active: boolean;
  progress: Animated.Value;
  onPress: () => void;
}) {
  const start = Math.min(index * 0.03, 0.6);

  return (
    <Animated.View
      style={{
        opacity: progress.interpolate({
          inputRange: [start, 1],
          outputRange: [0, 1],
          extrapolate: "clamp",
        }),
        transform: [
          {
            translateX: progress.interpolate({
              inputRange: [start, 1],
              outputRange: [-24, 0],
              extrapolate: "clamp",
            }),
          },
        ],
      }}
    >
      <Pressable
        onPress={onPress}
        style={(state) => {
          const hovered = (state as unknown as { hovered?: boolean }).hovered;
          return [
            styles.drawerItem,
            active && styles.drawerItemActive,
            !active && (state.pressed || hovered) && styles.drawerItemPressed,
          ];
        }}
      >
        <Text style={styles.drawerIcon}>{item.icon}</Text>
        <Text style={[styles.drawerLabel, active && styles.drawerLabelActive]}>
          {item.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

/* ---------- Sidebar content (phone drawer AND web sidebar) ---------- */
function SidebarMenu({
  progress,
  routeName,
  onNavigate,
  onLogout,
  onClose,
  topInset = 0,
  bottomInset = 0,
}: {
  progress: Animated.Value;
  routeName: RouteName;
  onNavigate: (name: RouteName) => void;
  onLogout: () => void;
  onClose?: () => void;
  topInset?: number;
  bottomInset?: number;
}) {
  let index = 0;

  return (
    <View
      style={[
        styles.menuRoot,
        {
          paddingTop: topInset + spacing.lg,
          paddingBottom: Math.max(bottomInset, spacing.lg),
        },
      ]}
    >
      <View style={styles.drawerHeader}>
        <Image
          source={require("../../assets/exam-hub-logo.png")}
          style={styles.brandLogo}
          resizeMode="contain"
          accessibilityLabel="Exam Hub"
        />
        {onClose && (
          <Pressable style={styles.drawerClose} onPress={onClose}>
            <Text style={styles.iconButtonText}>✕</Text>
          </Pressable>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {menuGroups.map((group) => (
          <View key={group.title}>
            <Text style={styles.drawerGroup}>{group.title}</Text>
            {group.items.map((item) => (
              <DrawerItem
                key={item.name}
                item={item}
                index={index++}
                active={item.name === routeName}
                progress={progress}
                onPress={() => onNavigate(item.name)}
              />
            ))}
          </View>
        ))}
      </ScrollView>

      <Pressable
        onPress={onLogout}
        style={(state) => {
          const hovered = (state as unknown as { hovered?: boolean }).hovered;
          return [
            styles.logout,
            (state.pressed || hovered) && styles.logoutPressed,
          ];
        }}
      >
        <Text style={styles.drawerIcon}>⇥</Text>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );
}

/* ---------- Bottom tab with spring animation ---------- */
function BottomTab({
  item,
  active,
  onPress,
}: {
  item: BottomTabItem;
  active: boolean;
  onPress: () => void;
}) {
  const anim = useRef(new Animated.Value(active ? 1 : 0)).current;
  const plainIcon = item.name === "Dashboard";

  useEffect(() => {
    Animated.spring(anim, {
      toValue: active ? 1 : 0,
      friction: 6,
      tension: 140,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [active, anim]);

  return (
    <Pressable style={styles.tab} onPress={onPress}>
      <Animated.View
        style={[
          styles.tabIconWrap,
          active && styles.tabIconWrapActive,
          plainIcon && styles.tabIconWrapPlain,
          {
            transform: plainIcon
              ? undefined
              : [
                  {
                    translateY: anim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -4],
                    }),
                  },
                  {
                    scale: anim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.15],
                    }),
                  },
                ],
          },
        ]}
      >
        <Text style={[styles.tabIcon, plainIcon && styles.tabIconPlain]}>{item.icon}</Text>
      </Animated.View>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
        {item.label}
      </Text>
    </Pressable>
  );
}

/* ---------- The student layout (wraps every screen) ---------- */
function StudentShell({
  onReplace,
  routeName,
  children,
}: {
  onReplace: (name: RouteName) => void;
  routeName: RouteName;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // Sidebar layout only in a browser with a wide window. Phones keep the drawer.
  const isDesktop = Platform.OS === "web" && width >= DESKTOP_BREAKPOINT;

  const [open, setOpen] = useState(false);
  const progress = useRef(new Animated.Value(0)).current; // phone drawer 0..1
  const staticProgress = useRef(new Animated.Value(1)).current; // web sidebar: always open
  const page = useRef(new Animated.Value(0)).current; // page entrance 0..1

  const current = allItems.find((item) => item.name === routeName) ?? allItems[0];

  const toggleDrawer = useCallback(
    (next: boolean) => {
      setOpen(next);
      Animated.timing(progress, {
        toValue: next ? 1 : 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== "web",
      }).start();
    },
    [progress]
  );

  // Page entrance animation (runs each time a screen opens)
  useEffect(() => {
    Animated.timing(page, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [page]);

  // Android back button closes the drawer first
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (open) {
        toggleDrawer(false);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [open, toggleDrawer]);

  const go = (name: RouteName) => {
    if (name !== routeName) {
      onReplace(name);
    } else {
      toggleDrawer(false);
    }
  };

  const logout = () => {
    toggleDrawer(false);
    // Connect this to your real authentication logout logic.
    showLogoutNotice();
  };

  const pageStyle = {
    opacity: page,
    transform: [
      {
        translateY: page.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
    ],
  };

  /* ===== WEB / LAPTOP LAYOUT: permanent sidebar ===== */
  if (isDesktop) {
    return (
      <View style={styles.deskRoot}>
        <View style={styles.deskSidebar}>
          <SidebarMenu
            progress={staticProgress}
            routeName={routeName}
            onNavigate={go}
            onLogout={logout}
          />
        </View>

        <View style={styles.deskMain}>
          <View style={styles.deskTopbar}>
            <View style={styles.deskHeading}>
              <Text style={styles.deskTitle} numberOfLines={1}>
                {current.label}
              </Text>
              <Text style={styles.deskSub} numberOfLines={1}>
                Learn, practice, and prepare for your exams.
              </Text>
            </View>

            <View style={styles.deskSearchWrap}>
              <View style={styles.searchIcon3d}><Text style={styles.deskSearchIcon}>⌕</Text></View>
              <TextInput
                placeholder="Search exams, tests, topics..."
                placeholderTextColor="#58739B"
                style={styles.deskSearch}
              />
            </View>

            <Pressable
              style={styles.iconButton}
              onPress={() => go("Notifications")}
            >
              <BellIcon />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </Pressable>

            <Pressable style={styles.profileChip} onPress={() => go("Profile")}>
              <Avatar name={USER_NAME} size={38} />
              <Text style={styles.profileName} numberOfLines={1}>
                {USER_NAME}
              </Text>
              <Text style={styles.profileCaret}>⌄</Text>
            </Pressable>
          </View>

          <Animated.View style={[styles.deskContent, pageStyle]}>
            <View style={styles.deskInner}>{children}</View>
          </Animated.View>
        </View>
      </View>
    );
  }

  /* ===== PHONE / NARROW LAYOUT: top bar + drawer + bottom bar ===== */
  return (
    <View style={styles.root}>
      {/* Top bar */}
      <View style={[styles.topbar, { paddingTop: insets.top + spacing.md }]}>
        <Pressable style={styles.iconButton} onPress={() => toggleDrawer(true)}>
          <Text style={styles.iconButtonText}>☰</Text>
        </Pressable>

        <View style={styles.topbarTitleWrap}>
          <Text style={styles.topbarTitle} numberOfLines={1}>
            {current.label}
          </Text>
          <Text style={styles.topbarSub} numberOfLines={1}>
            Learn, practice, and prepare for your exams.
          </Text>
        </View>

        <Pressable style={styles.iconButton} onPress={() => go("Notifications")}>
          <BellIcon />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>3</Text>
          </View>
        </Pressable>

        <Pressable onPress={() => go("Profile")}>
          <Avatar name={USER_NAME} />
        </Pressable>
      </View>

      {/* Mobile search: icon is on the LEFT (same as the web version) */}
      <View style={styles.mobileSearchWrap}>
        <View style={styles.mobileSearchIcon3d}><Text style={styles.mobileSearchIcon}>⌕</Text></View>
        <TextInput
          placeholder="Search exams, tests, topics..."
          placeholderTextColor="#58739B"
          style={styles.mobileSearch}
        />
      </View>

      {/* Screen content with fade-up animation */}
      <Animated.View style={[styles.content, pageStyle]}>{children}</Animated.View>

      {/* Bottom navigation */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, spacing.sm) },
        ]}
      >
        {bottomItems.map((item) => (
          <BottomTab
            key={item.name}
            item={item}
            active={item.name === routeName}
            onPress={() => go(item.name)}
          />
        ))}
        <BottomTab
          item={{ name: "menu", label: "Menu", icon: "☰" }}
          active={false}
          onPress={() => toggleDrawer(true)}
        />
      </View>

      {/* Drawer overlay */}
      <Animated.View
        pointerEvents={open ? "auto" : "none"}
        style={[styles.overlay, { opacity: progress }]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => toggleDrawer(false)}
        />
      </Animated.View>

      {/* Drawer */}
      <Animated.View
        style={[
          styles.drawer,
          {
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-DRAWER_WIDTH - 20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <SidebarMenu
          progress={progress}
          routeName={routeName}
          topInset={insets.top}
          bottomInset={insets.bottom}
          onClose={() => toggleDrawer(false)}
          onLogout={logout}
          onNavigate={(name) => {
            toggleDrawer(false);
            go(name);
          }}
        />
      </Animated.View>
    </View>
  );
}

/* ---------- Navigator ---------- */
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{ headerShown: false, animation: "none" }}
      screenLayout={({ navigation, route, children }) => (
        <StudentShell
          routeName={route.name as RouteName}
          onReplace={(name) => navigation.dispatch(StackActions.replace(name))}
        >
          {children}
        </StudentShell>
      )}
    >
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="ExamSelection" component={ExamSelectionScreen} />
      <Stack.Screen name="Jee" component={JeeScreen} />
      <Stack.Screen name="Neet" component={NeetScreen} />
      <Stack.Screen name="Cet" component={CetScreen} />
      <Stack.Screen name="Fmge" component={FmgeScreen} />
      <Stack.Screen name="SubjectTests" component={SubjectTestsScreen} />
      <Stack.Screen name="MockTests" component={MockTestsScreen} />
      <Stack.Screen name="Practice" component={PracticeScreen} />
      <Stack.Screen name="OnlineExam" component={OnlineExamScreen} />
      <Stack.Screen name="Schedule" component={ScheduleScreen} />
      <Stack.Screen name="MySchedule" component={MyScheduleScreen} />
      <Stack.Screen name="Results" component={ResultsScreen} />
      <Stack.Screen name="History" component={HistoryScreen} />
      <Stack.Screen name="Bookmarks" component={BookmarksScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Subscriptions" component={SubscriptionsScreen} />
      <Stack.Screen name="Offers" component={OffersScreen} />
      <Stack.Screen name="PaymentHistory" component={PaymentHistoryScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: colors.background },

  /* ----- Web / laptop layout ----- */
  deskRoot: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F7F8FF",
  },
  deskSidebar: {
    width: SIDEBAR_WIDTH,
    backgroundColor: "#07152D",
    borderRadius: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
  deskMain: { flex: 1, minWidth: 0 },
  deskTopbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginHorizontal: 0,
    marginTop: 0,
    minHeight: 76,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: "#101D42",
    borderRadius: 0,
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.28,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  deskHeading: { width: 0, flexShrink: 0, overflow: "hidden" },
  deskTitle: { fontSize: 16, fontWeight: "800", color: colors.white },
  deskSub: { fontSize: 12, color: "rgba(255,255,255,0.85)" },
  deskSearchWrap: { flex: 1, alignItems: "flex-start", justifyContent: "center", position: "relative" },
  deskSearchIcon: { color: colors.primary, fontSize: 16, lineHeight: 18, textAlign: "center" },
  searchIcon3d: {
    position: "absolute",
    left: 9,
    top: 5,
    zIndex: 1,
    width: 28,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 9,
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  deskSearch: {
    width: "100%",
    maxWidth: 560,
    height: 44,
    paddingLeft: 48,
    paddingRight: 16,
    fontSize: 12,
    color: "#102344",
    backgroundColor: "#DCEBFF",
    borderWidth: 1,
    borderColor: "#B9D8FF",
    borderRadius: radius.pill,
  },
  deskContent: { flex: 1, padding: 0, backgroundColor: "#F7F8FF" },
  deskInner: {
    flex: 1,
    width: "100%",
    maxWidth: 1640,
    alignSelf: "center",
  },
  profileChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: spacing.md,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: radius.pill,
  },
  profileName: { maxWidth: 140, fontSize: 13, fontWeight: "700", color: colors.white },
  profileCaret: { marginLeft: 4, color: "rgba(255,255,255,.85)", fontSize: 16 },

  /* ----- Phone layout ----- */
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.primaryDeep,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  iconButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: radius.md,
  },
  bellIcon: { alignItems: "center", justifyContent: "center" },
  bellBody: {
    width: 14,
    height: 13,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  bellBase: { width: 18, height: 2, marginTop: -1, backgroundColor: "#FFFFFF", borderRadius: 2 },
  bellClapper: { width: 4, height: 4, marginTop: 1, backgroundColor: "#FFFFFF", borderRadius: 2 },
  iconButtonText: { fontSize: 18, color: colors.white },
  topbarTitleWrap: { flex: 1 },
  topbarTitle: { fontSize: 18, fontWeight: "800", color: colors.white },
  topbarSub: { fontSize: 11, color: "rgba(255,255,255,0.8)" },

  /* mobile search: icon on the LEFT, so the text gets paddingLeft (not paddingRight) */
  mobileSearchWrap: { position: "relative", marginHorizontal: spacing.md, marginTop: spacing.sm },
  mobileSearch: {
    height: 44,
    paddingLeft: 46,
    paddingRight: spacing.md,
    fontSize: 13,
    color: "#102344",
    backgroundColor: "#DCEBFF",
    borderWidth: 1,
    borderColor: "#B9D8FF",
    borderRadius: radius.pill,
  },
  mobileSearchIcon3d: {
    position: "absolute",
    left: 7,
    top: 8,
    zIndex: 1,
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 9,
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  mobileSearchIcon: { fontSize: 16, lineHeight: 18, color: colors.primary, textAlign: "center" },

  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    backgroundColor: "#E74C5A",
    borderRadius: 9,
  },
  badgeText: { fontSize: 10, fontWeight: "800", color: colors.white },
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: "rgba(155,123,255,0.8)",
  },
  avatarText: { fontSize: 17, fontWeight: "800", color: colors.primary },

  content: { flex: 1 },

  bottomBar: {
    flexDirection: "row",
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.15,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  tab: { flex: 1, alignItems: "center", gap: 2, paddingVertical: 4 },
  tabIconWrap: {
    width: 38,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#F4F2FF",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.12,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  tabIconWrapActive: { backgroundColor: "#E3F0FF", borderColor: "#B9D8FF", elevation: 5 },
  tabIconWrapPlain: { width: 30, height: 28, backgroundColor: "transparent", borderWidth: 0, shadowOpacity: 0, elevation: 0 },
  tabIcon: { fontSize: 19, textShadowColor: "rgba(16,29,66,.16)", textShadowRadius: 3, textShadowOffset: { width: 0, height: 2 } },
  tabIconPlain: { fontSize: 24, textShadowColor: "transparent", textShadowRadius: 0, textShadowOffset: { width: 0, height: 0 } },
  tabLabel: { fontSize: 11, fontWeight: "600", color: colors.muted },
  tabLabelActive: { color: "#1685FF" },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(26,14,40,0.55)",
  },
  drawer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: DRAWER_WIDTH,
    backgroundColor: "#07152D",
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },

  /* ----- Shared sidebar content ----- */
  menuRoot: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.lg,
  },
  brandLogo: { width: 160, height: 70, marginRight: "auto" },
  drawerClose: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: radius.sm,
  },
  drawerGroup: {
    display: "none",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.55)",
  },
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: spacing.sm,
    marginBottom: 3,
    borderRadius: radius.md,
  },
  drawerItemActive: { backgroundColor: "#1685FF", shadowColor: "#1685FF", shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  drawerItemPressed: { backgroundColor: "rgba(255,255,255,0.14)" },
  drawerIcon: { width: 22, color: "#fff", fontSize: 19, textAlign: "center" },
  drawerLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255,255,255,0.9)",
  },
  drawerLabelActive: { fontWeight: "800", color: colors.white },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  logoutPressed: { backgroundColor: "rgba(231,76,90,0.85)" },
  logoutText: { fontSize: 15, fontWeight: "600", color: "#FFD9D9" },
});