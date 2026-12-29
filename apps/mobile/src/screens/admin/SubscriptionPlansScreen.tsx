import { adminSubscriptionScreenStyles as styles } from '../../theme/admin-subscription';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, Switch, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../theme/admin-colors';
import { adminLayout as layout } from '../../theme/admin-layout';
import { ADMIN_SUBSCRIPTION_BADGES, ADMIN_SUBSCRIPTION_EXAMS, ADMIN_SUBSCRIPTION_PLANS, ADMIN_SUBSCRIPTION_PERIODS, ADMIN_SUBSCRIPTION_SAMPLES, ADMIN_SUBSCRIPTION_PLAN_TONES, adminSubscriptionTheme as theme, normalizeAdminSubscriptions, type AdminPlan, type AdminSubscription } from '../../theme/admin-subscription';
import type { AdminPage } from '../../theme/admin-navigation';
import { useAdminStoredState } from './useAdminStoredState';

const PLANS_KEY = 'examportal_admin_plans';
const SUBSCRIPTIONS_KEY = 'examportal_admin_subscriptions';
const POLICY_KEY = 'examportal_free_exam_policy';
type PlanDraft = Omit<AdminPlan, 'id'>;
const blankPlan = (): PlanDraft => ({ name: '', icon: 'star', price: 0, period: 'month', tagline: '', features: [], exams: [...ADMIN_SUBSCRIPTION_EXAMS], active: true, badge: '', mockTests: 0 });
const formatPrice = (amount: number) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;
const formatDate = (date: string) => date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function SubscriptionPlansScreen({ onNavigate }: { onNavigate?: (page: AdminPage) => void }) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 620;
  const isWide = width >= 1050;
  const [plans, setPlans, plansReady] = useAdminStoredState<AdminPlan[]>(PLANS_KEY, ADMIN_SUBSCRIPTION_PLANS);
  const [subs, setSubs, subscriptionsReady] = useAdminStoredState<AdminSubscription[]>(SUBSCRIPTIONS_KEY, ADMIN_SUBSCRIPTION_SAMPLES);
  const safeSubs = useMemo(() => normalizeAdminSubscriptions(subs, ADMIN_SUBSCRIPTION_SAMPLES), [subs]);
  const [policy, setPolicy, policyReady] = useAdminStoredState<number>(POLICY_KEY, 1);
  const [policyText, setPolicyText] = useState('1');
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [recentDetails, setRecentDetails] = useState<AdminSubscription | null>(null);
  const defaultPlansChecked = useRef(false);
  const ready = plansReady && subscriptionsReady && policyReady;

  const activePlans = plans.filter((p) => p.active).length;
  const recent = useMemo(() => [...safeSubs].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, 3), [safeSubs]);
  const activeStudents = (planName: string) => safeSubs.filter((s) => s.status === 'Active' && s.plan === planName).length;
  useEffect(() => { if (subscriptionsReady && JSON.stringify(safeSubs) !== JSON.stringify(subs)) setSubs(safeSubs); }, [safeSubs, subs, subscriptionsReady, setSubs]);
  useEffect(() => {
    if (!plansReady || defaultPlansChecked.current) return;
    defaultPlansChecked.current = true;
    // Replace the old one-plan demo seed that shipped before the web-matched
    // subscription screen (CET / ₹299 / NA / 5 tests). Preserve all other
    // locally managed plans, including plans the admin has edited or added.
    const isLegacySinglePlanSeed = plans.length === 1 && (() => {
      const [plan] = plans;
      return plan.name?.trim().toLowerCase() === 'cet'
        && Number(plan.price) === 299
        && (plan.tagline?.trim().toLowerCase() === 'na' || Number(plan.mockTests) === 5);
    })();
    if (plans.length === 0 || isLegacySinglePlanSeed) setPlans(ADMIN_SUBSCRIPTION_PLANS);
  }, [plans, plansReady, setPlans]);
  useEffect(() => { if (policyReady) setPolicyText(String(policy)); }, [policy, policyReady]);
  const cheapestMonthly = Math.min(...plans.filter((p) => p.period === 'month' && p.price > 0).map((p) => p.price), Infinity);
  const savingsFor = (p: AdminPlan) => p.period === 'year' && Number.isFinite(cheapestMonthly) ? Math.max(0, Math.round((1 - p.price / (cheapestMonthly * 12)) * 100)) : 0;

  const openNew = () => { setEditingId(null); setDraft(blankPlan()); setFeaturesText(''); };
  const openEdit = (plan: AdminPlan) => {
    const { id: _id, ...values } = plan;
    setEditingId(plan.id); setDraft(values); setFeaturesText(plan.features.join('\n'));
  };
  const savePlan = () => {
    if (!draft) return;
    if (!draft.name.trim()) { Alert.alert('Plan name required', 'Enter a name for this subscription plan.'); return; }
    if (!Number.isFinite(draft.price) || draft.price < 0) { Alert.alert('Invalid price', 'Enter a valid price of zero or more.'); return; }
    if (!Number.isInteger(draft.mockTests) || draft.mockTests < 0) { Alert.alert('Invalid test limit', 'Mock tests must be a whole number. Use 0 for unlimited.'); return; }
    if (draft.exams.length === 0) { Alert.alert('Select an exam', 'Choose at least one applicable exam.'); return; }
    const saved: AdminPlan = { ...draft, id: editingId ?? `plan-${Date.now()}`, name: draft.name.trim(), tagline: draft.tagline.trim(), features: featuresText.split('\n').map((line) => line.trim()).filter(Boolean) };
    setSaving(true);
    setPlans((all) => editingId ? all.map((plan) => plan.id === editingId ? saved : plan) : [...all, saved]);
    setDraft(null); setEditingId(null); setSaving(false);
  };
  const togglePlan = (plan: AdminPlan) => setPlans((all) => all.map((item) => item.id === plan.id ? { ...item, active: !item.active } : item));
  const deletePlan = (plan: AdminPlan) => {
    const count = activeStudents(plan.name);
    Alert.alert('Delete plan?', count ? `${count} active student subscription(s) use ${plan.name}. Delete the plan anyway?` : `Remove ${plan.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setPlans((all) => all.filter((item) => item.id !== plan.id)) },
    ]);
  };
  const updateSubscriptionStatus = (sub: AdminSubscription) => {
    const next: AdminSubscription['status'] = sub.status === 'Cancelled' ? 'Active' : 'Cancelled';
    setSubs((all) => normalizeAdminSubscriptions(all, ADMIN_SUBSCRIPTION_SAMPLES).map((item) => item.id === sub.id ? { ...item, status: next } : item));
    setRecentDetails(null);
  };
  const savePolicy = () => {
    const value = Number(policyText);
    if (policyText.trim() === '' || !Number.isInteger(value) || value < 0) { Alert.alert('Invalid policy', 'Enter a whole number of free exams, 0 or more.'); return; }
    setPolicy(value); Alert.alert('Policy saved', 'Free exam limit has been updated on this device.');
  };
  const setDraftField = <K extends keyof PlanDraft>(key: K, value: PlanDraft[K]) => setDraft((current) => current ? { ...current, [key]: value } : current);
  const toggleExam = (exam: string) => setDraft((current) => current ? { ...current, exams: current.exams.includes(exam) ? current.exams.filter((item) => item !== exam) : [...current.exams, exam] } : current);

  if (!ready) return <View style={[layout.screen, styles.loading]}><ActivityIndicator color={COLORS.purple}/><Text style={layout.muted}>Loading subscription settings…</Text></View>;
  return <View style={layout.screen}><ScrollView contentContainerStyle={[layout.content, theme.page]} keyboardShouldPersistTaps="handled">
    <LinearGradient colors={['#101D42', '#4033A8', '#6957FF']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={theme.hero}>
      <View style={theme.heroCopy}><Text style={theme.heroTitle}>Subscription Management</Text><Text style={theme.heroSubtitle}>Manage Plans, Pricing and student access</Text></View>
    </LinearGradient>
    <View style={[theme.stats, isWide && theme.statsWide]}>
      <Stat wide={isWide} label="Total Plans" value={String(plans.length)} icon="layers-outline" color={COLORS.purple}/><Stat wide={isWide} label="Total Subscribers" value="1,249" icon="people-outline" color={COLORS.green}/><Stat wide={isWide} label="Monthly Revenue" value={formatPrice(485000)} icon="wallet-outline" color={COLORS.orange}/><Stat wide={isWide} label="Active Plans" value={String(activePlans)} icon="checkmark-circle-outline" color={COLORS.blue}/>
    </View>
    <View style={[layout.card, theme.section, isWide && theme.plansPanelWide]}><View style={theme.sectionHead}><Text style={layout.sectionTitle}>Subscription Plans</Text><TouchableOpacity onPress={openNew} style={[layout.button, theme.addPlanButton]}><Ionicons name="add" size={17} color={COLORS.white}/><Text style={layout.buttonText}>Add New plan</Text></TouchableOpacity></View>
      {plans.length === 0 ? <View style={styles.empty}><Ionicons name="card-outline" size={27} color={COLORS.muted}/><Text style={styles.emptyTitle}>No plans yet</Text><Text style={layout.muted}>Add your first plan to offer it to students.</Text></View> : <View style={[theme.planGrid, isTablet && theme.planGridTablet, isWide && theme.planGridWide]}>{plans.map((plan, index) => <LinearGradient key={plan.id} colors={ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].gradient} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={[theme.planCard, plan.badge && theme.planCardBadged, isTablet && theme.planCardTablet, isWide && theme.planCardWide, { borderColor: ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].borderColor, borderTopColor: ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].borderTopColor }]}>
        {!!plan.badge && <Text style={[styles.ribbon, theme.ribbonPosition, plan.badge === 'value' && theme.ribbonValue]}>{plan.badge === 'popular' ? '🔥  Most Popular' : '✨  Best Value'}</Text>}
        <View style={theme.planHead}><View style={[styles.planIcon, { backgroundColor: ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].borderTopColor }]}><Ionicons name={plan.icon === 'crown' ? 'trophy-outline' : plan.icon === 'gem' ? 'diamond-outline' : plan.icon === 'calendar' ? 'calendar-outline' : 'star-outline'} size={20} color={COLORS.white}/></View><View style={theme.planCopy}><Text style={theme.planName}>{plan.name}</Text><Text style={theme.planPrice}>{formatPrice(plan.price)}{plan.period !== 'one-time' && <Text style={[styles.period, { color: ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].borderTopColor }]}>/{plan.period}</Text>}</Text>{!!plan.tagline && <Text style={[theme.planTagline, { color: ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].borderTopColor }]}>{plan.tagline}</Text>}</View><View style={[styles.status, theme.statusPosition, plan.active ? styles.statusOn : styles.statusOff]}><Text style={[styles.statusText, plan.active ? styles.statusTextOn : styles.statusTextOff]}>{plan.active ? 'Active' : 'Inactive'}</Text></View></View>
        <Text style={[theme.studentCountText, { color: ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].borderTopColor }]}>{activeStudents(plan.name)} active student{activeStudents(plan.name) === 1 ? '' : 's'}</Text>{savingsFor(plan) > 0 && <Text style={theme.savingsChip}>Save {savingsFor(plan)}% vs monthly</Text>}
        <View style={[styles.limitRow, theme.limitBox]}><View style={theme.limitLabelRow}><Ionicons name="document-text-outline" size={13} color={ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].borderTopColor}/><Text style={[styles.limitText, { color: ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].borderTopColor }]}>Mock tests</Text></View><Text style={styles.limitValue}>{plan.mockTests > 0 ? plan.mockTests : 'Unlimited'}</Text></View>
        {!!plan.features.length && <View style={styles.features}>{plan.features.map((feature) => <View key={feature} style={styles.feature}><Ionicons name="checkmark" size={15} color={ADMIN_SUBSCRIPTION_PLAN_TONES[index % ADMIN_SUBSCRIPTION_PLAN_TONES.length].borderTopColor}/><Text style={styles.featureText}>{feature}</Text></View>)}</View>}
        <Text style={styles.applies}>APPLICABLE EXAMS</Text><View style={theme.pillRow}>{plan.exams.map((exam) => <Text key={exam} style={theme.pill}>{exam}</Text>)}</View>
        <View style={theme.toolbar}><TouchableOpacity onPress={() => openEdit(plan)} style={[styles.action, theme.actionHalf, theme.editAction]}><Ionicons name="create-outline" size={14} color={COLORS.white}/><Text style={[styles.actionText, theme.editActionText]}>Edit Plan</Text></TouchableOpacity><TouchableOpacity onPress={() => togglePlan(plan)} style={[styles.action, theme.actionHalf]}><Ionicons name={plan.active ? 'power-outline' : 'checkmark-circle-outline'} size={14} color={COLORS.darkGray}/><Text style={styles.actionText}>{plan.active ? 'Deactivate' : 'Activate'}</Text></TouchableOpacity><TouchableOpacity onPress={() => deletePlan(plan)} style={[styles.action, theme.actionFull]}><Ionicons name="trash-outline" size={14} color={COLORS.red}/><Text style={[styles.actionText, { color: COLORS.red }]}>Delete Plan</Text></TouchableOpacity></View>
      </LinearGradient>)}</View>}
    </View>
    <View style={[theme.bottomGrid, isWide && theme.bottomGridWide]}>
      <View style={[layout.card, theme.section, theme.recentSection, isWide && theme.recentSectionWide]}>
        <View style={theme.sectionHead}><Text style={layout.sectionTitle}>Recent Subscriptions</Text><TouchableOpacity onPress={() => onNavigate?.('allSubscriptions')} style={styles.viewAll}><Text style={styles.viewAllText}>View all</Text><Ionicons name="arrow-forward" size={15} color={COLORS.purple}/></TouchableOpacity></View>
        {isWide && <View style={theme.tableHeader}><Text style={[theme.tableLabel, theme.studentCell]}>Student</Text><Text style={[theme.tableLabel, theme.planCell]}>Plan</Text><Text style={[theme.tableLabel, theme.examCell]}>Exam</Text><Text style={[theme.tableLabel, theme.amountCell]}>Amount</Text><Text style={[theme.tableLabel, theme.dateCell]}>Start Date</Text><Text style={[theme.tableLabel, theme.statusCell]}>Status</Text><Text style={[theme.tableLabel, theme.actionCell]}>Action</Text></View>}
        {recent.map((sub) => isWide ? <View key={sub.id} style={theme.tableRow}>
          <TouchableOpacity onPress={() => setRecentDetails(sub)} style={[theme.rowCopy, theme.studentCell]}><Text numberOfLines={1} style={theme.rowTitle}>{sub.student}</Text></TouchableOpacity>
          <Text numberOfLines={1} style={[theme.tableValue, theme.planCell]}>{sub.plan}</Text>
          <Text style={[theme.tableValue, theme.examCell]}>{sub.exam}</Text>
          <Text style={[theme.tableValue, theme.amountCell]}>{formatPrice(sub.amount)}</Text>
          <Text numberOfLines={1} style={[theme.tableValue, theme.dateCell]}>{formatDate(sub.startDate).toUpperCase()}</Text>
          <View style={[theme.statusCell, theme.tableStatus]}><Text style={[styles.status, sub.status === 'Active' ? styles.statusOn : styles.statusOff, sub.status === 'Active' ? styles.statusTextOn : styles.statusTextOff, theme.tableStatusText]}>{sub.status}</Text></View>
          <TouchableOpacity accessibilityLabel={`View subscription for ${sub.student}`} onPress={() => setRecentDetails(sub)} style={theme.actionCell}><Ionicons name="ellipsis-vertical" size={16} color={COLORS.muted}/></TouchableOpacity>
        </View> : <TouchableOpacity key={sub.id} onPress={() => setRecentDetails(sub)} style={theme.listRow}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{sub.student.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</Text></View>
          <View style={theme.rowCopy}><Text style={theme.rowTitle}>{sub.student}</Text><Text style={theme.rowMeta}>{sub.plan} · {sub.exam} · {formatDate(sub.startDate)}</Text></View>
          <View style={theme.subRight}><Text style={styles.subAmount}>{formatPrice(sub.amount)}</Text><View style={[styles.status, sub.status === 'Active' ? styles.statusOn : styles.statusOff]}><Text style={[styles.statusText, sub.status === 'Active' ? styles.statusTextOn : styles.statusTextOff]}>{sub.status}</Text></View></View>
          <Ionicons name="chevron-forward" size={16} color={COLORS.muted}/>
        </TouchableOpacity>)}
      </View>
      <LinearGradient colors={['#ECE9FF', '#FFFFFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[layout.card, theme.section, theme.policySection, isWide && theme.policySectionWide]}>
        <View style={theme.sectionHead}><View style={styles.policyHeading}><Ionicons name="shield-checkmark-outline" size={19} color={COLORS.purple}/><Text style={layout.sectionTitle}>Free Exam Policy</Text></View></View>
        <Text style={layout.muted}>Free exams allowed per student</Text><TextInput value={policyText} onChangeText={setPolicyText} keyboardType="number-pad" style={[layout.input, styles.policyInput]} />
        <Text style={layout.muted}>Students can access {policy || 0} free exam(s) before subscribing.</Text>
        <TouchableOpacity onPress={savePolicy} style={theme.policyAction}><Ionicons name="settings-outline" size={15} color={COLORS.darkGray}/><Text style={styles.actionText}>Manage Policy</Text></TouchableOpacity>
      </LinearGradient>
    </View>
  </ScrollView>

  <Modal visible={!!draft} transparent animationType="slide" onRequestClose={() => setDraft(null)}><View style={theme.modalLayer}><TouchableOpacity style={theme.scrim} activeOpacity={1} onPress={() => setDraft(null)}/><View style={theme.modal}><ScrollView keyboardShouldPersistTaps="handled"><Text style={layout.eyebrow}>{editingId ? 'EDIT PLAN' : 'NEW SUBSCRIPTION PLAN'}</Text><Text style={theme.modalTitle}>{editingId ? `Edit ${draft?.name}` : 'Add New Plan'}</Text>
    <Field label="Plan name *" value={draft?.name ?? ''} onChangeText={(v) => setDraftField('name', v)} placeholder="e.g. Premium"/>
    <Field label="Price (INR)" value={String(draft?.price ?? '')} onChangeText={(v) => setDraftField('price', Number(v))} keyboardType="decimal-pad" placeholder="0"/>
    <Text style={theme.label}>Billing period</Text><View style={theme.choiceRow}>{ADMIN_SUBSCRIPTION_PERIODS.map((item) => <Choice key={item.value} label={item.label} active={draft?.period === item.value} onPress={() => setDraftField('period', item.value)}/>)}</View>
    <Field label="Tagline" value={draft?.tagline ?? ''} onChangeText={(v) => setDraftField('tagline', v)} placeholder="Short plan description"/>
    <Field label="Mock tests (0 = unlimited)" value={String(draft?.mockTests ?? 0)} onChangeText={(v) => setDraftField('mockTests', Math.max(0, Number.parseInt(v || '0', 10) || 0))} keyboardType="number-pad" placeholder="0"/>
    <Text style={theme.label}>Applicable exams</Text><View style={theme.choiceRow}>{ADMIN_SUBSCRIPTION_EXAMS.map((exam) => <Choice key={exam} label={exam} active={Boolean(draft?.exams.includes(exam))} onPress={() => toggleExam(exam)}/>)}</View>
    <Text style={theme.label}>Plan badge</Text><View style={theme.choiceRow}>{ADMIN_SUBSCRIPTION_BADGES.map((badge) => <Choice key={badge.value || 'none'} label={badge.label} active={draft?.badge === badge.value} onPress={() => setDraftField('badge', badge.value)}/>)}</View>
    <Text style={theme.label}>Features (one per line)</Text><TextInput value={featuresText} onChangeText={setFeaturesText} multiline placeholder="Unlimited mock tests\nDetailed performance reports" style={[layout.input, theme.multiline]}/>
    <View style={styles.activeRow}><Text style={styles.actionText}>Plan available to students</Text><Switch value={draft?.active ?? true} onValueChange={(value) => setDraftField('active', value)} trackColor={{ false: COLORS.border, true: '#BDB4FF' }} thumbColor={draft?.active ? COLORS.purple : COLORS.white}/></View>
    <View style={theme.modalActions}><TouchableOpacity onPress={() => setDraft(null)} style={theme.cancel}><Text style={theme.cancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity disabled={saving} onPress={savePlan} style={[layout.button, saving && styles.disabled]}><Text style={layout.buttonText}>{saving ? 'Saving…' : 'Save plan'}</Text></TouchableOpacity></View>
  </ScrollView></View></View></Modal>
  <Modal visible={!!recentDetails} transparent animationType="fade" onRequestClose={() => setRecentDetails(null)}><View style={theme.modalLayer}><TouchableOpacity style={theme.scrim} onPress={() => setRecentDetails(null)}/>{recentDetails && <View style={theme.modal}><Text style={layout.eyebrow}>SUBSCRIPTION RECORD</Text><Text style={theme.modalTitle}>{recentDetails.student}</Text><Text style={layout.subtitle}>{recentDetails.plan} · {recentDetails.exam}</Text><Text style={styles.detailLine}>Started {formatDate(recentDetails.startDate)} · {formatPrice(recentDetails.amount)}</Text><Text style={styles.detailLine}>Status: {recentDetails.status}</Text><View style={theme.modalActions}><TouchableOpacity onPress={() => updateSubscriptionStatus(recentDetails)} style={styles.action}><Text style={styles.actionText}>{recentDetails.status === 'Cancelled' ? 'Reactivate' : 'Cancel subscription'}</Text></TouchableOpacity><TouchableOpacity onPress={() => setRecentDetails(null)} style={theme.cancel}><Text style={theme.cancelText}>Close</Text></TouchableOpacity></View></View>}</View></Modal>
  </View>;
}

function Stat({ label, value, icon, color, wide }: { label: string; value: string; icon: React.ComponentProps<typeof Ionicons>['name']; color: string; wide: boolean }) {
  const gradient: [string, string] = color === COLORS.green ? ['#DDF7EF', '#F2FCF8'] : color === COLORS.orange ? ['#FFEFD6', '#FFF9EE'] : color === COLORS.blue ? ['#DCEEFF', '#F1F8FF'] : ['#ECE9FF', '#F8F6FF'];
  return <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[layout.card, theme.stat, wide && theme.statWide, { borderColor: `${color}38`, overflow: 'hidden' }]}><View style={[theme.statDecoration, { backgroundColor: `${color}30` }]}/><View style={[styles.statIcon, { backgroundColor: COLORS.white }]}><Ionicons name={icon} size={19} color={color}/></View><View style={theme.statCopy}><Text style={[styles.statLabel, { color }]}>{label}</Text><Text style={styles.statValue}>{value}</Text></View></LinearGradient>;
}
function Field({ label, value, onChangeText, placeholder, keyboardType }: { label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; keyboardType?: 'default' | 'decimal-pad' | 'number-pad' }) { return <><Text style={theme.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} keyboardType={keyboardType} style={layout.input}/></>; }
function Choice({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) { return <TouchableOpacity onPress={onPress} style={[theme.choice, active && theme.choiceActive]}><Text style={[theme.choiceText, active && theme.choiceTextActive]}>{label}</Text></TouchableOpacity>; }


