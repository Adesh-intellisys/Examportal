import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AdminSettingsScreen from './AdminSettingsScreen';

type IconName = keyof typeof Ionicons.glyphMap;
type Gradient = readonly [string, string];
type ReportCard = { title: string; value: string; hint: string; icon: IconName; tone: keyof typeof TONES };
type ReportGroup = {
  id: string;
  title: string;
  icon: IconName;
  subtitle: string;
  tone: keyof typeof TONES;
  cards: ReportCard[];
};

export const reportColors = {
  purple: '#6C4CF1', purpleDark: '#14123A', ink: '#171A3D', muted: '#6A7195',
  canvas: '#F4F5FE', border: '#E7E8F6', white: '#FFFFFF', green: '#0E9F6E',
};

const TONES = {
  violet: { gradient: ['#7C5CFF', '#5B3FE0'] as Gradient, tint: '#EFEBFF', accent: '#6C4CF1' },
  blue: { gradient: ['#4F9CFF', '#2563EB'] as Gradient, tint: '#E6F0FF', accent: '#2563EB' },
  green: { gradient: ['#2DD4A7', '#0E9F6E'] as Gradient, tint: '#E0F8EF', accent: '#0E9F6E' },
  orange: { gradient: ['#FFB44A', '#F97316'] as Gradient, tint: '#FFF0E0', accent: '#E8650C' },
  pink: { gradient: ['#FF7AB0', '#DB2777'] as Gradient, tint: '#FFE9F2', accent: '#DB2777' },
  cyan: { gradient: ['#38D5E8', '#0891B2'] as Gradient, tint: '#E0F7FA', accent: '#0891B2' },
};

const groups: ReportGroup[] = [
  {
    id: 'users', title: 'User Reports', icon: 'people', tone: 'blue', subtitle: 'Understand your growing learner community',
    cards: [
      { title: 'Total Users', value: '2,540', hint: 'All registered users', icon: 'people', tone: 'blue' },
      { title: 'New Users', value: '500+', hint: 'Registered in last 30 days', icon: 'person-add', tone: 'green' },
      { title: 'Active Users', value: '1,259', hint: 'Logged in last 30 days', icon: 'pulse', tone: 'violet' },
      { title: 'Exam Wise Users', value: '1,359', hint: 'Users who took an exam', icon: 'school', tone: 'orange' },
    ],
  },
  {
    id: 'subscriptions', title: 'Subscription Reports', icon: 'card', tone: 'violet', subtitle: 'Monitor plans, renewals and active members',
    cards: [
      { title: 'Total Subscriptions', value: '3,560', hint: 'All subscriptions', icon: 'layers', tone: 'violet' },
      { title: 'JEE Subscription', value: '1,280', hint: 'JEE plan users', icon: 'rocket', tone: 'green' },
      { title: 'NEET Subscription', value: '980', hint: 'NEET plan users', icon: 'medkit', tone: 'blue' },
      { title: 'CET Subscription', value: '620', hint: 'CET plan users', icon: 'flask', tone: 'cyan' },
      { title: 'Active Subscription', value: '2,980', hint: 'Currently active', icon: 'checkmark-circle', tone: 'pink' },
      { title: 'Expired Subscription', value: '580', hint: 'Expired plans', icon: 'close-circle', tone: 'orange' },
    ],
  },
  {
    id: 'revenue', title: 'Revenue Reports', icon: 'wallet', tone: 'green', subtitle: 'Keep track of your platform performance',
    cards: [
      { title: 'Total Revenue', value: 'INR 4,85,000', hint: 'All time revenue', icon: 'wallet', tone: 'blue' },
      { title: 'JEE Revenue', value: 'INR 1,92,000', hint: 'JEE plan revenue', icon: 'rocket', tone: 'green' },
      { title: 'NEET Revenue', value: 'INR 1,46,000', hint: 'NEET plan revenue', icon: 'medkit', tone: 'violet' },
      { title: 'CET Revenue', value: 'INR 98,000', hint: 'CET plan revenue', icon: 'flask', tone: 'orange' },
      { title: 'Daily Revenue', value: 'INR 28,500', hint: "Today's revenue", icon: 'today', tone: 'pink' },
      { title: 'Monthly Revenue', value: 'INR 3,12,000', hint: "This month's revenue", icon: 'calendar', tone: 'cyan' },
      { title: 'Yearly Revenue', value: 'INR 28,76,000', hint: "This year's revenue", icon: 'trophy', tone: 'green' },
    ],
  },
];

const overviewStats: { value: string; label: string; growth: string; icon: IconName; tone: keyof typeof TONES; id: string }[] = [
  { value: '12,850', label: 'Total Users', growth: '+12%', icon: 'people', tone: 'violet', id: 'users' },
  { value: '8,240', label: 'Exam Attempts', growth: '+18%', icon: 'document-text', tone: 'blue', id: 'subscriptions' },
  { value: '6,730', label: 'Successful Attempts', growth: '+15%', icon: 'checkmark-done', tone: 'green', id: 'subscriptions' },
  { value: 'INR 4,85,000', label: 'Total Revenue', growth: '+20%', icon: 'cash', tone: 'orange', id: 'revenue' },
];

const sampleRows: Record<string, string[][]> = {
  users: [
    ['Aarav Sharma', 'aarav.sharma@email.com | JEE Main', 'Active'],
    ['Ananya Patel', 'ananya.patel@email.com | NEET UG', 'Active'],
    ['Vihaan Kumar', 'vihaan.k@email.com | CET', 'New'],
    ['Diya Shah', 'diya.shah@email.com | JEE Advanced', 'Active'],
  ],
  subscriptions: [
    ['JEE Pro | 12 months', 'Aarav Sharma | Started 12 Jan 2026', 'Active'],
    ['NEET Plus | 6 months', 'Ananya Patel | Started 04 Feb 2026', 'Active'],
    ['CET Starter | 3 months', 'Vihaan Kumar | Started 19 Feb 2026', 'Expiring soon'],
    ['JEE Pro | 12 months', 'Diya Shah | Started 28 Jan 2026', 'Active'],
  ],
  revenue: [
    ['JEE Pro subscription | INR 4,999', 'Aarav Sharma | 04 Nov 2026', 'Paid'],
    ['NEET Plus subscription | INR 3,499', 'Ananya Patel | 03 Nov 2026', 'Paid'],
    ['CET Starter subscription | INR 1,999', 'Vihaan Kumar | 02 Nov 2026', 'Paid'],
    ['JEE Pro subscription | INR 4,999', 'Diya Shah | 01 Nov 2026', 'Paid'],
  ],
};

const statusStyles: Record<string, { color: string; background: string }> = {
  Active: { color: '#0E9F6E', background: '#E0F8EF' },
  Paid: { color: '#0E9F6E', background: '#E0F8EF' },
  New: { color: '#2563EB', background: '#E6F0FF' },
  'Expiring soon': { color: '#C2570A', background: '#FFF0E0' },
};

const sidebarItems: { label: string; section: string | null; icon: IconName }[] = [
  { label: 'Dashboard', section: null, icon: 'grid' },
  { label: 'Users', section: 'users', icon: 'people' },
  { label: 'Exams', section: null, icon: 'school' },
  { label: 'Questions', section: null, icon: 'help-circle' },
  { label: 'Subscriptions', section: 'subscriptions', icon: 'card' },
  { label: 'Offers', section: null, icon: 'pricetag' },
  { label: 'Free Exam Policy', section: null, icon: 'gift' },
  { label: 'Orders & Payments', section: 'revenue', icon: 'cart' },
  { label: 'Coupons', section: null, icon: 'ticket' },
  { label: 'Reports', section: null, icon: 'bar-chart' },
  { label: 'Notifications', section: null, icon: 'notifications' },
  { label: 'Settings', section: null, icon: 'settings' },
  { label: 'Support', section: null, icon: 'headset' },
  { label: 'Logout', section: null, icon: 'log-out' },
];

const dateRanges = ['Last 1 day', 'Last 1 week', 'Last 1 month', 'Last 30 days', 'Last 3 months', 'Last 6 months', 'Last 1 year'];
const chartDataByRange: Record<string, { labels: string[]; users: number[]; attempts: number[] }> = {
  'Last 1 day': { labels: ['6a', '9a', '12p', '3p', '6p', '9p'], users: [34, 49, 69, 84, 102, 61], attempts: [27, 40, 56, 72, 84, 49] },
  'Last 1 week': { labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], users: [52, 65, 73, 79, 92, 104, 112], attempts: [43, 53, 60, 65, 76, 85, 92] },
  'Last 1 month': { labels: ['W1', 'W2', 'W3', 'W4'], users: [58, 77, 91, 112], attempts: [47, 63, 76, 94] },
  'Last 30 days': { labels: ['1-6', '7-12', '13-18', '19-24', '25-30'], users: [48, 68, 84, 101, 112], attempts: [39, 56, 70, 84, 94] },
  'Last 3 months': { labels: ['Sep', 'Oct', 'Nov'], users: [71, 93, 112], attempts: [58, 77, 94] },
  'Last 6 months': { labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], users: [54, 66, 77, 89, 102, 112], attempts: [45, 54, 64, 74, 85, 94] },
  'Last 1 year': { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], users: [42, 48, 55, 62, 69, 75, 82, 89, 96, 103, 108, 112], attempts: [34, 39, 45, 51, 57, 62, 68, 74, 80, 86, 90, 94] },
};

const NATIVE = Platform.OS !== 'web';

/* ───────────── ANIMATED COMPONENTS ───────────── */

// Fades and slides content in when it appears
function FadeIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.spring(anim, { toValue: 1, delay, friction: 8, tension: 50, useNativeDriver: NATIVE });
    animation.start();
    return () => animation.stop();
  }, [anim, delay]);

  return (
    <Animated.View
      style={[style, { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }] }]}
    >
      {children}
    </Animated.View>
  );
}

// Card that lifts on mouse hover (web) and presses in on touch
function HoverCard({
  children, onPress, label, wrapperStyle, style, hoverStyle,
}: {
  children: React.ReactNode | ((hovered: boolean) => React.ReactNode);
  onPress?: () => void;
  label?: string;
  wrapperStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
}) {
  const [hovered, setHovered] = useState(false);
  const lift = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;

  const spring = (value: Animated.Value, toValue: number) =>
    Animated.spring(value, { toValue, friction: 6, tension: 110, useNativeDriver: NATIVE }).start();

  return (
    <Animated.View
      style={[wrapperStyle, { transform: [{ translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }, { scale: press }] }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        onHoverIn={() => { setHovered(true); spring(lift, 1); }}
        onHoverOut={() => { setHovered(false); spring(lift, 0); }}
        onPressIn={() => spring(press, 0.96)}
        onPressOut={() => spring(press, 1)}
        style={[style, hovered && hoverStyle]}
      >
        {typeof children === 'function' ? children(hovered) : children}
      </Pressable>
    </Animated.View>
  );
}

// Indian digit grouping, e.g. 485000 -> 4,85,000
const formatIndian = (n: number) => {
  const text = String(n);
  if (text.length <= 3) return text;
  return `${text.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${text.slice(-3)}`;
};

// Number that counts up from zero
function CountUp({ value, style }: { value: string; style?: any }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const match = value.match(/^(\D*)([\d,]+)(.*)$/);
    if (!match) { setDisplay(value); return; }
    const [, prefix, digits, suffix] = match;
    const target = Number(digits.replace(/,/g, ''));
    const anim = new Animated.Value(0);
    const id = anim.addListener(({ value: p }) => setDisplay(`${prefix}${formatIndian(Math.round(target * p))}${suffix}`));
    Animated.timing(anim, { toValue: 1, duration: 1100, useNativeDriver: false }).start(({ finished }) => {
      if (finished) setDisplay(value);
    });
    return () => { anim.removeListener(id); anim.stopAnimation(); };
  }, [value]);

  return <Text numberOfLines={1} adjustsFontSizeToFit style={style}>{display}</Text>;
}

function Bar({ value, colors, width }: { value: number; colors: Gradient; width: number }) {
  const height = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(height, { toValue: value, friction: 7, tension: 40, useNativeDriver: false }).start();
  }, [height, value]);

  return (
    <Animated.View style={[s.bar, { height, width }]}>
      <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

function PerformanceChart({ range }: { range: string }) {
  const data = chartDataByRange[range] ?? chartDataByRange['Last 30 days'];
  const [active, setActive] = useState<number | null>(null);
  const barWidth = data.labels.length > 8 ? 6 : 11;
  const index = active !== null && active < data.labels.length ? active : null;

  return (
    <View style={s.chartPanel}>
      <View style={s.chartHeader}>
        <View>
          <Text style={s.panelHeading}>Performance Overview</Text>
          <Text style={s.chartHint}>
            {index === null ? 'Tap or hover a bar to see values' : `${data.labels[index]}: ${data.users[index]} users, ${data.attempts[index]} attempts`}
          </Text>
        </View>
        <View style={s.legend}>
          {[['Users', TONES.violet.accent], ['Attempts', TONES.cyan.accent]].map(([label, color]) => (
            <View key={label} style={s.legendItem}>
              <View style={[s.legendDot, { backgroundColor: color }]} />
              <Text style={s.legendText}>{label}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={s.chart}>
        {data.labels.map((label, i) => (
          <Pressable
            key={`${range}-${i}`}
            accessibilityLabel={`${label}: ${data.users[i]} users, ${data.attempts[i]} attempts`}
            onPress={() => setActive(i)}
            onHoverIn={() => setActive(i)}
            onHoverOut={() => setActive(null)}
            style={[s.chartColumn, index === i && s.chartColumnActive]}
          >
            <View style={s.bars}>
              <Bar value={data.users[i]} colors={TONES.violet.gradient} width={barWidth} />
              <Bar value={data.attempts[i]} colors={TONES.cyan.gradient} width={barWidth} />
            </View>
            <Text numberOfLines={1} style={s.chartLabel}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function RecordsPanel({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <View style={s.panel}>
      <Text style={[s.panelHeading, s.panelPadding]}>{title}</Text>
      {rows.map((row, index) => {
        const status = statusStyles[row[2]] ?? statusStyles.Active;
        const person = row[1].includes('@') ? row[0] : row[1].split(' | ')[0];
        const initials = person.split(' ').map((word) => word[0]).join('').slice(0, 2);
        const tone = Object.values(TONES)[index % 4];
        return (
          <FadeIn key={`${row[0]}-${index}`} delay={index * 90}>
            <HoverCard style={s.record} hoverStyle={s.recordHover} label={row[0]}>
              <LinearGradient colors={tone.gradient} style={s.recordAvatar}>
                <Text style={s.recordAvatarText}>{initials}</Text>
              </LinearGradient>
              <View style={s.flex}>
                <Text numberOfLines={1} style={s.recordName}>{row[0]}</Text>
                <Text numberOfLines={1} style={s.recordMeta}>{row[1]}</Text>
              </View>
              <Text style={[s.recordStatus, { color: status.color, backgroundColor: status.background }]}>{row[2]}</Text>
            </HoverCard>
          </FadeIn>
        );
      })}
    </View>
  );
}

/* ───────────── SCREEN ───────────── */

export default function ReportsScreen({ onLogout }: { onLogout?: () => void }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const contentWidth = Math.min(width - (isWide ? 240 : 0), 1280);
  const padding = contentWidth < 380 ? 12 : 18;
  const gap = contentWidth < 380 ? 8 : 12;
  const innerWidth = contentWidth - padding * 2;

  const [gridWidth, setGridWidth] = useState(0);
  const [sectionId, setSectionId] = useState<string | null>(null);
  const [reportTitle, setReportTitle] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'settings' | 'support'>('settings');
  const [dateRange, setDateRange] = useState('Last 30 days');
  const [dateMenuOpen, setDateMenuOpen] = useState(false);

  const section = groups.find((item) => item.id === sectionId);
  const selectedReport = section?.cards.find((item) => item.title === reportTitle);

  const cardsWidth = gridWidth || innerWidth - 30;
  const columns = cardsWidth > 880 ? 4 : cardsWidth > 560 ? 3 : 2;
  const cardWidth = Math.floor((cardsWidth - gap * (columns - 1)) / columns);
  const statColumns = innerWidth > 800 ? 4 : 2;
  const statWidth = Math.floor((innerWidth - gap * (statColumns - 1)) / statColumns);

  const drawer = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (menuOpen) {
      drawer.setValue(0);
      Animated.spring(drawer, { toValue: 1, friction: 9, tension: 60, useNativeDriver: NATIVE }).start();
    }
  }, [drawer, menuOpen]);

  const openGroup = (id: string) => {
    setSettingsOpen(false);
    setSectionId(id);
    setReportTitle(null);
    setActiveMenu(sidebarItems.find((item) => item.section === id)?.label ?? 'Reports');
  };
  const goHome = (menu = 'Dashboard') => {
    setSettingsOpen(false);
    setSectionId(null);
    setReportTitle(null);
    setActiveMenu(menu);
  };
  const openCard = (group: ReportGroup, card: ReportCard) => {
    openGroup(group.id);
    setReportTitle(card.title);
  };

  const onSidebarPress = (item: (typeof sidebarItems)[number]) => {
    setMenuOpen(false);
    if (item.label === 'Logout') {
      goHome();
      onLogout?.();
    } else if (item.label === 'Settings' || item.label === 'Support') {
      setSettingsTab(item.label.toLowerCase() as 'settings' | 'support');
      setSettingsOpen(true);
      setActiveMenu(item.label);
    } else if (item.section) {
      openGroup(item.section);
    } else {
      goHome(item.label);
    }
  };

  const renderDateButton = () => (
    <HoverCard
      label={`Reporting period: ${dateRange}`}
      onPress={() => setDateMenuOpen(true)}
      style={s.dateButton}
      hoverStyle={s.dateButtonHover}
    >
      <Ionicons name="calendar-outline" size={15} color={reportColors.purple} />
      <Text style={s.dateText}>{dateRange}</Text>
      <Ionicons name="chevron-down" size={14} color={reportColors.muted} />
    </HoverCard>
  );

  const renderBack = (label: string, onPress: () => void) => (
    <HoverCard label={label} onPress={onPress} wrapperStyle={s.backWrapper} style={s.backButton} hoverStyle={s.dateButtonHover}>
      <Ionicons name="chevron-back" size={16} color={reportColors.purple} />
      <Text style={s.backText}>{label}</Text>
    </HoverCard>
  );

  const renderHero = (eyebrow: string, title: string, subtitle: string, icon: IconName) => (
    <FadeIn>
      <LinearGradient colors={['#14123A', '#3B2A8C', '#6C4CF1']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
        <View style={s.heroBubbleLarge} />
        <View style={s.heroBubbleSmall} />
        <View style={s.heroTop}>
          <View style={s.flex}>
            <Text style={s.heroEyebrow}>{eyebrow}</Text>
            <Text style={s.heroTitle}>{title}</Text>
            <Text style={s.heroSubtitle}>{subtitle}</Text>
          </View>
          <View style={s.heroIcon}><Ionicons name={icon} size={28} color="#FFFFFF" /></View>
        </View>
        {renderDateButton()}
      </LinearGradient>
    </FadeIn>
  );

  const renderMetric = (group: ReportGroup, card: ReportCard, index: number) => {
    const tone = TONES[card.tone];
    return (
      <FadeIn key={card.title} delay={index * 70} style={{ width: cardWidth }}>
        <HoverCard
          label={`${card.title}, ${card.value}. Open report`}
          onPress={() => openCard(group, card)}
          style={[s.metricCard, { backgroundColor: tone.tint, borderColor: tone.tint }]}
          hoverStyle={[s.cardHover, { borderColor: tone.accent, shadowColor: tone.accent }]}
        >
          {(hovered) => (
            <>
              <View style={[s.metricBubble, { backgroundColor: tone.accent }]} />
              <View style={s.metricTop}>
                <LinearGradient colors={tone.gradient} style={s.metricIcon}>
                  <Ionicons name={card.icon} size={19} color="#FFFFFF" />
                </LinearGradient>
                <Ionicons name={hovered ? 'arrow-forward-circle' : 'arrow-forward-circle-outline'} size={22} color={tone.accent} />
              </View>
              <Text numberOfLines={1} style={s.metricLabel}>{card.title}</Text>
              <CountUp value={card.value} style={s.metricValue} />
              <Text numberOfLines={1} style={s.metricHint}>{card.hint}</Text>
            </>
          )}
        </HoverCard>
      </FadeIn>
    );
  };

  const renderGroup = (group: ReportGroup, compact = false) => (
    <View key={group.id} style={s.section}>
      <View style={s.sectionHeading}>
        <LinearGradient colors={TONES[group.tone].gradient} style={s.sectionIcon}>
          <Ionicons name={group.icon} size={20} color="#FFFFFF" />
        </LinearGradient>
        <View style={s.flex}>
          <Text style={s.sectionTitle}>{group.title}</Text>
          <Text numberOfLines={1} style={s.sectionSubtitle}>{group.subtitle}</Text>
        </View>
        {!compact && (
          <HoverCard label={`View all ${group.title}`} onPress={() => openGroup(group.id)} style={s.link} hoverStyle={s.linkHover}>
            <Text style={s.linkText}>View all</Text>
            <Ionicons name="arrow-forward" size={13} color={reportColors.purple} />
          </HoverCard>
        )}
      </View>
      <View onLayout={({ nativeEvent }) => setGridWidth(nativeEvent.layout.width)} style={[s.cardGrid, { gap }]}>
        {group.cards.map((card, index) => renderMetric(group, card, index))}
      </View>
    </View>
  );

  const renderBrand = () => (
    <View style={s.brand}>
      <LinearGradient colors={['#7C5CFF', '#FF7AB0']} style={s.brandLogo}>
        <Ionicons name="school" size={20} color="#FFFFFF" />
      </LinearGradient>
      <View>
        <Text style={s.brandName}>EXAM PORTAL</Text>
        <Text style={s.brandCaption}>ADMIN PORTAL</Text>
      </View>
    </View>
  );

  return (
    <View style={s.page}>
      <StatusBar barStyle="light-content" />
      <View style={[s.layout, isWide && s.layoutWide]}>
        {!isWide && menuOpen && (
          <Pressable accessibilityLabel="Close navigation" onPress={() => setMenuOpen(false)} style={s.drawerBackdrop} />
        )}
        {(isWide || menuOpen) && (
          <Animated.View
            style={[
              s.sidebar,
              isWide ? s.sidebarWide : s.sidebarDrawer,
              !isWide && { transform: [{ translateX: drawer.interpolate({ inputRange: [0, 1], outputRange: [-280, 0] }) }] },
            ]}
          >
            <View style={s.sidebarBrand}>
              {renderBrand()}
              {!isWide && (
                <Pressable accessibilityLabel="Close menu" onPress={() => setMenuOpen(false)}>
                  <Ionicons name="close" size={24} color="#FFFFFF" />
                </Pressable>
              )}
            </View>
            <ScrollView style={s.flex} showsVerticalScrollIndicator={false}>
              {sidebarItems.map((item) => {
                const active = activeMenu === item.label;
                const logout = item.label === 'Logout';
                return (
                  <Pressable
                    key={item.label}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => onSidebarPress(item)}
                    style={(state) => [
                      s.sidebarItem,
                      (state as { hovered?: boolean }).hovered && s.sidebarItemHover,
                      active && s.sidebarItemActive,
                      state.pressed && s.pressed,
                    ]}
                  >
                    <Ionicons
                      name={active ? item.icon : (`${String(item.icon)}-outline` as IconName)}
                      size={19}
                      color={logout ? '#FF8FA3' : active ? '#FFFFFF' : '#B9B6E3'}
                    />
                    <Text style={[s.sidebarLabel, active && s.sidebarLabelActive, logout && s.logoutLabel]}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Animated.View>
        )}

        <View style={s.main}>
          <View style={[s.topbar, !isWide && s.topbarMobile]}>
            <View style={s.topLeft}>
              {!isWide && (
                <Pressable accessibilityRole="button" accessibilityLabel="Open navigation" onPress={() => setMenuOpen(true)} style={s.iconButton}>
                  <Ionicons name="menu" size={24} color="#FFFFFF" />
                </Pressable>
              )}
              {renderBrand()}
            </View>
            <View style={s.topLeft}>
              <Pressable accessibilityLabel="Notifications" onPress={() => goHome('Notifications')} style={s.iconButton}>
                <Ionicons name="notifications-outline" size={21} color="#FFFFFF" />
              </Pressable>
              <View style={s.adminPill}>
                <View style={s.adminAvatar}><Ionicons name="person" size={15} color={reportColors.purple} /></View>
                {width > 420 && <Text style={s.adminName}>Admin</Text>}
              </View>
            </View>
          </View>

          {settingsOpen ? (
            <AdminSettingsScreen initialTab={settingsTab} onBack={() => goHome()} />
          ) : (
            <ScrollView
              key={`${sectionId}-${reportTitle}`}
              style={s.flex}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[s.content, { paddingHorizontal: padding }]}
            >
              {selectedReport && section ? (
                <>
                  {renderBack(section.title, () => setReportTitle(null))}
                  {renderHero('REPORT DETAILS', selectedReport.title, selectedReport.hint, selectedReport.icon)}
                  <FadeIn delay={100}>
                    <View style={[s.detailStat, { backgroundColor: TONES[selectedReport.tone].tint }]}>
                      <LinearGradient colors={TONES[selectedReport.tone].gradient} style={s.detailIcon}>
                        <Ionicons name={selectedReport.icon} size={28} color="#FFFFFF" />
                      </LinearGradient>
                      <View style={s.flex}>
                        <Text style={s.metricLabel}>{selectedReport.title}</Text>
                        <CountUp value={selectedReport.value} style={s.detailValue} />
                      </View>
                    </View>
                  </FadeIn>
                  <RecordsPanel
                    title={section.id === 'users' ? 'Recent users' : section.id === 'subscriptions' ? 'Subscription records' : 'Recent transactions'}
                    rows={sampleRows[section.id]}
                  />
                </>
              ) : section ? (
                <>
                  {renderBack('All reports', () => goHome())}
                  {renderHero('REPORT COLLECTION', section.title, section.subtitle, section.icon)}
                  {renderGroup(section, true)}
                  <RecordsPanel
                    title={section.id === 'users' ? 'Recent users' : section.id === 'subscriptions' ? 'Recent subscriptions' : 'Recent transactions'}
                    rows={sampleRows[section.id]}
                  />
                </>
              ) : (
                <>
                  {renderHero('OVERVIEW', 'Admin Reports', 'Track users, subscriptions and revenue across Examportal.', 'stats-chart')}
                  <View style={[s.overviewGrid, { gap }]}>
                    {overviewStats.map((stat, index) => {
                      const tone = TONES[stat.tone];
                      return (
                        <FadeIn key={stat.label} delay={index * 90} style={{ width: statWidth }}>
                          <HoverCard label={`${stat.label}, ${stat.value}`} onPress={() => openGroup(stat.id)} hoverStyle={s.statHover} style={s.statPressable}>
                            <LinearGradient colors={tone.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.statCard}>
                              <View style={s.statBubble} />
                              <View style={s.statTop}>
                                <View style={s.statIcon}><Ionicons name={stat.icon} size={20} color="#FFFFFF" /></View>
                                <View style={s.growth}>
                                  <Ionicons name="trending-up" size={12} color={tone.accent} />
                                  <Text style={[s.growthText, { color: tone.accent }]}>{stat.growth}</Text>
                                </View>
                              </View>
                              <CountUp value={stat.value} style={s.statValue} />
                              <Text numberOfLines={1} style={s.statLabel}>{stat.label}</Text>
                            </LinearGradient>
                          </HoverCard>
                        </FadeIn>
                      );
                    })}
                  </View>

                  <FadeIn delay={200}>
                    <PerformanceChart range={dateRange} />
                  </FadeIn>

                  <View style={s.tabs}>
                    {groups.map((group) => (
                      <HoverCard key={group.id} label={group.title} onPress={() => openGroup(group.id)} wrapperStyle={s.flex} style={s.tab} hoverStyle={s.dateButtonHover}>
                        <Ionicons name={group.icon} size={18} color={TONES[group.tone].accent} />
                        <Text numberOfLines={1} style={s.tabText}>{group.title.replace(' Reports', '')}</Text>
                      </HoverCard>
                    ))}
                  </View>

                  {groups.map((group) => renderGroup(group))}
                  <Text style={s.footer}>© 2026 Examportal. All rights reserved.</Text>
                </>
              )}
            </ScrollView>
          )}
        </View>
      </View>

      <Modal visible={dateMenuOpen} transparent animationType="fade" onRequestClose={() => setDateMenuOpen(false)}>
        <Pressable style={s.modalBackdrop} onPress={() => setDateMenuOpen(false)}>
          <Pressable style={s.modalCard}>
            <Text style={s.modalTitle}>Select reporting period</Text>
            {dateRanges.map((range) => {
              const selected = dateRange === range;
              return (
                <Pressable
                  key={range}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => { setDateRange(range); setDateMenuOpen(false); }}
                  style={(state) => [s.option, (state as { hovered?: boolean }).hovered && s.optionHover, selected && s.optionSelected]}
                >
                  <Text style={[s.optionText, selected && s.optionTextSelected]}>{range}</Text>
                  {selected && <Ionicons name="checkmark-circle" size={19} color={reportColors.purple} />}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const shadow = {
  shadowColor: '#2B2672',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.08,
  shadowRadius: 14,
  elevation: 3,
};

const s = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  page: { flex: 1, backgroundColor: reportColors.canvas },
  layout: { flex: 1 },
  layoutWide: { flexDirection: 'row' },
  main: { flex: 1, minWidth: 0 },
  content: { width: '100%', maxWidth: 1280, alignSelf: 'center', paddingTop: 16, paddingBottom: 24 },

  sidebar: { backgroundColor: reportColors.purpleDark, paddingTop: Platform.OS === 'ios' ? 54 : 22 },
  sidebarWide: { width: 240, paddingHorizontal: 14 },
  sidebarDrawer: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 276, paddingHorizontal: 16, zIndex: 10, elevation: 20 },
  drawerBackdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 9, elevation: 9, backgroundColor: 'rgba(10,8,35,0.6)' },
  sidebarBrand: { minHeight: 52, marginBottom: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sidebarItem: { minHeight: 45, marginBottom: 3, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12 },
  sidebarItemHover: { backgroundColor: 'rgba(255,255,255,0.09)' },
  sidebarItemActive: { backgroundColor: reportColors.purple },
  sidebarLabel: { color: '#D3D1F0', fontSize: 14, fontWeight: '600' },
  sidebarLabelActive: { color: '#FFFFFF', fontWeight: '800' },
  logoutLabel: { color: '#FF8FA3' },

  topbar: { minHeight: 64, paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: reportColors.purpleDark },
  topbarMobile: { paddingTop: Platform.select({ ios: 52, android: (StatusBar.currentHeight ?? 24) + 8, default: 10 }) },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconButton: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandLogo: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  brandName: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  brandCaption: { marginTop: 1, color: '#B9B6E3', fontSize: 8, letterSpacing: 1 },
  adminPill: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 4, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)' },
  adminAvatar: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  adminName: { color: '#FFFFFF', fontSize: 12, fontWeight: '700', marginRight: 7 },

  hero: { marginBottom: 14, padding: 18, borderRadius: 22, overflow: 'hidden' },
  heroBubbleLarge: { position: 'absolute', width: 170, height: 170, borderRadius: 85, top: -70, right: -40, backgroundColor: 'rgba(255,255,255,0.1)' },
  heroBubbleSmall: { position: 'absolute', width: 90, height: 90, borderRadius: 45, bottom: -45, right: 90, backgroundColor: 'rgba(56,213,232,0.25)' },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  heroEyebrow: { color: '#C9BCFF', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 5 },
  heroTitle: { color: '#FFFFFF', fontSize: 25, fontWeight: '900' },
  heroSubtitle: { color: '#DEDBFA', fontSize: 13, lineHeight: 19, marginTop: 5 },
  heroIcon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.18)' },

  dateButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: reportColors.border, backgroundColor: '#FFFFFF' },
  dateButtonHover: { borderColor: reportColors.purple, backgroundColor: '#F1EEFF' },
  dateText: { color: reportColors.ink, fontSize: 12, fontWeight: '700' },
  backWrapper: { alignSelf: 'flex-start', marginBottom: 10 },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 8, paddingLeft: 8, paddingRight: 13, borderRadius: 12, borderWidth: 1, borderColor: reportColors.border, backgroundColor: '#FFFFFF' },
  backText: { color: reportColors.ink, fontSize: 12, fontWeight: '800' },

  overviewGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  statPressable: { borderRadius: 20, ...shadow },
  statHover: { shadowOpacity: 0.3, shadowRadius: 20, elevation: 9 },
  statCard: { minHeight: 132, padding: 14, borderRadius: 20, overflow: 'hidden' },
  statBubble: { position: 'absolute', width: 90, height: 90, borderRadius: 45, right: -25, bottom: -30, backgroundColor: 'rgba(255,255,255,0.18)' },
  statTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  statIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.25)' },
  growth: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 10, backgroundColor: '#FFFFFF' },
  growthText: { fontSize: 11, fontWeight: '800' },
  statValue: { color: '#FFFFFF', fontSize: 21, fontWeight: '900' },
  statLabel: { color: '#FFFFFF', fontSize: 12, fontWeight: '700', marginTop: 3 },

  chartPanel: { marginBottom: 14, padding: 15, borderRadius: 20, backgroundColor: '#FFFFFF', ...shadow },
  chartHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 12 },
  panelHeading: { color: reportColors.ink, fontSize: 17, fontWeight: '900' },
  chartHint: { color: reportColors.muted, fontSize: 11, marginTop: 3 },
  legend: { flexDirection: 'row', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  legendText: { color: reportColors.muted, fontSize: 11, fontWeight: '700' },
  chart: { height: 150, flexDirection: 'row', alignItems: 'flex-end' },
  chartColumn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end', borderRadius: 8 },
  chartColumnActive: { backgroundColor: '#F1EEFF' },
  bars: { height: 120, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { overflow: 'hidden', borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  chartLabel: { color: reportColors.muted, fontSize: 9, fontWeight: '600', marginVertical: 6 },

  tabs: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tab: { minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 4, borderRadius: 14, borderWidth: 1, borderColor: reportColors.border, backgroundColor: '#FFFFFF' },
  tabText: { color: reportColors.ink, fontSize: 11, fontWeight: '800' },

  section: { marginBottom: 14, padding: 14, borderRadius: 20, borderWidth: 1, borderColor: reportColors.border, backgroundColor: '#FFFFFF' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  sectionIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: reportColors.ink, fontSize: 16, fontWeight: '900' },
  sectionSubtitle: { color: reportColors.muted, fontSize: 11, marginTop: 2 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 7, paddingHorizontal: 10, borderRadius: 10, backgroundColor: '#F1EEFF' },
  linkHover: { backgroundColor: '#E3DCFF' },
  linkText: { color: reportColors.purple, fontSize: 11, fontWeight: '800' },

  cardGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  metricCard: { minHeight: 138, padding: 12, borderRadius: 18, borderWidth: 1.5, overflow: 'hidden' },
  cardHover: { shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 18, elevation: 8 },
  metricBubble: { position: 'absolute', width: 80, height: 80, borderRadius: 40, right: -28, bottom: -32, opacity: 0.12 },
  metricTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  metricIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  metricLabel: { color: reportColors.muted, fontSize: 12, fontWeight: '700' },
  metricValue: { color: reportColors.ink, fontSize: 19, fontWeight: '900', marginTop: 3 },
  metricHint: { color: reportColors.muted, fontSize: 10, marginTop: 3 },

  detailStat: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14, padding: 18, borderRadius: 20 },
  detailIcon: { width: 58, height: 58, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  detailValue: { color: reportColors.ink, fontSize: 28, fontWeight: '900', marginTop: 3 },

  panel: { marginBottom: 14, paddingBottom: 6, borderRadius: 20, backgroundColor: '#FFFFFF', overflow: 'hidden', ...shadow },
  panelPadding: { padding: 15 },
  record: { flexDirection: 'row', alignItems: 'center', gap: 11, marginHorizontal: 8, marginBottom: 4, padding: 9, borderRadius: 14 },
  recordHover: { backgroundColor: '#F4F2FF' },
  recordAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  recordAvatarText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  recordName: { color: reportColors.ink, fontSize: 12, fontWeight: '800' },
  recordMeta: { color: reportColors.muted, fontSize: 11, marginTop: 3 },
  recordStatus: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 10, overflow: 'hidden', fontSize: 10, fontWeight: '800' },

  footer: { color: reportColors.muted, fontSize: 11, textAlign: 'center', paddingTop: 4 },

  modalBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: 'rgba(10,8,35,0.55)' },
  modalCard: { width: '100%', maxWidth: 340, padding: 12, borderRadius: 22, backgroundColor: '#FFFFFF' },
  modalTitle: { color: reportColors.ink, fontSize: 17, fontWeight: '900', padding: 10 },
  option: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderRadius: 12 },
  optionHover: { backgroundColor: '#F6F4FF' },
  optionSelected: { backgroundColor: '#EFEBFF' },
  optionText: { color: reportColors.ink, fontSize: 14, fontWeight: '600' },
  optionTextSelected: { color: reportColors.purple, fontWeight: '800' },
});
