import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

type IconName = keyof typeof Ionicons.glyphMap;
type Gradient = readonly [string, string];
type Tab = 'settings' | 'support';
type TicketFilter = 'All' | 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export const COLORS = {
  navy: '#171A3D',
  muted: '#6A7195',
  background: '#F4F5FE',
  cardBg: '#FFFFFF',
  cardBorder: '#E7E8F6',
  royalBlue: '#6C4CF1',
};

const TONES = {
  violet: { gradient: ['#7C5CFF', '#5B3FE0'] as Gradient, tint: '#EFEBFF', accent: '#6C4CF1' },
  green: { gradient: ['#2DD4A7', '#0E9F6E'] as Gradient, tint: '#E0F8EF', accent: '#0E9F6E' },
  pink: { gradient: ['#FF7AB0', '#DB2777'] as Gradient, tint: '#FFE9F2', accent: '#DB2777' },
  orange: { gradient: ['#FFB44A', '#F97316'] as Gradient, tint: '#FFF0E0', accent: '#D9600A' },
  cyan: { gradient: ['#38D5E8', '#0891B2'] as Gradient, tint: '#E0F7FA', accent: '#0891B2' },
  blue: { gradient: ['#4F9CFF', '#2563EB'] as Gradient, tint: '#E6F0FF', accent: '#2563EB' },
  slate: { gradient: ['#94A0C0', '#5F6B8F'] as Gradient, tint: '#EDEFF6', accent: '#5F6B8F' },
};
type Tone = keyof typeof TONES;

const settingSections: { name: string; icon: IconName; hint: string; tone: Tone }[] = [
  { name: 'General', icon: 'settings', hint: 'Platform information', tone: 'violet' },
  { name: 'Exams', icon: 'school', hint: 'Exam preferences', tone: 'green' },
  { name: 'Subscriptions', icon: 'diamond', hint: 'Plans and renewals', tone: 'pink' },
  { name: 'Payments', icon: 'card', hint: 'Currency and gateways', tone: 'orange' },
  { name: 'Notifications', icon: 'notifications', hint: 'Alerts and email', tone: 'cyan' },
  { name: 'Security', icon: 'shield-checkmark', hint: 'Account protection', tone: 'blue' },
];

const supportStats: { label: string; value: number; text: string; icon: IconName; tone: Tone; filter: TicketFilter }[] = [
  { label: 'Total Tickets', value: 48, text: 'All requests', icon: 'ticket', tone: 'violet', filter: 'All' },
  { label: 'Open', value: 12, text: 'Need attention', icon: 'mail-open', tone: 'orange', filter: 'Open' },
  { label: 'In Progress', value: 15, text: 'Being handled', icon: 'time', tone: 'blue', filter: 'In Progress' },
  { label: 'Resolved', value: 14, text: 'Completed', icon: 'checkmark-circle', tone: 'green', filter: 'Resolved' },
  { label: 'Closed', value: 7, text: 'Archived', icon: 'archive', tone: 'slate', filter: 'Closed' },
];

const supportTickets = [
  { id: 'TKT-001', student: 'Rohan Sharma', category: 'Technical Issue', subject: 'Unable to login to my account', status: 'Open', priority: 'High', date: '07 Oct 2026' },
  { id: 'TKT-002', student: 'Rani Sharma', category: 'Subscription', subject: 'Plan renewal not showing', status: 'In Progress', priority: 'Medium', date: '07 Oct 2026' },
  { id: 'TKT-003', student: 'Priya Sharma', category: 'Course Related', subject: 'Missing mock test access', status: 'Resolved', priority: 'Low', date: '06 Oct 2026' },
  { id: 'TKT-004', student: 'Diya Sharma', category: 'Payment', subject: 'Payment confirmation query', status: 'Closed', priority: 'High', date: '06 Oct 2026' },
];

const statusTone: Record<string, Tone> = { Open: 'orange', 'In Progress': 'blue', Resolved: 'green', Closed: 'slate' };
const priorityTone: Record<string, Tone> = { High: 'pink', Medium: 'orange', Low: 'blue' };
const categoryIcon: Record<string, IconName> = {
  'Technical Issue': 'construct',
  Subscription: 'diamond',
  'Course Related': 'book',
  Payment: 'card',
};

const NATIVE = Platform.OS !== 'web';

/* ───────────── REUSABLE COMPONENTS ───────────── */

function FadeIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.spring(anim, { toValue: 1, delay, friction: 8, tension: 50, useNativeDriver: NATIVE });
    animation.start();
    return () => animation.stop();
  }, [anim, delay]);

  return (
    <Animated.View
      style={[style, { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}
    >
      {children}
    </Animated.View>
  );
}

// Lifts on mouse hover (web) and shrinks slightly on touch
function HoverCard({
  children, onPress, label, selected, wrapperStyle, style, hoverStyle,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  label?: string;
  selected?: boolean;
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
      style={[wrapperStyle, { transform: [{ translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }, { scale: press }] }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected }}
        onPress={onPress}
        onHoverIn={() => { setHovered(true); spring(lift, 1); }}
        onHoverOut={() => { setHovered(false); spring(lift, 0); }}
        onPressIn={() => spring(press, 0.96)}
        onPressOut={() => spring(press, 1)}
        style={[style, hovered && hoverStyle]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

function Field({ label, icon, full, width, ...inputProps }: TextInputProps & { label: string; icon: IconName; full?: boolean; width: number }) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ width: full ? '100%' : width }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputBox, focused && styles.inputBoxFocused, inputProps.multiline && styles.inputBoxMultiline]}>
        <Ionicons name={icon} size={18} color={focused ? COLORS.royalBlue : COLORS.muted} />
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={COLORS.muted}
          style={[styles.input, inputProps.multiline && styles.inputMultiline]}
        />
      </View>
    </View>
  );
}

function SwitchRow({ label, description, icon, value, onChange }: {
  label: string; description: string; icon: IconName; value: boolean; onChange: (value: boolean) => void;
}) {
  const position = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(position, { toValue: value ? 1 : 0, friction: 7, tension: 80, useNativeDriver: NATIVE }).start();
  }, [position, value]);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={(state) => [
        styles.switchRow,
        value && styles.switchRowOn,
        (state as { hovered?: boolean }).hovered && styles.switchRowHover,
      ]}
    >
      <View style={[styles.switchIcon, value && styles.switchIconOn]}>
        <Ionicons name={icon} size={18} color={value ? '#FFFFFF' : COLORS.muted} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.switchLabel}>{label}</Text>
        <Text style={styles.switchDescription}>{description}</Text>
      </View>
      <View style={[styles.track, value && styles.trackOn]}>
        <Animated.View
          style={[styles.thumb, { transform: [{ translateX: position.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }]}
        />
      </View>
    </Pressable>
  );
}

/* ───────────── SCREEN ───────────── */

export default function AdminSettingsScreen({ onBack, initialTab = 'settings' }: { onBack?: () => void; initialTab?: Tab }) {
  const { width: windowWidth } = useWindowDimensions();
  const [contentWidth, setContentWidth] = useState(Math.min(windowWidth - 28, 960));
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [activeSection, setActiveSection] = useState('General');
  const [form, setForm] = useState({
    platformName: 'Examportal',
    websiteUrl: 'https://examhub.com',
    description: 'Your trusted learning platform for JEE, NEET, CET and more.',
    supportEmail: 'support@examhub.com',
    language: 'English',
    timezone: 'Asia/Kolkata',
    examDuration: '180',
    passingScore: '40',
    trialDays: '7',
    planName: 'Premium Annual',
    currency: 'INR (₹)',
    paymentGateway: 'Razorpay',
    sessionTimeout: '30',
    maintenanceMode: false,
    negativeMarking: true,
    autoRenew: true,
    refundsEnabled: true,
    emailNotifications: true,
    supportAlerts: true,
    weeklyReport: false,
    twoFactorAuth: true,
  });
  const [saved, setSaved] = useState(false);
  const [ticketQuery, setTicketQuery] = useState('');
  const [ticketFilter, setTicketFilter] = useState<TicketFilter>('All');
  const [openTicket, setOpenTicket] = useState<string | null>(null);

  // Keeps the tab in sync when Settings / Support is chosen from the sidebar
  useEffect(() => setActiveTab(initialTab), [initialTab]);

  // Hide the "saved" message after a few seconds
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(timer);
  }, [saved]);

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const visibleTickets = useMemo(() => {
    const query = ticketQuery.trim().toLowerCase();
    return supportTickets.filter((ticket) => {
      const matchesQuery = !query ||
        [ticket.id, ticket.student, ticket.category, ticket.subject]
          .some((value) => value.toLowerCase().includes(query));
      return matchesQuery && (ticketFilter === 'All' || ticket.status === ticketFilter);
    });
  }, [ticketFilter, ticketQuery]);

  const section = settingSections.find((item) => item.name === activeSection) ?? settingSections[0];
  const sectionTone = TONES[section.tone];

  const categoryColumns = contentWidth > 760 ? 6 : contentWidth > 420 ? 3 : 2;
  const categoryWidth = Math.floor((contentWidth - 10 * (categoryColumns - 1)) / categoryColumns);
  const statColumns = contentWidth > 760 ? 5 : contentWidth > 420 ? 3 : 2;
  const statWidth = Math.floor((contentWidth - 10 * (statColumns - 1)) / statColumns);
  const formWidth = contentWidth - 34;
  const fieldWidth = contentWidth > 600 ? Math.floor((formWidth - 14) / 2) : formWidth;

  const text = (key: 'platformName' | 'websiteUrl' | 'description' | 'supportEmail' | 'language' | 'timezone' | 'examDuration' | 'passingScore' | 'trialDays' | 'planName' | 'currency' | 'paymentGateway' | 'sessionTimeout') => ({
    value: form[key],
    onChangeText: (value: string) => update(key, value),
    width: fieldWidth,
  });

  const toggle = (key: 'maintenanceMode' | 'negativeMarking' | 'autoRenew' | 'refundsEnabled' | 'emailNotifications' | 'supportAlerts' | 'weeklyReport' | 'twoFactorAuth') => ({
    value: form[key],
    onChange: (value: boolean) => update(key, value),
  });

  const renderFields = () => {
    switch (activeSection) {
      case 'General':
        return (
          <>
            <View style={styles.formGrid}>
              <Field label="Platform name" icon="business-outline" {...text('platformName')} />
              <Field label="Website URL" icon="globe-outline" keyboardType="url" autoCapitalize="none" {...text('websiteUrl')} />
              <Field label="Support email" icon="mail-outline" keyboardType="email-address" autoCapitalize="none" {...text('supportEmail')} />
              <Field label="Default language" icon="language-outline" {...text('language')} />
              <Field label="Timezone" icon="time-outline" {...text('timezone')} />
              <Field label="Platform description" icon="document-text-outline" multiline full {...text('description')} />
            </View>
            <SwitchRow label="Maintenance mode" description="Temporarily restrict student access while making updates." icon="construct" {...toggle('maintenanceMode')} />
          </>
        );
      case 'Exams':
        return (
          <>
            <View style={styles.formGrid}>
              <Field label="Default exam duration (min)" icon="timer-outline" keyboardType="number-pad" {...text('examDuration')} />
              <Field label="Passing score (%)" icon="ribbon-outline" keyboardType="number-pad" {...text('passingScore')} />
            </View>
            <SwitchRow label="Negative marking" description="Apply a penalty for incorrect answers." icon="remove-circle" {...toggle('negativeMarking')} />
          </>
        );
      case 'Subscriptions':
        return (
          <>
            <View style={styles.formGrid}>
              <Field label="Free trial (days)" icon="gift-outline" keyboardType="number-pad" {...text('trialDays')} />
              <Field label="Default plan" icon="diamond-outline" {...text('planName')} />
            </View>
            <SwitchRow label="Automatic renewal" description="Allow students to automatically renew their active plan." icon="refresh" {...toggle('autoRenew')} />
          </>
        );
      case 'Payments':
        return (
          <>
            <View style={styles.formGrid}>
              <Field label="Display currency" icon="cash-outline" {...text('currency')} />
              <Field label="Payment gateway" icon="card-outline" {...text('paymentGateway')} />
            </View>
            <SwitchRow label="Refund requests" description="Allow students to submit refund requests from their account." icon="return-down-back" {...toggle('refundsEnabled')} />
          </>
        );
      case 'Notifications':
        return (
          <>
            <Field label="Notification email" icon="mail-outline" keyboardType="email-address" autoCapitalize="none" full {...text('supportEmail')} />
            <SwitchRow label="Email notifications" description="Send important account and platform updates." icon="mail" {...toggle('emailNotifications')} />
            <SwitchRow label="Support ticket alerts" description="Notify admins when a student submits a new ticket." icon="notifications" {...toggle('supportAlerts')} />
            <SwitchRow label="Weekly admin summary" description="Receive a weekly activity report by email." icon="calendar" {...toggle('weeklyReport')} />
          </>
        );
      default:
        return (
          <>
            <Field label="Session timeout (minutes)" icon="hourglass-outline" keyboardType="number-pad" full {...text('sessionTimeout')} />
            <SwitchRow label="Two-factor authentication" description="Add an extra verification step for admin accounts." icon="lock-closed" {...toggle('twoFactorAuth')} />
          </>
        );
    }
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content} onLayout={({ nativeEvent }) => setContentWidth(nativeEvent.layout.width)}>
        {onBack && (
          <HoverCard label="Back to reports" onPress={onBack} wrapperStyle={styles.backWrapper} style={styles.backButton} hoverStyle={styles.softHover}>
            <Ionicons name="chevron-back" size={16} color={COLORS.royalBlue} />
            <Text style={styles.backText}>Reports</Text>
          </HoverCard>
        )}

        {/* Banner */}
        <FadeIn>
          <LinearGradient colors={['#14123A', '#3B2A8C', '#6C4CF1']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={styles.heroBubbleLarge} />
            <View style={styles.heroBubbleSmall} />
            <View style={styles.flex}>
              <Text style={styles.heroEyebrow}>ADMIN SETTINGS</Text>
              <Text style={styles.heroTitle}>Settings & Support</Text>
              <Text style={styles.heroSubtitle}>Manage your platform and student support.</Text>
            </View>
            <View style={styles.heroIcon}>
              <Ionicons name={activeTab === 'settings' ? 'settings' : 'headset'} size={28} color="#FFFFFF" />
            </View>
          </LinearGradient>
        </FadeIn>

        {/* Tabs */}
        <View style={styles.tabs}>
          {([['settings', 'Settings', 'settings'], ['support', 'Support', 'headset']] as const).map(([id, label, icon]) => {
            const active = activeTab === id;
            return (
              <Pressable
                key={id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setActiveTab(id)}
                style={(state) => [styles.tab, (state as { hovered?: boolean }).hovered && !active && styles.softHover]}
              >
                {active && <LinearGradient colors={TONES.violet.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />}
                <Ionicons name={icon} size={17} color={active ? '#FFFFFF' : COLORS.muted} />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {activeTab === 'settings' ? (
          <View key="settings">
            <Text style={styles.sectionTitle}>Settings sections</Text>
            <View style={styles.grid}>
              {settingSections.map((item, index) => {
                const tone = TONES[item.tone];
                const active = activeSection === item.name;
                return (
                  <FadeIn key={item.name} delay={index * 60} style={{ width: categoryWidth }}>
                    <HoverCard
                      label={`${item.name} settings`}
                      selected={active}
                      onPress={() => { setActiveSection(item.name); setSaved(false); }}
                      style={[styles.category, { backgroundColor: tone.tint, borderColor: active ? tone.accent : tone.tint }]}
                      hoverStyle={[styles.cardHover, { borderColor: tone.accent, shadowColor: tone.accent }]}
                    >
                      <LinearGradient colors={tone.gradient} style={styles.categoryIcon}>
                        <Ionicons name={item.icon} size={21} color="#FFFFFF" />
                      </LinearGradient>
                      <Text numberOfLines={1} style={[styles.categoryText, active && { color: tone.accent }]}>{item.name}</Text>
                      {active && <Ionicons name="checkmark-circle" size={18} color={tone.accent} style={styles.categoryCheck} />}
                    </HoverCard>
                  </FadeIn>
                );
              })}
            </View>

            <FadeIn key={activeSection}>
              <View style={styles.card}>
                <LinearGradient colors={sectionTone.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.cardStripe} />
                <View style={styles.cardBody}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.cardHeaderIcon, { backgroundColor: sectionTone.tint }]}>
                      <Ionicons name={section.icon} size={22} color={sectionTone.accent} />
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.cardTitle}>{section.name} Settings</Text>
                      <Text style={styles.cardSubtitle}>{section.hint}</Text>
                    </View>
                  </View>
                  <View style={styles.form}>{renderFields()}</View>
                  <View style={styles.saveRow}>
                    <View style={styles.flex}>
                      {saved && (
                        <FadeIn style={styles.savedBadge}>
                          <Ionicons name="checkmark-circle" size={16} color={TONES.green.accent} />
                          <Text style={styles.savedText}>Changes saved</Text>
                        </FadeIn>
                      )}
                    </View>
                    <HoverCard label="Save changes" onPress={() => setSaved(true)} style={styles.saveButton} hoverStyle={styles.saveButtonHover}>
                      <LinearGradient colors={TONES.violet.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveGradient}>
                        <Ionicons name="save-outline" size={17} color="#FFFFFF" />
                        <Text style={styles.saveText}>Save Changes</Text>
                      </LinearGradient>
                    </HoverCard>
                  </View>
                </View>
              </View>
            </FadeIn>
          </View>
        ) : (
          <View key="support">
            <Text style={styles.sectionTitle}>Support overview</Text>
            <View style={styles.grid}>
              {supportStats.map((stat, index) => {
                const tone = TONES[stat.tone];
                const active = ticketFilter === stat.filter;
                return (
                  <FadeIn key={stat.label} delay={index * 70} style={{ width: statWidth }}>
                    <HoverCard
                      label={`${stat.label}: ${stat.value}. Filter tickets`}
                      selected={active}
                      onPress={() => setTicketFilter(stat.filter)}
                      style={styles.statPressable}
                      hoverStyle={styles.statHover}
                    >
                      <LinearGradient colors={tone.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.statCard, active && styles.statCardActive]}>
                        <View style={styles.statBubble} />
                        <View style={styles.statIcon}><Ionicons name={stat.icon} size={19} color="#FFFFFF" /></View>
                        <Text style={styles.statValue}>{stat.value}</Text>
                        <Text numberOfLines={1} style={styles.statLabel}>{stat.label}</Text>
                        <Text numberOfLines={1} style={styles.statHint}>{stat.text}</Text>
                      </LinearGradient>
                    </HoverCard>
                  </FadeIn>
                );
              })}
            </View>

            <View style={[styles.card, styles.cardBody]}>
              <View style={styles.cardHeader}>
                <View style={[styles.cardHeaderIcon, { backgroundColor: TONES.violet.tint }]}>
                  <Ionicons name="chatbubbles" size={22} color={TONES.violet.accent} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>Support tickets</Text>
                  <Text style={styles.cardSubtitle}>Recent student requests</Text>
                </View>
                <Text style={styles.count}>{visibleTickets.length} shown</Text>
              </View>

              <View style={styles.inputBox}>
                <Ionicons name="search" size={18} color={COLORS.muted} />
                <TextInput
                  accessibilityLabel="Search support tickets"
                  placeholder="Search tickets or students"
                  placeholderTextColor={COLORS.muted}
                  value={ticketQuery}
                  onChangeText={setTicketQuery}
                  autoCapitalize="none"
                  style={styles.input}
                />
                {ticketQuery.length > 0 && (
                  <Pressable accessibilityLabel="Clear search" onPress={() => setTicketQuery('')}>
                    <Ionicons name="close-circle" size={19} color={COLORS.muted} />
                  </Pressable>
                )}
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
                {(['All', 'Open', 'In Progress', 'Resolved', 'Closed'] as const).map((filter) => {
                  const active = ticketFilter === filter;
                  return (
                    <HoverCard key={filter} label={filter} selected={active} onPress={() => setTicketFilter(filter)} style={[styles.chip, active && styles.chipActive]} hoverStyle={!active && styles.softHover}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{filter}</Text>
                    </HoverCard>
                  );
                })}
              </ScrollView>

              <View style={styles.ticketList}>
                {visibleTickets.map((ticket, index) => {
                  const status = TONES[statusTone[ticket.status]];
                  const priority = TONES[priorityTone[ticket.priority]];
                  const expanded = openTicket === ticket.id;
                  return (
                    <FadeIn key={ticket.id} delay={index * 80}>
                      <HoverCard
                        label={`${ticket.id}, ${ticket.subject}`}
                        onPress={() => setOpenTicket(expanded ? null : ticket.id)}
                        style={[styles.ticket, { borderLeftColor: status.accent }]}
                        hoverStyle={[styles.cardHover, { shadowColor: status.accent }]}
                      >
                        <View style={styles.ticketTop}>
                          <LinearGradient colors={status.gradient} style={styles.ticketIcon}>
                            <Ionicons name={categoryIcon[ticket.category] ?? 'help-circle'} size={19} color="#FFFFFF" />
                          </LinearGradient>
                          <View style={styles.flex}>
                            <Text style={styles.ticketId}>{ticket.id}</Text>
                            <Text numberOfLines={1} style={styles.ticketStudent}>{ticket.student}</Text>
                          </View>
                          <Text style={[styles.badge, { color: status.accent, backgroundColor: status.tint }]}>{ticket.status}</Text>
                          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.muted} />
                        </View>
                        <Text style={styles.ticketSubject}>{ticket.subject}</Text>
                        {expanded && (
                          <View style={styles.ticketMeta}>
                            <Text style={styles.metaText}>{ticket.category}</Text>
                            <Text style={[styles.badge, { color: priority.accent, backgroundColor: priority.tint }]}>{ticket.priority} priority</Text>
                            <View style={styles.date}>
                              <Ionicons name="calendar-outline" size={13} color={COLORS.muted} />
                              <Text style={styles.metaText}>{ticket.date}</Text>
                            </View>
                          </View>
                        )}
                      </HoverCard>
                    </FadeIn>
                  );
                })}
                {visibleTickets.length === 0 && (
                  <View style={styles.empty}>
                    <Ionicons name="file-tray-outline" size={38} color={COLORS.muted} />
                    <Text style={styles.emptyTitle}>No tickets found</Text>
                    <Text style={styles.cardSubtitle}>Try another search or status.</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const shadow = {
  shadowColor: '#2B2672',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.08,
  shadowRadius: 14,
  elevation: 3,
};

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { flex: 1, backgroundColor: COLORS.background },
  pageContent: { paddingHorizontal: 14, paddingTop: 16, paddingBottom: 28 },
  content: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  softHover: { borderColor: COLORS.royalBlue, backgroundColor: '#F1EEFF' },

  backWrapper: { alignSelf: 'flex-start', marginBottom: 10 },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 8, paddingLeft: 8, paddingRight: 13, borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, backgroundColor: '#FFFFFF' },
  backText: { color: COLORS.navy, fontSize: 12, fontWeight: '800' },

  hero: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14, padding: 20, borderRadius: 22, overflow: 'hidden' },
  heroBubbleLarge: { position: 'absolute', width: 170, height: 170, borderRadius: 85, top: -80, right: -40, backgroundColor: 'rgba(255,255,255,0.1)' },
  heroBubbleSmall: { position: 'absolute', width: 90, height: 90, borderRadius: 45, bottom: -50, right: 100, backgroundColor: 'rgba(56,213,232,0.25)' },
  heroEyebrow: { color: '#C9BCFF', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  heroTitle: { color: '#FFFFFF', fontSize: 23, fontWeight: '900', marginTop: 5 },
  heroSubtitle: { color: '#DEDBFA', fontSize: 13, lineHeight: 19, marginTop: 5 },
  heroIcon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.18)' },

  tabs: { flexDirection: 'row', gap: 8, marginBottom: 18, padding: 6, borderRadius: 18, backgroundColor: '#FFFFFF', ...shadow },
  tab: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 13, overflow: 'hidden' },
  tabText: { color: COLORS.muted, fontSize: 13, fontWeight: '800' },
  tabTextActive: { color: '#FFFFFF' },

  sectionTitle: { color: COLORS.navy, fontSize: 17, fontWeight: '900', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },

  category: { minHeight: 100, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 10, borderRadius: 18, borderWidth: 2 },
  cardHover: { shadowOffset: { width: 0, height: 9 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 },
  categoryIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  categoryText: { color: COLORS.navy, fontSize: 12, fontWeight: '800' },
  categoryCheck: { position: 'absolute', top: 7, right: 7 },

  card: { marginBottom: 14, borderRadius: 20, backgroundColor: '#FFFFFF', overflow: 'hidden', ...shadow },
  cardStripe: { height: 5 },
  cardBody: { padding: 17 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 16 },
  cardHeaderIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { color: COLORS.navy, fontSize: 17, fontWeight: '900' },
  cardSubtitle: { color: COLORS.muted, fontSize: 12, marginTop: 3 },

  form: { gap: 14 },
  formGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  inputLabel: { color: COLORS.navy, fontSize: 12, fontWeight: '800', marginBottom: 7 },
  inputBox: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, borderWidth: 1.5, borderColor: COLORS.cardBorder, borderRadius: 13, backgroundColor: '#FAFAFF' },
  inputBoxFocused: { borderColor: COLORS.royalBlue, backgroundColor: '#FFFFFF' },
  inputBoxMultiline: { minHeight: 82, alignItems: 'flex-start', paddingTop: 12 },
  input: { flex: 1, minWidth: 0, paddingVertical: 10, color: COLORS.navy, fontSize: 13 },
  inputMultiline: { minHeight: 66, paddingTop: 0, textAlignVertical: 'top' },

  switchRow: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderWidth: 1.5, borderColor: COLORS.cardBorder, borderRadius: 15, backgroundColor: '#FAFAFF' },
  switchRowOn: { borderColor: '#D5CBFF', backgroundColor: '#F4F1FF' },
  switchRowHover: { borderColor: COLORS.royalBlue },
  switchIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ECEDF7' },
  switchIconOn: { backgroundColor: COLORS.royalBlue },
  switchLabel: { color: COLORS.navy, fontSize: 13, fontWeight: '800' },
  switchDescription: { color: COLORS.muted, fontSize: 11, lineHeight: 16, marginTop: 3 },
  track: { width: 46, height: 26, justifyContent: 'center', paddingHorizontal: 3, borderRadius: 13, backgroundColor: '#C7CBE0' },
  trackOn: { backgroundColor: '#0E9F6E' },
  thumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF' },

  saveRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: COLORS.cardBorder },
  savedBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 11, backgroundColor: '#E0F8EF' },
  savedText: { color: '#0E9F6E', fontSize: 12, fontWeight: '800' },
  saveButton: { borderRadius: 14 },
  saveButtonHover: { shadowColor: COLORS.royalBlue, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 14, elevation: 8 },
  saveGradient: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, borderRadius: 14 },
  saveText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },

  statPressable: { borderRadius: 19, ...shadow },
  statHover: { shadowOpacity: 0.3, shadowRadius: 18, elevation: 9 },
  statCard: { minHeight: 132, padding: 13, borderRadius: 19, borderWidth: 2.5, borderColor: 'transparent', overflow: 'hidden' },
  statCardActive: { borderColor: COLORS.navy },
  statBubble: { position: 'absolute', width: 85, height: 85, borderRadius: 43, right: -25, bottom: -30, backgroundColor: 'rgba(255,255,255,0.18)' },
  statIcon: { width: 35, height: 35, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.25)' },
  statValue: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', marginTop: 8 },
  statLabel: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  statHint: { color: '#FFFFFF', fontSize: 10, marginTop: 2 },

  count: { color: COLORS.royalBlue, fontSize: 11, fontWeight: '800', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10, overflow: 'hidden', backgroundColor: '#EFEBFF' },
  filters: { gap: 7, paddingVertical: 12 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.cardBorder, borderRadius: 18, backgroundColor: '#FAFAFF' },
  chipActive: { borderColor: COLORS.royalBlue, backgroundColor: COLORS.royalBlue },
  chipText: { color: COLORS.muted, fontSize: 12, fontWeight: '800' },
  chipTextActive: { color: '#FFFFFF' },

  ticketList: { gap: 10 },
  ticket: { padding: 13, borderWidth: 1, borderLeftWidth: 5, borderColor: COLORS.cardBorder, borderRadius: 15, backgroundColor: '#FFFFFF' },
  ticketTop: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  ticketIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  ticketId: { color: COLORS.royalBlue, fontSize: 11, fontWeight: '900' },
  ticketStudent: { color: COLORS.navy, fontSize: 13, fontWeight: '800', marginTop: 2 },
  ticketSubject: { color: COLORS.muted, fontSize: 13, marginTop: 10 },
  ticketMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 11, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.cardBorder },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9, overflow: 'hidden', fontSize: 10, fontWeight: '900' },
  metaText: { color: COLORS.muted, fontSize: 11, fontWeight: '700' },
  date: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  empty: { alignItems: 'center', padding: 26 },
  emptyTitle: { color: COLORS.navy, fontSize: 15, fontWeight: '800', marginTop: 8 },
});
