import { adminDashboardScreenStyles as styles } from '../../theme/admin-dashboard';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { COLORS } from '../../theme/admin-colors';
import { adminLayout as layout } from '../../theme/admin-layout';
import { ADMIN_MENU, type AdminPage } from '../../theme/admin-navigation';
import { ADMIN_DASHBOARD_METRICS, adminDashboardTheme, DASHBOARD_DEFAULT_POLICY, DASHBOARD_INITIAL_PLANS, DASHBOARD_ORDERS, DASHBOARD_PERIODS, DASHBOARD_REVENUE, DASHBOARD_SUBSCRIPTIONS, type DashboardPeriod } from '../../theme/admin-dashboard';
import AdminStatCard from './AdminStatCard';
import AdminListItem from './AdminListItem';

type Plan = { id: number; exam: string; name: string; duration: string; price: string; active: boolean; tagline?: string; mockTests?: number; badge?: '' | 'popular' | 'value'; features?: string[]; exams?: string[] };
type Policy = typeof DASHBOARD_DEFAULT_POLICY;
const PLAN_KEY = 'examportal_dashboard_mobile_plans_v2';
const ADMIN_PLANS_KEY = 'examportal_admin_plans';
const POLICY_KEY = 'examportal_dashboard_exam_policy';
const EXAMS = ['JEE', 'NEET', 'CET', 'FMGE'];
const DURATIONS = ['1 Month', '6 Months', '1 Year', 'One time'];
const QUICK_ACTIONS = [
  ['Add Exam', 'document-text-outline', 'exams'],
  ['Create Plan', 'add-circle-outline', 'subscriptions'],
  ['Manage Coupons', 'ticket-outline', 'coupons'],
  ['Send Notification', 'paper-plane-outline', 'notifications'],
  ['View Reports', 'bar-chart-outline', 'reports'],
] as const;
const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

export default function AdminDashboardScreen({ onNavigate }: { onNavigate?: (page: AdminPage) => void }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 1024;
  const [selectedDate, setSelectedDate] = useState(new Date(2024, 4, 25));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(DASHBOARD_INITIAL_PLANS);
  const [loaded, setLoaded] = useState(false);
  const [policy, setPolicy] = useState<Policy>(DASHBOARD_DEFAULT_POLICY);
  const [period, setPeriod] = useState<DashboardPeriod>('This Month');
  const [revenuePeriod, setRevenuePeriod] = useState<DashboardPeriod>('This Month');
  const [showAllPlans, setShowAllPlans] = useState(false);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [planFeaturesText, setPlanFeaturesText] = useState('');
  const [billingPickerOpen, setBillingPickerOpen] = useState(false);
  const [policyDraft, setPolicyDraft] = useState<Policy | null>(null);
  const quickActionMotion = useRef(QUICK_ACTIONS.map(() => ({ entrance: new Animated.Value(0), press: new Animated.Value(1) }))).current;

  useEffect(() => {
    const entrance = Animated.stagger(85, quickActionMotion.map(({ entrance: progress }) => Animated.timing(progress, {
      toValue: 1,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    })));
    entrance.start();
    return () => entrance.stop();
  }, [quickActionMotion]);

  useEffect(() => {
    let active = true;
    Promise.all([AsyncStorage.getItem(PLAN_KEY), AsyncStorage.getItem(POLICY_KEY), AsyncStorage.getItem('examportal_free_exam_policy')]).then(([savedPlans, savedPolicy, sharedFreeExamLimit]) => {
      if (!active) return;
      let dashboardPlans: Plan[] = DASHBOARD_INITIAL_PLANS;
      if (savedPlans) {
        try { const parsed: unknown = JSON.parse(savedPlans); if (Array.isArray(parsed) && parsed.every((item) => item && typeof item.id === 'number' && typeof item.name === 'string' && typeof item.exam === 'string')) dashboardPlans = parsed as Plan[]; } catch { /* Keep default plans. */ }
      }
      setPlans(dashboardPlans);
      if (savedPolicy) {
        try { const parsed = JSON.parse(savedPolicy) as Policy; if (parsed && Array.isArray(parsed.eligibleExams)) setPolicy({ ...parsed, ...(sharedFreeExamLimit !== null && Number.isInteger(Number(sharedFreeExamLimit)) ? { freeExamsPerStudent: Number(sharedFreeExamLimit) } : {}) }); } catch { /* Keep default policy. */ }
      } else if (sharedFreeExamLimit !== null && Number.isInteger(Number(sharedFreeExamLimit))) {
        setPolicy((current) => ({ ...current, freeExamsPerStudent: Number(sharedFreeExamLimit) }));
      }
    }).catch(() => undefined).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(PLAN_KEY, JSON.stringify(plans)).catch(() => Alert.alert('Save failed', 'Could not save subscription plans on this device.'));
      AsyncStorage.setItem(POLICY_KEY, JSON.stringify(policy)).catch(() => Alert.alert('Save failed', 'Could not save the exam policy on this device.'));
    }
  }, [plans, policy, loaded]);

  const revenue = DASHBOARD_REVENUE[revenuePeriod];
  const revenueTotal = revenue.reduce((sum, item) => sum + item.amount, 0);
  const subscriptions = DASHBOARD_SUBSCRIPTIONS[period];

  const openPlanEditor = (plan?: Plan) => {
    const draft = plan
      ? { ...plan, tagline: plan.tagline ?? '', mockTests: plan.mockTests ?? 0, badge: plan.badge ?? '', features: plan.features ?? [], exams: plan.exams ?? [plan.exam] }
      : { id: -1, exam: 'JEE', name: '', duration: '1 Month', price: '0', active: true, tagline: '', mockTests: 0, badge: '' as const, features: [], exams: [...EXAMS] };
    setEditingPlan(draft);
    setPlanFeaturesText((draft.features ?? []).join('\n'));
    setBillingPickerOpen(false);
  };

  const savePlan = async () => {
    if (!editingPlan) return;
    const price = Number(editingPlan.price);
    const mockTests = Number(editingPlan.mockTests ?? 0);
    const exams = (editingPlan.exams?.length ? editingPlan.exams : [editingPlan.exam]).filter(Boolean);
    if (!editingPlan.name.trim()) {
      Alert.alert('Plan name required', 'Enter a name for this subscription plan.');
      return;
    }
    if (!editingPlan.duration.trim() || !Number.isFinite(price) || price < 0) {
      Alert.alert('Check plan details', 'Choose a billing period and enter a valid non-negative price.');
      return;
    }
    if (!Number.isInteger(mockTests) || mockTests < 0) {
      Alert.alert('Invalid mock-test limit', 'Enter a whole number. Use 0 for unlimited.');
      return;
    }
    if (!exams.length) {
      Alert.alert('Select an exam', 'Choose at least one applicable exam.');
      return;
    }
    const features = planFeaturesText.split('\n').map((feature) => feature.trim()).filter(Boolean);
    const normalizedPlan: Plan = { ...editingPlan, exam: exams[0], exams, price: String(price), tagline: editingPlan.tagline?.trim() ?? '', mockTests, badge: editingPlan.badge ?? '', features };
    if (editingPlan.id < 0) {
      const id = Date.now();
      const dashboardPlan = { ...normalizedPlan, id };
      const adminPlan = { id: String(id), name: normalizedPlan.name.trim(), icon: 'star', price, period: normalizedPlan.duration === '1 Year' ? 'year' : normalizedPlan.duration === 'One time' ? 'one-time' : 'month', tagline: normalizedPlan.tagline, features, exams, active: normalizedPlan.active, badge: normalizedPlan.badge, mockTests };
      try {
        const raw = await AsyncStorage.getItem(ADMIN_PLANS_KEY);
        const currentPlans = raw ? JSON.parse(raw) : [];
        await AsyncStorage.setItem(ADMIN_PLANS_KEY, JSON.stringify([...(Array.isArray(currentPlans) ? currentPlans : []), adminPlan]));
      } catch {
        Alert.alert('Save failed', 'Could not sync the new plan with Subscription Management.');
        return;
      }
      setPlans((current) => [...current, dashboardPlan]);
    } else {
      const adminPlan = { id: String(normalizedPlan.id), name: normalizedPlan.name.trim(), icon: 'star', price, period: normalizedPlan.duration === '1 Year' ? 'year' : normalizedPlan.duration === 'One time' ? 'one-time' : 'month', tagline: normalizedPlan.tagline, features, exams, active: normalizedPlan.active, badge: normalizedPlan.badge, mockTests };
      try {
        const raw = await AsyncStorage.getItem(ADMIN_PLANS_KEY);
        const currentPlans: unknown = raw ? JSON.parse(raw) : [];
        const plansArray = Array.isArray(currentPlans) ? currentPlans : [];
        const exists = plansArray.some((item) => item && typeof item === 'object' && String((item as { id?: unknown }).id) === adminPlan.id);
        await AsyncStorage.setItem(ADMIN_PLANS_KEY, JSON.stringify(exists ? plansArray.map((item) => item && typeof item === 'object' && String((item as { id?: unknown }).id) === adminPlan.id ? adminPlan : item) : [...plansArray, adminPlan]));
      } catch {
        Alert.alert('Save failed', 'Could not sync this plan with Subscription Management.');
        return;
      }
      setPlans((current) => current.map((plan) => plan.id === editingPlan.id ? normalizedPlan : plan));
    }
    setBillingPickerOpen(false);
    setEditingPlan(null);
  };

  const togglePlan = async (plan: Plan, active: boolean) => {
    setPlans((current) => current.map((item) => item.id === plan.id ? { ...item, active } : item));
    try {
      const raw = await AsyncStorage.getItem(ADMIN_PLANS_KEY);
      const currentPlans: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(currentPlans)) await AsyncStorage.setItem(ADMIN_PLANS_KEY, JSON.stringify(currentPlans.map((item) => item && typeof item === 'object' && String((item as { id?: unknown }).id) === String(plan.id) ? { ...item, active } : item)));
    } catch { Alert.alert('Save failed', 'Could not sync plan availability with Subscription Management.'); }
  };

  const deletePlan = (plan: Plan) => Alert.alert('Delete plan?', `Remove ${plan.name}?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { setPlans((current) => current.filter((item) => item.id !== plan.id)); void AsyncStorage.getItem(ADMIN_PLANS_KEY).then((raw) => { const currentPlans: unknown = raw ? JSON.parse(raw) : []; if (Array.isArray(currentPlans)) return AsyncStorage.setItem(ADMIN_PLANS_KEY, JSON.stringify(currentPlans.filter((item) => !item || typeof item !== 'object' || String((item as { id?: unknown }).id) !== String(plan.id)))); }).catch(() => Alert.alert('Save failed', 'Could not sync the deleted plan with Subscription Management.')); } },
  ]);

  const savePolicy = () => {
    if (!policyDraft) return;
    if (policyDraft.freeExamEnabled && policyDraft.eligibleExams.length === 0) { Alert.alert('Select an exam', 'At least one exam must be eligible.'); return; }
    if (policyDraft.freeExamsPerStudent < 1 || policyDraft.freeExamsPerStudent > 10) { Alert.alert('Invalid limit', 'Free exam limit must be between 1 and 10.'); return; }
    setPolicy(policyDraft);
    AsyncStorage.setItem('examportal_free_exam_policy', JSON.stringify(policyDraft.freeExamsPerStudent)).catch(() => Alert.alert('Save failed', 'Could not sync the free exam limit with Subscription Management.'));
    setPolicyDraft(null);
  };

  return <ScrollView style={[layout.screen, adminDashboardTheme.screen]} contentContainerStyle={styles.content}>
    <View style={[styles.headingRow, isWide && styles.headingRowWide]}><View style={styles.headingCopy}><Text style={layout.title}>Dashboard</Text><Text style={layout.subtitle}>Welcome back, Admin! Here's what's happening with your platform.</Text></View><TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}><Text style={styles.dateLabel}>{selectedDate.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }).replaceAll('/', '-')}</Text><Ionicons name="calendar-outline" size={18} color={COLORS.heading} /></TouchableOpacity></View>
    {showDatePicker && <DateTimePicker value={selectedDate} mode="date" display="default" onChange={(_event, date) => { setShowDatePicker(false); if (date) setSelectedDate(date); }} />}

    <View style={[styles.metrics, isWide && styles.metricsWide]}>{ADMIN_DASHBOARD_METRICS.map((metric) => <AdminStatCard key={metric.label} wide={isWide} title={metric.label} value={metric.value} change={metric.change} icon={metric.icon} color={metric.color} />)}</View>

    <View style={[styles.overviewGrid, isWide && styles.overviewGridWide]}><View style={[layout.card, styles.panel, isWide && styles.policyPanelWide]}>
      <View style={styles.panelHeader}><Text style={layout.sectionTitle}>Exam Access Policy</Text><TouchableOpacity onPress={() => setPolicyDraft({ ...policy, eligibleExams: [...policy.eligibleExams] })} style={styles.outlineButton}><Ionicons name="settings-outline" size={16} color={COLORS.purple} /><Text style={styles.outlineText}>Manage Policy</Text></TouchableOpacity></View>
      <View style={styles.policyNotice}><Ionicons name="information-circle-outline" size={20} color={COLORS.blue} /><View style={styles.policyCopy}><Text style={styles.policyStrong}>{policy.active && policy.freeExamEnabled ? `Each new user gets ${policy.freeExamsPerStudent} free exam(s).` : 'Free exam access is currently disabled.'}</Text><Text style={styles.policyText}>{policy.requireSubscription ? 'Users must purchase a subscription to access additional exams.' : 'Subscription is not mandatory for additional exam access.'}</Text></View></View>
      <View style={[styles.policyStats, isWide && styles.policyStatsWide]}><PolicyStat wide={isWide} icon="document-text-outline" title="Free Exam Allowed" value={policy.active && policy.freeExamEnabled ? String(policy.freeExamsPerStudent) : '0'} note="Per New User" color={COLORS.purple} /><PolicyStat wide={isWide} icon="person-add-outline" title="Users Availing Free Exam" value="19,842" note="This Month" color={COLORS.green} /><PolicyStat wide={isWide} icon="trending-up-outline" title="Conversions to Paid" value="3,421" note="This Month (17.2%)" color={COLORS.orange} /></View>
    </View>

    <View style={[layout.card, styles.panel, isWide && styles.revenuePanelWide]}>
      <View style={styles.panelHeader}><Text style={layout.sectionTitle}>Revenue Overview</Text><PeriodPicker value={revenuePeriod} onChange={setRevenuePeriod} /></View>
      <View style={[styles.revenueLayout, isWide && styles.revenueLayoutWide]}><View style={styles.donut}><Svg width={isWide ? 150 : 132} height={isWide ? 150 : 132} viewBox="0 0 100 100"><Circle cx="50" cy="50" r="38" fill="none" stroke="#edf0f6" strokeWidth="13" />{revenue.map((item, index) => { const circumference = 2 * Math.PI * 38; const segment = (item.amount / revenueTotal) * circumference; const prior = revenue.slice(0, index).reduce((sum, previous) => sum + previous.amount, 0); return <Circle key={item.exam} cx="50" cy="50" r="38" fill="none" stroke={item.color} strokeWidth="13" strokeDasharray={`${segment} ${circumference - segment}`} strokeDashoffset={-(prior / revenueTotal) * circumference} rotation="-90" origin="50, 50" />; })}</Svg><View style={styles.donutCenter}><Text style={styles.donutCaption}>TOTAL REVENUE</Text><Text style={styles.donutValue}>{money(revenueTotal)}</Text></View></View><View style={[styles.revenueLegend, isWide && styles.revenueLegendWide]}>{revenue.map((item) => <View key={item.exam} style={styles.legendRow}><View style={[styles.legendDot, { backgroundColor: item.color }]} /><View style={styles.legendText}><Text style={styles.legendTitle}>{item.title}</Text><Text style={styles.legendAmount}>{money(item.amount)}</Text></View><Text style={styles.legendPercent}>{((item.amount / revenueTotal) * 100).toFixed(1)}%</Text></View>)}</View></View>
    </View></View>

    <View style={[styles.subscriptionGrid, isWide && styles.subscriptionGridWide]}><View style={[layout.card, styles.panel, isWide && styles.plansPanelWide]}>
      <View style={styles.panelHeader}><Text style={layout.sectionTitle}>Exam Subscription Plans</Text><TouchableOpacity style={layout.button} onPress={() => openPlanEditor()}><Ionicons name="add" size={17} color={COLORS.white} /><Text style={layout.buttonText}>Add Plan</Text></TouchableOpacity></View>
      {plans.slice(0, showAllPlans ? plans.length : 7).map((plan) => <View key={plan.id} style={styles.planRow}><View style={[styles.examBadge, { backgroundColor: examColor(plan.exam) }]}><Text style={styles.examBadgeText}>{plan.exam}</Text></View><View style={styles.planCopy}><Text style={styles.planName}>{plan.name}</Text><Text style={styles.planMeta}>{plan.duration} · ₹{Number(plan.price).toLocaleString('en-IN')}{plan.tagline ? ` · ${plan.tagline}` : ''}</Text></View><Switch value={plan.active} onValueChange={(active) => void togglePlan(plan, active)} trackColor={{ false: '#d9deea', true: '#b9f0df' }} thumbColor={plan.active ? COLORS.green : '#fff'} /><TouchableOpacity accessibilityLabel={`Edit ${plan.name}`} onPress={() => openPlanEditor(plan)} style={styles.rowAction}><Ionicons name="create-outline" size={19} color={COLORS.darkGray} /></TouchableOpacity><TouchableOpacity accessibilityLabel={`Delete ${plan.name}`} onPress={() => deletePlan(plan)} style={styles.rowAction}><Ionicons name="trash-outline" size={18} color={COLORS.red} /></TouchableOpacity></View>)}
      {plans.length > 7 && <TouchableOpacity onPress={() => setShowAllPlans((show) => !show)} style={styles.viewAll}><Text style={styles.viewAllText}>{showAllPlans ? 'Show Less' : 'View All Plans'}</Text></TouchableOpacity>}
    </View>

    <View style={[layout.card, styles.panel, isWide && styles.subscriptionSummaryWide]}><View style={styles.panelHeader}><Text style={layout.sectionTitle}>Subscription Summary</Text><PeriodPicker value={period} onChange={setPeriod} /></View>{subscriptions.map((item) => <View key={item.exam} style={styles.subscriptionRow}><View style={[styles.examBadge, { backgroundColor: examColor(item.exam) }]}><Text style={styles.examBadgeText}>{item.exam}</Text></View><View style={styles.planCopy}><Text style={styles.planName}>{item.exam} Subscriptions</Text><Text style={styles.subscriptionCount}>{item.subscribers} Subscribers</Text></View><View style={styles.revenueCopy}><Text style={styles.planName}>{item.revenue}</Text><Text style={styles.subscriptionCount}>Revenue</Text></View></View>)}</View></View>

    <View style={[layout.card, styles.panel]}><View style={styles.panelHeader}><Text style={layout.sectionTitle}>Recent Orders</Text><TouchableOpacity onPress={() => setShowAllOrders((show) => !show)}><Text style={styles.viewAllText}>{showAllOrders ? 'Show recent ↑' : 'View all →'}</Text></TouchableOpacity></View>{DASHBOARD_ORDERS.slice(0, showAllOrders ? DASHBOARD_ORDERS.length : 3).map((order) => <AdminListItem key={order.id} title={order.user} subtitle={`${order.id} · ${order.exam} · ${order.plan}`} trailing={order.amount} badge="Paid" />)}</View>

    <View style={[layout.card, styles.panel]}><Text style={layout.sectionTitle}>Quick Actions</Text><View style={[styles.quickActions, isWide && styles.quickActionsWide]}>{QUICK_ACTIONS.map(([title, icon, route], index) => {
      const motion = quickActionMotion[index];
      const translateY = motion.entrance.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
      return <Animated.View key={route} style={[styles.quickActionMotion, isWide && styles.quickActionMotionWide, { opacity: motion.entrance, transform: [{ translateY }, { scale: motion.press }] }]}>
        <TouchableOpacity accessibilityRole="button" onPress={() => onNavigate?.(route as AdminPage)} onPressIn={() => Animated.spring(motion.press, { toValue: 0.965, speed: 35, bounciness: 2, useNativeDriver: true }).start()} onPressOut={() => Animated.spring(motion.press, { toValue: 1, speed: 25, bounciness: 5, useNativeDriver: true }).start()} activeOpacity={0.88} style={styles.quickAction}>
          <View style={styles.quickIcon}><Ionicons name={icon as React.ComponentProps<typeof Ionicons>['name']} size={19} color={COLORS.purple} /></View><Text style={styles.quickTitle}>{title}</Text><Ionicons name="chevron-forward" size={16} color={COLORS.muted} />
        </TouchableOpacity>
      </Animated.View>;
    })}</View></View>

    <Modal visible={!!editingPlan} transparent animationType="fade" onRequestClose={() => { setBillingPickerOpen(false); setEditingPlan(null); }}><View style={styles.modalLayer}><TouchableOpacity style={styles.scrim} activeOpacity={1} onPress={() => { setBillingPickerOpen(false); setEditingPlan(null); }} /><View style={styles.planModal}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.planModalContent}>
      <View style={styles.planModalHeader}><Text style={styles.planModalTitle}>{editingPlan?.id === -1 ? 'Add New Plan' : 'Edit Plan'}</Text><TouchableOpacity accessibilityLabel="Close plan form" onPress={() => { setBillingPickerOpen(false); setEditingPlan(null); }} style={styles.planModalClose}><Ionicons name="close" size={21} color={COLORS.heading}/></TouchableOpacity></View>
      <Text style={styles.planFieldLabel}>Plan Name *</Text><TextInput value={editingPlan?.name ?? ''} onChangeText={(name) => setEditingPlan((current) => current ? { ...current, name } : current)} placeholder="Enter plan name (e.g. Premium)" placeholderTextColor="#8993A6" style={styles.planInput}/>
      <View style={styles.planFormRow}><View style={styles.planFormHalf}><Text style={styles.planFieldLabel}>Price (₹)</Text><TextInput value={editingPlan?.price ?? '0'} onChangeText={(price) => setEditingPlan((current) => current ? { ...current, price } : current)} keyboardType="decimal-pad" placeholder="0" placeholderTextColor="#8993A6" style={styles.planInput}/></View><View style={styles.planFormHalf}><Text style={styles.planFieldLabel}>Billing</Text><TouchableOpacity accessibilityRole="button" accessibilityLabel="Choose billing period" accessibilityState={{ expanded: billingPickerOpen }} onPress={() => setBillingPickerOpen(true)} style={[styles.billingChoice, styles.billingSelector]}><Text style={styles.billingChoiceText}>{editingPlan?.duration === '1 Month' ? 'Per month' : editingPlan?.duration === '1 Year' ? 'Per year' : editingPlan?.duration === '6 Months' ? '6 months' : 'One time'}</Text><Ionicons name="chevron-down" size={16} color={COLORS.heading}/></TouchableOpacity></View></View>
      <Text style={styles.planFieldLabel}>Short description</Text><TextInput value={editingPlan?.tagline ?? ''} onChangeText={(tagline) => setEditingPlan((current) => current ? { ...current, tagline } : current)} placeholder="A short plan description" placeholderTextColor="#8993A6" style={styles.planInput}/>
      <Text style={styles.planFieldLabel}>Mock tests (0 = unlimited)</Text><TextInput value={String(editingPlan?.mockTests ?? 0)} onChangeText={(value) => setEditingPlan((current) => current ? { ...current, mockTests: Math.max(0, Number.parseInt(value || '0', 10) || 0) } : current)} keyboardType="number-pad" placeholder="0" style={styles.planInput}/>
      <Text style={styles.planFieldLabel}>Badge</Text><View style={styles.planChoices}>{([{ value: '', label: 'None' }, { value: 'popular', label: 'Most Popular' }, { value: 'value', label: 'Best Value' }] as const).map((badge) => <TouchableOpacity key={badge.value || 'none'} onPress={() => setEditingPlan((current) => current ? { ...current, badge: badge.value } : current)} style={[styles.planChoice, (editingPlan?.badge ?? '') === badge.value && styles.planChoiceActive]}><Text style={[styles.planChoiceText, (editingPlan?.badge ?? '') === badge.value && styles.planChoiceTextActive]}>{(editingPlan?.badge ?? '') === badge.value && '✓  '}{badge.label}</Text></TouchableOpacity>)}</View>
      <Text style={styles.planFieldLabel}>Features (one per line)</Text><TextInput value={planFeaturesText} onChangeText={setPlanFeaturesText} multiline textAlignVertical="top" placeholder={'Unlimited mock tests\nDetailed performance reports'} placeholderTextColor="#8993A6" style={[styles.planInput, styles.planFeaturesInput]}/>
      <Text style={styles.planFieldLabel}>Applicable Exams</Text><View style={styles.planChoices}>{EXAMS.map((exam) => { const selected = editingPlan?.exams?.includes(exam) ?? false; return <TouchableOpacity key={exam} onPress={() => setEditingPlan((current) => { if (!current) return current; const selectedExams = current.exams ?? [current.exam]; const nextExams = selected ? selectedExams.filter((item) => item !== exam) : [...selectedExams, exam]; return { ...current, exam: nextExams[0] ?? '', exams: nextExams }; })} style={[styles.planChoice, selected && styles.planChoiceActive]}><Text style={[styles.planChoiceText, selected && styles.planChoiceTextActive]}>{selected ? '✓  ' : ''}{exam}</Text></TouchableOpacity>; })}</View>
      <View style={styles.planActiveRow}><Switch value={editingPlan?.active ?? true} onValueChange={(active) => setEditingPlan((current) => current ? { ...current, active } : current)} trackColor={{ false: '#D9DEE9', true: '#6957FF' }} thumbColor={COLORS.white}/><Text style={styles.planActiveLabel}>{editingPlan?.active ? 'Active' : 'Inactive'}</Text></View>
      <View style={styles.planModalActions}><TouchableOpacity onPress={() => { setBillingPickerOpen(false); setEditingPlan(null); }} style={styles.planCancel}><Text style={styles.planCancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity onPress={savePlan} style={styles.planSave}><Text style={styles.planSaveText}>Save Plan</Text></TouchableOpacity></View>
    </ScrollView></View></View></Modal>

    <Modal visible={billingPickerOpen && !!editingPlan} transparent animationType="fade" onRequestClose={() => setBillingPickerOpen(false)}><TouchableOpacity activeOpacity={1} onPress={() => setBillingPickerOpen(false)} style={styles.billingModalBackdrop}><View style={styles.billingModal}><Text style={styles.billingModalTitle}>Billing period</Text>{DURATIONS.map((duration) => { const label = duration === '1 Month' ? 'Per month' : duration === '1 Year' ? 'Per year' : duration === '6 Months' ? '6 months' : 'One time'; const selected = editingPlan?.duration === duration; return <TouchableOpacity key={duration} onPress={() => { setEditingPlan((current) => current ? { ...current, duration } : current); setBillingPickerOpen(false); }} style={[styles.billingOption, selected && styles.billingOptionSelected]}><Text style={[styles.billingOptionText, selected && styles.billingOptionTextSelected]}>{label}</Text>{selected && <Ionicons name="checkmark" size={17} color={COLORS.purple}/>}</TouchableOpacity>; })}</View></TouchableOpacity></Modal>

    <Modal visible={!!policyDraft} transparent animationType="fade" onRequestClose={() => setPolicyDraft(null)}><View style={styles.modalLayer}><TouchableOpacity style={styles.scrim} activeOpacity={1} onPress={() => setPolicyDraft(null)} /><View style={styles.policyModal}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.policyModalContent}>
      <View style={styles.policyModalHeader}><View style={styles.policyModalHeading}><Text style={styles.policyModalTitle}>Manage Exam Access Policy</Text><Text style={styles.policyModalSubtitle}>Configure free exam access and subscription rules.</Text></View><TouchableOpacity accessibilityLabel="Close policy settings" onPress={() => setPolicyDraft(null)} style={styles.policyClose}><Ionicons name="close" size={20} color={COLORS.muted}/></TouchableOpacity></View>
      <PolicyToggle title="Policy Status" value={policyDraft?.active ?? false} enabledLabel="Active" disabledLabel="Inactive" onChange={(value) => setPolicyDraft((current) => current ? { ...current, active: value } : current)}/>
      <PolicyToggle title="Allow Free Exam Access" value={policyDraft?.freeExamEnabled ?? false} enabledLabel="Enabled" disabledLabel="Disabled" onChange={(value) => setPolicyDraft((current) => current ? { ...current, freeExamEnabled: value } : current)}/>
      {policyDraft?.freeExamEnabled && <View style={styles.policyFormGroup}><Text style={styles.policyFieldLabel}>Free Exams Per Student</Text><TextInput value={String(policyDraft?.freeExamsPerStudent ?? 1)} onChangeText={(value) => setPolicyDraft((current) => current ? { ...current, freeExamsPerStudent: Math.max(1, Math.min(10, Number(value) || 1)) } : current)} keyboardType="number-pad" style={styles.policyInput}/><Text style={styles.policyHint}>Number of free exams allowed for each student.</Text></View>}
      <View style={styles.policyFormGroup}><Text style={styles.policyFieldLabel}>Eligible Exams</Text><View style={styles.policyExamGrid}>{EXAMS.map((exam) => { const selected = policyDraft?.eligibleExams.includes(exam) ?? false; return <TouchableOpacity key={exam} disabled={!policyDraft?.freeExamEnabled} accessibilityRole="checkbox" accessibilityState={{ checked: selected, disabled: !policyDraft?.freeExamEnabled }} onPress={() => setPolicyDraft((current) => current ? { ...current, eligibleExams: selected ? current.eligibleExams.filter((item) => item !== exam) : [...current.eligibleExams, exam] } : current)} style={[styles.policyExamOption, isWide && styles.policyExamOptionWide, selected && styles.policyExamOptionSelected, !policyDraft?.freeExamEnabled && styles.policyExamOptionDisabled]}><View style={[styles.policyExamCheck, selected && styles.policyExamCheckSelected]}>{selected && <Ionicons name="checkmark" size={15} color={COLORS.white}/>}</View><Text style={[styles.policyExamText, selected && styles.policyExamTextSelected]}>{exam}</Text></TouchableOpacity>; })}</View><Text style={styles.policyHint}>Select exams eligible for free access.</Text></View>
      <PolicyToggle title="Require Subscription After Free Exam" value={policyDraft?.requireSubscription ?? false} enabledLabel="Required" disabledLabel="Not Required" onChange={(value) => setPolicyDraft((current) => current ? { ...current, requireSubscription: value } : current)}/>
      <PolicyToggle title="Payment Required For Paid Exams" value={policyDraft?.paymentRequired ?? false} enabledLabel="Enabled" disabledLabel="Disabled" onChange={(value) => setPolicyDraft((current) => current ? { ...current, paymentRequired: value } : current)}/>
      <View style={styles.policyModalActions}><TouchableOpacity onPress={() => setPolicyDraft(null)} style={styles.policyCancel}><Text style={styles.policyCancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity onPress={savePolicy} style={styles.policySave}><Text style={styles.policySaveText}>Save Changes</Text></TouchableOpacity></View>
    </ScrollView></View></View></Modal>
  </ScrollView>;
}

function examColor(exam: string) { return ({ JEE: '#e9efff', NEET: '#e5f7ef', CET: '#f0edff', FMGE: '#fff2df' } as Record<string, string>)[exam] ?? '#eef1f7'; }

function PeriodPicker({ value, onChange }: { value: DashboardPeriod; onChange: (period: DashboardPeriod) => void }) {
  const [open, setOpen] = useState(false);
  return <View><TouchableOpacity onPress={() => setOpen((current) => !current)} style={styles.periodButton}><Text style={styles.periodText}>{value}</Text><Ionicons name="chevron-down" size={14} color={COLORS.darkGray} /></TouchableOpacity>{open && <View style={styles.periodMenu}>{DASHBOARD_PERIODS.map((period) => <TouchableOpacity key={period} onPress={() => { onChange(period); setOpen(false); }} style={styles.periodOption}><Text style={[styles.periodOptionText, value === period && styles.periodOptionActive]}>{period}</Text></TouchableOpacity>)}</View>}</View>;
}

function PolicyStat({ icon, title, value, note, color, wide }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; value: string; note: string; color: string; wide: boolean }) {
  return <View style={[styles.policyStat, wide && styles.policyStatWide]}><View style={[styles.policyIcon, { backgroundColor: `${color}18` }]}><Ionicons name={icon} size={19} color={color} /></View><Text style={styles.policyStatTitle}>{title}</Text><Text style={[styles.policyStatValue, { color }]}>{value}</Text><Text style={styles.policyText}>{note}</Text></View>;
}

function PolicyToggle({ title, value, enabledLabel, disabledLabel, onChange }: { title: string; value: boolean; enabledLabel: string; disabledLabel: string; onChange: (value: boolean) => void }) {
  return <View style={styles.policyToggle}><Text style={styles.policyFieldLabel}>{title}</Text><View style={styles.policyToggleControl}><Switch value={value} onValueChange={onChange} trackColor={{ false: '#D9DEE9', true: '#08B995' }} thumbColor={COLORS.white} /><Text style={[styles.policyToggleState, value && styles.policyToggleStateActive]}>{value ? enabledLabel : disabledLabel}</Text></View></View>;
}


