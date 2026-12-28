import { adminDashboardScreenStyles as styles } from '../../theme/admin-dashboard';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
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

type Plan = { id: number; exam: string; name: string; duration: string; price: string; active: boolean };
type Policy = typeof DASHBOARD_DEFAULT_POLICY;
const PLAN_KEY = 'examportal_dashboard_mobile_plans_v2';
const POLICY_KEY = 'examportal_dashboard_exam_policy';
const EXAMS = ['JEE', 'NEET', 'CET', 'FMGE'];
const DURATIONS = ['1 Month', '6 Months', '1 Year', 'One time'];
const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

export default function AdminDashboardScreen({ onNavigate }: { onNavigate?: (page: AdminPage) => void }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(DASHBOARD_INITIAL_PLANS);
  const [loaded, setLoaded] = useState(false);
  const [policy, setPolicy] = useState<Policy>(DASHBOARD_DEFAULT_POLICY);
  const [period, setPeriod] = useState<DashboardPeriod>('This Month');
  const [revenuePeriod, setRevenuePeriod] = useState<DashboardPeriod>('This Month');
  const [showAllPlans, setShowAllPlans] = useState(false);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [policyDraft, setPolicyDraft] = useState<Policy | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([AsyncStorage.getItem(PLAN_KEY), AsyncStorage.getItem(POLICY_KEY)]).then(([savedPlans, savedPolicy]) => {
      if (!active) return;
      if (savedPlans) {
        try { const parsed: unknown = JSON.parse(savedPlans); if (Array.isArray(parsed) && parsed.every((item) => item && typeof item.id === 'number' && typeof item.name === 'string' && typeof item.exam === 'string')) setPlans(parsed as Plan[]); } catch { /* Keep default plans. */ }
      }
      if (savedPolicy) {
        try { const parsed = JSON.parse(savedPolicy) as Policy; if (parsed && Array.isArray(parsed.eligibleExams)) setPolicy(parsed); } catch { /* Keep default policy. */ }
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

  const savePlan = () => {
    if (!editingPlan) return;
    if (!editingPlan.name.trim() || !editingPlan.duration.trim() || !editingPlan.price.trim() || Number(editingPlan.price) < 0) {
      Alert.alert('Check plan details', 'Add a plan name, duration and valid price.');
      return;
    }
    setPlans((current) => editingPlan.id < 0
      ? [...current, { ...editingPlan, id: Date.now() }]
      : current.map((plan) => plan.id === editingPlan.id ? editingPlan : plan));
    setEditingPlan(null);
  };

  const deletePlan = (plan: Plan) => Alert.alert('Delete plan?', `Remove ${plan.name}?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => setPlans((current) => current.filter((item) => item.id !== plan.id)) },
  ]);

  const savePolicy = () => {
    if (!policyDraft) return;
    if (policyDraft.freeExamEnabled && policyDraft.eligibleExams.length === 0) { Alert.alert('Select an exam', 'At least one exam must be eligible.'); return; }
    if (policyDraft.freeExamsPerStudent < 1 || policyDraft.freeExamsPerStudent > 10) { Alert.alert('Invalid limit', 'Free exam limit must be between 1 and 10.'); return; }
    setPolicy(policyDraft);
    setPolicyDraft(null);
  };

  return <ScrollView style={[layout.screen, adminDashboardTheme.screen]} contentContainerStyle={styles.content}>
    <View style={styles.headingRow}><View style={styles.headingCopy}><Text style={layout.title}>Dashboard</Text><Text style={layout.subtitle}>Welcome back, Admin! Here's what's happening with your platform.</Text></View><TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}><Ionicons name="calendar-outline" size={18} color={COLORS.heading} /><Text style={styles.dateLabel}>{selectedDate.toLocaleDateString('en-IN')}</Text></TouchableOpacity></View>
    {showDatePicker && <DateTimePicker value={selectedDate} mode="date" display="default" onChange={(_event, date) => { setShowDatePicker(false); if (date) setSelectedDate(date); }} />}

    <View style={styles.metrics}>{ADMIN_DASHBOARD_METRICS.map((metric) => <AdminStatCard key={metric.label} title={metric.label} value={metric.value} change={metric.change} icon={metric.icon} color={metric.color} />)}</View>

    <View style={[layout.card, styles.panel]}>
      <View style={styles.panelHeader}><Text style={layout.sectionTitle}>Exam Access Policy</Text><TouchableOpacity onPress={() => setPolicyDraft({ ...policy, eligibleExams: [...policy.eligibleExams] })} style={styles.outlineButton}><Ionicons name="settings-outline" size={16} color={COLORS.purple} /><Text style={styles.outlineText}>Manage Policy</Text></TouchableOpacity></View>
      <View style={styles.policyNotice}><Ionicons name="information-circle-outline" size={20} color={COLORS.blue} /><View style={styles.policyCopy}><Text style={styles.policyStrong}>{policy.freeExamEnabled ? `Each new user gets ${policy.freeExamsPerStudent} free exam(s).` : 'Free exam access is currently disabled.'}</Text><Text style={styles.policyText}>{policy.requireSubscription ? 'Users must purchase a subscription to access additional exams.' : 'Subscription is not mandatory for additional exam access.'}</Text></View></View>
      <View style={styles.policyStats}><PolicyStat icon="document-text-outline" title="Free Exam Allowed" value={policy.freeExamEnabled ? String(policy.freeExamsPerStudent) : '0'} note="Per New User" color={COLORS.purple} /><PolicyStat icon="person-add-outline" title="Users Availing Free Exam" value="19,842" note="This Month" color={COLORS.green} /><PolicyStat icon="trending-up-outline" title="Conversions to Paid" value="3,421" note="This Month (17.2%)" color={COLORS.orange} /></View>
    </View>

    <View style={[layout.card, styles.panel]}>
      <View style={styles.panelHeader}><Text style={layout.sectionTitle}>Revenue Overview</Text><PeriodPicker value={revenuePeriod} onChange={setRevenuePeriod} /></View>
      <View style={styles.revenueLayout}><View style={styles.donut}><Svg width={118} height={118} viewBox="0 0 100 100"><Circle cx="50" cy="50" r="38" fill="none" stroke="#edf0f6" strokeWidth="13" />{revenue.map((item, index) => { const circumference = 2 * Math.PI * 38; const segment = (item.amount / revenueTotal) * circumference; const prior = revenue.slice(0, index).reduce((sum, previous) => sum + previous.amount, 0); return <Circle key={item.exam} cx="50" cy="50" r="38" fill="none" stroke={item.color} strokeWidth="13" strokeDasharray={`${segment} ${circumference - segment}`} strokeDashoffset={-(prior / revenueTotal) * circumference} rotation="-90" origin="50, 50" />; })}</Svg><View style={styles.donutCenter}><Text style={styles.donutCaption}>TOTAL</Text><Text style={styles.donutValue}>{money(revenueTotal)}</Text></View></View><View style={styles.revenueLegend}>{revenue.map((item) => <View key={item.exam} style={styles.legendRow}><View style={[styles.legendDot, { backgroundColor: item.color }]} /><View style={styles.legendText}><Text style={styles.legendTitle}>{item.title}</Text><Text style={styles.legendAmount}>{money(item.amount)}</Text></View><Text style={styles.legendPercent}>{((item.amount / revenueTotal) * 100).toFixed(1)}%</Text></View>)}</View></View>
    </View>

    <View style={[layout.card, styles.panel]}>
      <View style={styles.panelHeader}><Text style={layout.sectionTitle}>Exam Subscription Plans</Text><TouchableOpacity style={layout.button} onPress={() => setEditingPlan({ id: -1, exam: 'JEE', name: '', duration: '1 Month', price: '', active: true })}><Ionicons name="add" size={17} color={COLORS.white} /><Text style={layout.buttonText}>Add Plan</Text></TouchableOpacity></View>
      {plans.slice(0, showAllPlans ? plans.length : 7).map((plan) => <View key={plan.id} style={styles.planRow}><View style={[styles.examBadge, { backgroundColor: examColor(plan.exam) }]}><Text style={styles.examBadgeText}>{plan.exam}</Text></View><View style={styles.planCopy}><Text style={styles.planName}>{plan.name}</Text><Text style={styles.planMeta}>{plan.duration} · ₹{Number(plan.price).toLocaleString('en-IN')}</Text></View><Switch value={plan.active} onValueChange={(active) => setPlans((current) => current.map((item) => item.id === plan.id ? { ...item, active } : item))} trackColor={{ false: '#d9deea', true: '#b9f0df' }} thumbColor={plan.active ? COLORS.green : '#fff'} /><TouchableOpacity accessibilityLabel={`Edit ${plan.name}`} onPress={() => setEditingPlan({ ...plan })} style={styles.rowAction}><Ionicons name="create-outline" size={19} color={COLORS.darkGray} /></TouchableOpacity><TouchableOpacity accessibilityLabel={`Delete ${plan.name}`} onPress={() => deletePlan(plan)} style={styles.rowAction}><Ionicons name="trash-outline" size={18} color={COLORS.red} /></TouchableOpacity></View>)}
      {plans.length > 7 && <TouchableOpacity onPress={() => setShowAllPlans((show) => !show)} style={styles.viewAll}><Text style={styles.viewAllText}>{showAllPlans ? 'Show Less' : 'View All Plans'}</Text></TouchableOpacity>}
    </View>

    <View style={[layout.card, styles.panel]}><View style={styles.panelHeader}><Text style={layout.sectionTitle}>Subscription Summary</Text><PeriodPicker value={period} onChange={setPeriod} /></View>{subscriptions.map((item) => <View key={item.exam} style={styles.subscriptionRow}><View style={[styles.examBadge, { backgroundColor: examColor(item.exam) }]}><Text style={styles.examBadgeText}>{item.exam}</Text></View><View style={styles.planCopy}><Text style={styles.planName}>{item.exam} Subscriptions</Text><Text style={styles.subscriptionCount}>{item.subscribers} Subscribers</Text></View><View style={styles.revenueCopy}><Text style={styles.planName}>{item.revenue}</Text><Text style={styles.subscriptionCount}>Revenue</Text></View></View>)}</View>

    <View style={[layout.card, styles.panel]}><View style={styles.panelHeader}><Text style={layout.sectionTitle}>Recent Orders</Text><TouchableOpacity onPress={() => setShowAllOrders((show) => !show)}><Text style={styles.viewAllText}>{showAllOrders ? 'Show recent ↑' : 'View all →'}</Text></TouchableOpacity></View>{DASHBOARD_ORDERS.slice(0, showAllOrders ? DASHBOARD_ORDERS.length : 3).map((order) => <AdminListItem key={order.id} title={order.user} subtitle={`${order.id} · ${order.exam} · ${order.plan}`} trailing={order.amount} badge="Paid" />)}</View>

    <View style={[layout.card, styles.panel]}><Text style={layout.sectionTitle}>Quick Actions</Text><View style={styles.quickActions}>{[
      ['Add Exam', 'document-text-outline', 'exams'], ['Create Plan', 'add-circle-outline', 'subscriptions'], ['Manage Coupons', 'ticket-outline', 'coupons'], ['Send Notification', 'paper-plane-outline', 'notifications'], ['View Reports', 'bar-chart-outline', 'reports'],
    ].map(([title, icon, route]) => <TouchableOpacity key={route} onPress={() => onNavigate?.(route as AdminPage)} style={styles.quickAction}><View style={styles.quickIcon}><Ionicons name={icon as React.ComponentProps<typeof Ionicons>['name']} size={19} color={COLORS.purple} /></View><Text style={styles.quickTitle}>{title}</Text><Ionicons name="chevron-forward" size={16} color={COLORS.muted} /></TouchableOpacity>)}</View></View>

    <Modal visible={!!editingPlan} transparent animationType="fade" onRequestClose={() => setEditingPlan(null)}><View style={styles.modalLayer}><TouchableOpacity style={styles.scrim} activeOpacity={1} onPress={() => setEditingPlan(null)} /><View style={styles.modal}><Text style={layout.eyebrow}>{editingPlan?.id === -1 ? 'CREATE PLAN' : 'EDIT PLAN'}</Text><Text style={styles.modalTitle}>{editingPlan?.id === -1 ? 'New Subscription Plan' : 'Update Subscription Plan'}</Text><Text style={styles.fieldLabel}>Exam</Text><View style={styles.choiceRow}>{EXAMS.map((exam) => <TouchableOpacity key={exam} onPress={() => setEditingPlan((current) => current ? { ...current, exam } : current)} style={[styles.choice, editingPlan?.exam === exam && styles.choiceActive]}><Text style={[styles.choiceText, editingPlan?.exam === exam && styles.choiceTextActive]}>{exam}</Text></TouchableOpacity>)}</View><Text style={styles.fieldLabel}>Plan name</Text><TextInput value={editingPlan?.name ?? ''} onChangeText={(name) => setEditingPlan((current) => current ? { ...current, name } : current)} placeholder="Plan name" style={layout.input} /><Text style={styles.fieldLabel}>Duration</Text><View style={styles.choiceRow}>{DURATIONS.map((duration) => <TouchableOpacity key={duration} onPress={() => setEditingPlan((current) => current ? { ...current, duration } : current)} style={[styles.choice, editingPlan?.duration === duration && styles.choiceActive]}><Text style={[styles.choiceText, editingPlan?.duration === duration && styles.choiceTextActive]}>{duration}</Text></TouchableOpacity>)}</View><Text style={styles.fieldLabel}>Price (₹)</Text><TextInput value={editingPlan?.price ?? ''} onChangeText={(price) => setEditingPlan((current) => current ? { ...current, price } : current)} keyboardType="decimal-pad" placeholder="499" style={layout.input} /><View style={styles.modalActions}><TouchableOpacity onPress={() => setEditingPlan(null)} style={styles.cancel}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity onPress={savePlan} style={layout.button}><Text style={layout.buttonText}>Save Plan</Text></TouchableOpacity></View></View></View></Modal>

    <Modal visible={!!policyDraft} transparent animationType="slide" onRequestClose={() => setPolicyDraft(null)}><View style={styles.modalLayer}><TouchableOpacity style={styles.scrim} activeOpacity={1} onPress={() => setPolicyDraft(null)} /><View style={styles.modal}><Text style={layout.eyebrow}>EXAM ACCESS</Text><Text style={styles.modalTitle}>Manage Policy</Text><SettingSwitch title="Free exam access" value={policyDraft?.freeExamEnabled ?? false} onChange={(value) => setPolicyDraft((current) => current ? { ...current, freeExamEnabled: value } : current)} /><Text style={styles.fieldLabel}>Free exams per student (1–10)</Text><TextInput value={String(policyDraft?.freeExamsPerStudent ?? 1)} onChangeText={(value) => setPolicyDraft((current) => current ? { ...current, freeExamsPerStudent: Number(value) || 0 } : current)} keyboardType="number-pad" style={layout.input} /><Text style={styles.fieldLabel}>Eligible exams</Text><View style={styles.choiceRow}>{EXAMS.map((exam) => { const selected = policyDraft?.eligibleExams.includes(exam) ?? false; return <TouchableOpacity key={exam} onPress={() => setPolicyDraft((current) => current ? { ...current, eligibleExams: selected ? current.eligibleExams.filter((item) => item !== exam) : [...current.eligibleExams, exam] } : current)} style={[styles.choice, selected && styles.choiceActive]}><Text style={[styles.choiceText, selected && styles.choiceTextActive]}>{exam}</Text></TouchableOpacity>; })}</View><SettingSwitch title="Subscription required for additional exams" value={policyDraft?.requireSubscription ?? false} onChange={(value) => setPolicyDraft((current) => current ? { ...current, requireSubscription: value } : current)} /><SettingSwitch title="Payment required" value={policyDraft?.paymentRequired ?? false} onChange={(value) => setPolicyDraft((current) => current ? { ...current, paymentRequired: value } : current)} /><View style={styles.modalActions}><TouchableOpacity onPress={() => setPolicyDraft(null)} style={styles.cancel}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity onPress={savePolicy} style={layout.button}><Text style={layout.buttonText}>Save Policy</Text></TouchableOpacity></View></View></View></Modal>
  </ScrollView>;
}

function examColor(exam: string) { return ({ JEE: '#e9efff', NEET: '#e5f7ef', CET: '#f0edff', FMGE: '#fff2df' } as Record<string, string>)[exam] ?? '#eef1f7'; }

function PeriodPicker({ value, onChange }: { value: DashboardPeriod; onChange: (period: DashboardPeriod) => void }) {
  const [open, setOpen] = useState(false);
  return <View><TouchableOpacity onPress={() => setOpen((current) => !current)} style={styles.periodButton}><Text style={styles.periodText}>{value}</Text><Ionicons name="chevron-down" size={14} color={COLORS.darkGray} /></TouchableOpacity>{open && <View style={styles.periodMenu}>{DASHBOARD_PERIODS.map((period) => <TouchableOpacity key={period} onPress={() => { onChange(period); setOpen(false); }} style={styles.periodOption}><Text style={[styles.periodOptionText, value === period && styles.periodOptionActive]}>{period}</Text></TouchableOpacity>)}</View>}</View>;
}

function PolicyStat({ icon, title, value, note, color }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; value: string; note: string; color: string }) {
  return <View style={styles.policyStat}><View style={[styles.policyIcon, { backgroundColor: `${color}18` }]}><Ionicons name={icon} size={19} color={color} /></View><Text style={styles.policyStatTitle}>{title}</Text><Text style={[styles.policyStatValue, { color }]}>{value}</Text><Text style={styles.policyText}>{note}</Text></View>;
}

function SettingSwitch({ title, value, onChange }: { title: string; value: boolean; onChange: (value: boolean) => void }) {
  return <View style={styles.switchRow}><Text style={styles.switchTitle}>{title}</Text><Switch value={value} onValueChange={onChange} trackColor={{ false: '#d9deea', true: '#b9f0df' }} thumbColor={value ? COLORS.green : '#fff'} /></View>;
}


