import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Users, CreditCard, IndianRupee, ShoppingBag } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';

const COLORS = {
  primary: '#6957FF',
  navy: '#101D42',
  white: '#FFFFFF',
  background: '#F7F8FF',
  heading: '#102344',
  gray: '#6B7280',
  lightGray: '#E7EAF1',
  green: '#00B894',
  orange: '#FFAA24',
  blue: '#1685FF',
};

type Exam = 'JEE' | 'NEET' | 'CET' | 'FMGE';
type Period = 'Today' | 'Weekly' | 'This Month' | '6 Months' | '1 Year';

type Plan = {
  id: number;
  exam: Exam;
  name: string;
  duration: string;
  price: string;
  active: boolean;
};

type RevenueSegment = {
  exam: Exam;
  title: string;
  value: string;
  amount: number;
  color: string;
};

type SubscriptionItem = {
  exam: Exam;
  subscribers: string;
  revenue: string;
  graph: number[];
};

const exams: Exam[] = ['JEE', 'NEET', 'CET', 'FMGE'];
const periods: Period[] = ['Today', 'Weekly', 'This Month', '6 Months', '1 Year'];

const stats = [
  { title: 'Total Users', value: '24,560', change: '+12.5%', color: '#6957FF', bg: '#EFEDFF', icon: Users },
  { title: 'Paid Subscriptions', value: '6,782', change: '+18.3%', color: '#00B894', bg: '#E5F9F3', icon: CreditCard },
  { title: 'Total Revenue', value: '₹12,45,780', change: '+22.7%', color: '#FFAA24', bg: '#FFF3DE', icon: IndianRupee },
  { title: 'Total Orders', value: '8,961', change: '+16.4%', color: '#1685FF', bg: '#E6F2FF', icon: ShoppingBag },
];

const initialPlans: Plan[] = [
  { id: 1, exam: 'JEE', name: 'JEE Monthly', duration: '1 Month', price: '499', active: true },
  { id: 2, exam: 'JEE', name: 'JEE 6 Months', duration: '6 Months', price: '2499', active: false },
  { id: 3, exam: 'JEE', name: 'JEE 1 Year', duration: '12 Months', price: '3999', active: true },
  { id: 4, exam: 'NEET', name: 'NEET Monthly', duration: '1 Month', price: '499', active: false },
  { id: 5, exam: 'NEET', name: 'NEET 6 Months', duration: '6 Months', price: '2299', active: true },
  { id: 6, exam: 'NEET', name: 'NEET 1 Year', duration: '12 Months', price: '3699', active: true },
  { id: 7, exam: 'CET', name: 'CET Monthly', duration: '1 Month', price: '399', active: true },
  { id: 8, exam: 'CET', name: 'CET 6 Months', duration: '6 Months', price: '1899', active: true },
  { id: 9, exam: 'CET', name: 'CET 1 Year', duration: '12 Months', price: '2999', active: true },
  { id: 10, exam: 'FMGE', name: 'FMGE Monthly', duration: '1 Month', price: '499', active: true },
  { id: 11, exam: 'FMGE', name: 'FMGE 6 Months', duration: '6 Months', price: '2499', active: true },
  { id: 12, exam: 'FMGE', name: 'FMGE 1 Year', duration: '12 Months', price: '3999', active: true },
];

const examColors: Record<Exam, { color: string; bg: string }> = {
  JEE: { color: '#1685FF', bg: '#E6F2FF' },
  NEET: { color: '#00B894', bg: '#E5F9F3' },
  CET: { color: '#6957FF', bg: '#EFEDFF' },
  FMGE: { color: '#FF8A00', bg: '#FFF3DE' },
};

const subscriptionData: Record<Period, SubscriptionItem[]> = {
  Today: [
    { exam: 'JEE', subscribers: '125', revenue: '₹28,500', graph: [25, 35, 42, 50, 65, 78] },
    { exam: 'NEET', subscribers: '98', revenue: '₹19,600', graph: [20, 32, 40, 48, 60, 72] },
    { exam: 'CET', subscribers: '65', revenue: '₹9,750', graph: [18, 28, 38, 45, 55, 68] },
    { exam: 'FMGE', subscribers: '42', revenue: '₹10,500', graph: [15, 25, 35, 45, 55, 65] },
  ],
  Weekly: [
    { exam: 'JEE', subscribers: '850', revenue: '₹1,95,000', graph: [30, 42, 55, 62, 75, 88] },
    { exam: 'NEET', subscribers: '620', revenue: '₹1,24,000', graph: [25, 38, 48, 58, 68, 80] },
    { exam: 'CET', subscribers: '410', revenue: '₹61,500', graph: [20, 32, 42, 52, 62, 75] },
    { exam: 'FMGE', subscribers: '280', revenue: '₹70,000', graph: [22, 34, 44, 54, 65, 76] },
  ],
  'This Month': [
    { exam: 'JEE', subscribers: '3,254', revenue: '₹7,45,300', graph: [45, 62, 48, 78, 68, 88] },
    { exam: 'NEET', subscribers: '2,156', revenue: '₹3,25,600', graph: [35, 52, 42, 68, 58, 78] },
    { exam: 'CET', subscribers: '1,372', revenue: '₹1,74,880', graph: [28, 45, 35, 58, 48, 70] },
    { exam: 'FMGE', subscribers: '1,086', revenue: '₹2,15,400', graph: [25, 38, 32, 52, 45, 65] },
  ],
  '6 Months': [
    { exam: 'JEE', subscribers: '8,420', revenue: '₹18,45,300', graph: [30, 48, 42, 65, 58, 82] },
    { exam: 'NEET', subscribers: '6,180', revenue: '₹11,25,600', graph: [25, 40, 38, 58, 52, 72] },
    { exam: 'CET', subscribers: '4,320', revenue: '₹7,74,880', graph: [20, 35, 30, 52, 45, 65] },
    { exam: 'FMGE', subscribers: '3,240', revenue: '₹6,45,800', graph: [22, 35, 30, 48, 42, 60] },
  ],
  '1 Year': [
    { exam: 'JEE', subscribers: '15,840', revenue: '₹35,45,300', graph: [25, 40, 38, 58, 52, 70] },
    { exam: 'NEET', subscribers: '12,450', revenue: '₹24,25,600', graph: [20, 35, 32, 50, 45, 65] },
    { exam: 'CET', subscribers: '8,760', revenue: '₹15,74,880', graph: [18, 30, 28, 45, 40, 58] },
    { exam: 'FMGE', subscribers: '6,780', revenue: '₹13,25,600', graph: [20, 32, 28, 45, 40, 58] },
  ],
};

const revenueData: Record<Period, { total: string; segments: RevenueSegment[] }> = {
  Today: { total: '₹68,350', segments: [
    { exam: 'JEE', title: 'JEE Subscriptions', value: '₹28,500', amount: 28500, color: '#005FCC' },
    { exam: 'NEET', title: 'NEET Subscriptions', value: '₹19,600', amount: 19600, color: '#008F72' },
    { exam: 'CET', title: 'CET Subscriptions', value: '₹9,750', amount: 9750, color: '#7357FF' },
    { exam: 'FMGE', title: 'FMGE Subscriptions', value: '₹10,500', amount: 10500, color: '#FF8A00' },
  ] },
  Weekly: { total: '₹4,50,500', segments: [
    { exam: 'JEE', title: 'JEE Subscriptions', value: '₹1,95,000', amount: 195000, color: '#005FCC' },
    { exam: 'NEET', title: 'NEET Subscriptions', value: '₹1,24,000', amount: 124000, color: '#008F72' },
    { exam: 'CET', title: 'CET Subscriptions', value: '₹61,500', amount: 61500, color: '#7357FF' },
    { exam: 'FMGE', title: 'FMGE Subscriptions', value: '₹70,000', amount: 70000, color: '#FF8A00' },
  ] },
  'This Month': { total: '₹14,61,180', segments: [
    { exam: 'JEE', title: 'JEE Subscriptions', value: '₹7,45,300', amount: 745300, color: '#005FCC' },
    { exam: 'NEET', title: 'NEET Subscriptions', value: '₹3,25,600', amount: 325600, color: '#008F72' },
    { exam: 'CET', title: 'CET Subscriptions', value: '₹1,74,880', amount: 174880, color: '#7357FF' },
    { exam: 'FMGE', title: 'FMGE Subscriptions', value: '₹2,15,400', amount: 215400, color: '#FF8A00' },
  ] },
  '6 Months': { total: '₹43,91,580', segments: [
    { exam: 'JEE', title: 'JEE Subscriptions', value: '₹18,45,300', amount: 1845300, color: '#005FCC' },
    { exam: 'NEET', title: 'NEET Subscriptions', value: '₹11,25,600', amount: 1125600, color: '#008F72' },
    { exam: 'CET', title: 'CET Subscriptions', value: '₹7,74,880', amount: 774880, color: '#7357FF' },
    { exam: 'FMGE', title: 'FMGE Subscriptions', value: '₹6,45,800', amount: 645800, color: '#FF8A00' },
  ] },
  '1 Year': { total: '₹88,71,380', segments: [
    { exam: 'JEE', title: 'JEE Subscriptions', value: '₹35,45,300', amount: 3545300, color: '#005FCC' },
    { exam: 'NEET', title: 'NEET Subscriptions', value: '₹24,25,600', amount: 2425600, color: '#008F72' },
    { exam: 'CET', title: 'CET Subscriptions', value: '₹15,74,880', amount: 1574880, color: '#7357FF' },
    { exam: 'FMGE', title: 'FMGE Subscriptions', value: '₹13,25,600', amount: 1325600, color: '#FF8A00' },
  ] },
};

type PlanForm = Omit<Plan, 'id'>;

export default function Dashboard() {
  const [plans, setPlans] = useState<Plan[]>(initialPlans);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [subscriptionPeriod, setSubscriptionPeriod] = useState<Period>('This Month');
  const [revenuePeriod, setRevenuePeriod] = useState<Period>('This Month');
  const [periodMenu, setPeriodMenu] = useState<'revenue' | 'subscription' | null>(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);

  // Saved policy values
  const [policyStatus, setPolicyStatus] = useState(true);
  const [allowFreeExam, setAllowFreeExam] = useState(true);
  const [freeExamCount, setFreeExamCount] = useState('1');
  const [eligibleExams, setEligibleExams] = useState<Record<Exam, boolean>>({
    JEE: true, NEET: true, CET: true, FMGE: true,
  });
  const [requireSubscription, setRequireSubscription] = useState(true);
  const [paymentRequired, setPaymentRequired] = useState(true);

  // Temporary policy values: Cancel discards edits; Save applies them.
  const [tempPolicy, setTempPolicy] = useState({
    policyStatus: true,
    allowFreeExam: true,
    freeExamCount: '1',
    eligibleExams: { JEE: true, NEET: true, CET: true, FMGE: true } as Record<Exam, boolean>,
    requireSubscription: true,
    paymentRequired: true,
  });

  const [planForm, setPlanForm] = useState<PlanForm>({
    exam: 'JEE', name: '', duration: '1 Month', price: '', active: true,
  });

  const revenue = revenueData[revenuePeriod];
  const revenueTotal = revenue.segments.reduce((sum, item) => sum + item.amount, 0);

  const openPolicyModal = () => {
    setTempPolicy({
      policyStatus,
      allowFreeExam,
      freeExamCount,
      eligibleExams: { ...eligibleExams },
      requireSubscription,
      paymentRequired,
    });
    setShowPolicyModal(true);
  };

  const savePolicy = () => {
    if (tempPolicy.allowFreeExam && (!tempPolicy.freeExamCount || Number(tempPolicy.freeExamCount) < 1)) {
      Alert.alert('Invalid value', 'Please enter at least 1 free exam.');
      return;
    }
    if (tempPolicy.allowFreeExam && !Object.values(tempPolicy.eligibleExams).some(Boolean)) {
      Alert.alert('Select an exam', 'Please select at least one eligible exam.');
      return;
    }
    setPolicyStatus(tempPolicy.policyStatus);
    setAllowFreeExam(tempPolicy.allowFreeExam);
    setFreeExamCount(tempPolicy.freeExamCount);
    setEligibleExams(tempPolicy.eligibleExams);
    setRequireSubscription(tempPolicy.requireSubscription);
    setPaymentRequired(tempPolicy.paymentRequired);
    setShowPolicyModal(false);
    Alert.alert('Success', 'Exam Access Policy updated successfully.');
  };

  const openAddPlan = () => {
    setEditingPlan(null);
    setPlanForm({ exam: 'JEE', name: '', duration: '1 Month', price: '', active: true });
    setShowPlanModal(true);
  };

  const openEditPlan = (plan: Plan) => {
    setEditingPlan(plan);
    setPlanForm({ exam: plan.exam, name: plan.name, duration: plan.duration, price: plan.price, active: plan.active });
    setShowPlanModal(true);
  };

  const savePlan = () => {
    if (!planForm.name.trim() || !planForm.duration.trim() || !planForm.price.trim()) {
      Alert.alert('Missing details', 'Please fill Plan Name, Duration and Price.');
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(planForm.price.trim())) {
      Alert.alert('Invalid price', 'Enter price using numbers only.');
      return;
    }
    if (editingPlan) {
      setPlans(current => current.map(item => item.id === editingPlan.id ? { ...planForm, id: editingPlan.id } : item));
    } else {
      setPlans(current => [...current, { ...planForm, id: Date.now() }]);
    }
    setShowPlanModal(false);
  };

  const deletePlan = (plan: Plan) => {
    Alert.alert('Delete subscription plan', `Are you sure you want to delete "${plan.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setPlans(current => current.filter(item => item.id !== plan.id)) },
    ]);
  };

  const togglePlan = (id: number, value: boolean) => {
    setPlans(current => current.map(item => item.id === id ? { ...item, active: value } : item));
  };

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.pageHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Dashboard</Text>
            <Text style={styles.welcomeText}>Welcome back, Admin! Here's what's happening.</Text>
          </View>
          <View style={styles.todayButton}><Text style={styles.todayText}>Today</Text></View>
        </View>

        <View style={styles.statsContainer}>
          {stats.map(item => {
            const Icon = item.icon;
            return (
              <View key={item.title} style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: item.bg }]}>
                  <Icon size={23} color={item.color} strokeWidth={2.2} />
                </View>
                <Text style={styles.statTitle}>{item.title}</Text>
                <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>{item.value}</Text>
                <Text style={[styles.changeText, { color: item.color }]}>{item.change}</Text>
                <Text style={styles.compareText}>vs last week</Text>
              </View>
            );
          })}
        </View>

        {/* Exam Access Policy */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Exam Access Policy</Text>
              <Text style={styles.cardSubtitle}>Manage free exam access and subscription rules</Text>
            </View>
            <Pressable style={styles.smallActionButton} onPress={openPolicyModal}>
              <Text style={styles.smallActionText}>⚙ Manage</Text>
            </Pressable>
          </View>

          <View style={styles.infoBox}>
            <View style={styles.infoIconContainer}><Text style={styles.infoIcon}>i</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>Each new user gets access to one exam for FREE.</Text>
              <Text style={styles.infoDescription}>To access other exams, users must purchase a subscription.</Text>
            </View>
          </View>

          <View style={styles.policyRow}>
            <PolicyCard label="Free Exam" value={allowFreeExam ? freeExamCount : '0'} sub="Per New User" color="#6957FF" icon="📄" />
            <PolicyCard label="Free Exam Users" value="19,842" sub="This Month" color="#00B894" icon="👥" />
            <PolicyCard label="Paid Conversions" value="3,421" sub="17.2% This Month" color="#FFAA24" icon="📈" />
          </View>
        </View>

        {/* Revenue Overview */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Revenue Overview</Text>
            <PeriodSelector value={revenuePeriod} onPress={() => setPeriodMenu('revenue')} />
          </View>
          <View style={styles.revenueSummary}>
            <Text style={styles.revenueLabel}>Total Revenue</Text>
            <Text style={styles.revenueValue}>{revenue.total}</Text>
            <Text style={styles.revenueChange}>Revenue by exam</Text>
          </View>
          <View style={styles.donutArea}><RevenueDonut segments={revenue.segments} total={revenueTotal} /></View>
          {revenue.segments.map(item => (
            <View key={item.exam} style={styles.revenueRow}>
              <View style={[styles.revenueDot, { backgroundColor: item.color }]} />
              <View style={styles.revenueContent}>
                <Text style={styles.revenueTitle}>{item.title}</Text>
                <Text style={styles.revenueAmount}>{item.value}</Text>
              </View>
              <Text style={styles.percentage}>{((item.amount / revenueTotal) * 100).toFixed(1)}%</Text>
            </View>
          ))}
        </View>

        {/* Subscription Summary */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Subscription Summary</Text>
            <PeriodSelector value={subscriptionPeriod} onPress={() => setPeriodMenu('subscription')} />
          </View>
          {subscriptionData[subscriptionPeriod].map(item => (
            <View key={item.exam} style={styles.subscriptionRow}>
              <View style={[styles.examBadge, { backgroundColor: examColors[item.exam].bg }]}>
                <Text style={[styles.examBadgeText, { color: examColors[item.exam].color }]}>{item.exam}</Text>
              </View>
              <View style={styles.subscriptionContent}>
                <Text style={styles.subscriptionTitle}>{item.exam} Subscriptions</Text>
                <Text style={styles.subscriberCount}>{item.subscribers}</Text>
                <Text style={styles.smallText}>Subscribers</Text>
              </View>
              <View style={styles.subscriptionRight}>
                <Text style={styles.subscriptionRevenue}>{item.revenue}</Text>
                <Text style={styles.smallText}>Revenue</Text>
                <MiniGraph data={item.graph} color={examColors[item.exam].color} />
              </View>
            </View>
          ))}
        </View>

        {/* Subscription Plans */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Exam Subscription Plans</Text>
            <Pressable style={styles.smallActionButton} onPress={openAddPlan}>
              <Text style={styles.smallActionText}>＋ Add Plan</Text>
            </Pressable>
          </View>
          {plans.length === 0 ? <Text style={styles.emptyText}>No subscription plans available.</Text> : plans.map(plan => (
            <View key={plan.id} style={styles.planRow}>
              <View style={[styles.planExam, { backgroundColor: examColors[plan.exam].bg }]}>
                <Text style={[styles.planExamText, { color: examColors[plan.exam].color }]}>{plan.exam}</Text>
              </View>
              <View style={styles.planContent}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planDuration}>{plan.duration} · ₹{plan.price}</Text>
                <Text style={[styles.planStatus, { color: plan.active ? COLORS.green : COLORS.gray }]}>{plan.active ? 'Active' : 'Inactive'}</Text>
              </View>
              <View style={styles.planActions}>
                <Switch value={plan.active} onValueChange={value => togglePlan(plan.id, value)} trackColor={{ false: '#D5D9E2', true: '#A8EBDD' }} thumbColor={plan.active ? COLORS.green : '#FFFFFF'} />
                <View style={styles.actionButtonsRow}>
                  <Pressable onPress={() => openEditPlan(plan)} style={styles.editButton}><Text style={styles.editText}>Edit</Text></Pressable>
                  <Pressable onPress={() => deletePlan(plan)} style={styles.deleteButton}><Text style={styles.deleteText}>Delete</Text></Pressable>
                </View>
              </View>
            </View>
          ))}
          <Text style={styles.planCount}>Showing {plans.length} plans</Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.card}>
          <View style={styles.cardHeader}><Text style={styles.cardTitle}>Quick Actions</Text></View>
          <View style={styles.quickGrid}>
            <QuickAction title="Add Exam" symbol="＋" background="#EFEDFF" color={COLORS.primary} />
            <QuickAction title="Create Plan" symbol="＋" background="#E5F9F3" color={COLORS.green} onPress={openAddPlan} />
            <QuickAction title="Manage Coupons" symbol="％" background="#FFF3DE" color={COLORS.orange} />
            <QuickAction title="Send Notification" symbol="!" background="#E6F2FF" color={COLORS.blue} />
            <QuickAction title="View Reports" symbol="▥" background="#EFEDFF" color={COLORS.primary} />
          </View>
        </View>
        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* All modals are siblings of the main ScrollView, not children of it. */}
      <Modal visible={periodMenu !== null} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setPeriodMenu(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setPeriodMenu(null)}>
          <View style={styles.periodModal}>
            <Text style={styles.modalTitle}>Select Period</Text>
            {periods.map(period => (
              <Pressable key={period} style={styles.periodOption} onPress={() => {
                if (periodMenu === 'revenue') setRevenuePeriod(period);
                if (periodMenu === 'subscription') setSubscriptionPeriod(period);
                setPeriodMenu(null);
              }}>
                <Text style={styles.periodOptionText}>{period}</Text>
                <Text style={styles.periodCheck}>{(periodMenu === 'revenue' ? revenuePeriod : subscriptionPeriod) === period ? '✓' : ''}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Manage Exam Access Policy Modal */}
      <Modal
        visible={showPolicyModal}
        transparent
        animationType="fade"
        presentationStyle="overFullScreen"
        statusBarTranslucent
        onRequestClose={() => setShowPolicyModal(false)}
      >
        <View style={styles.policyModalBackdrop}>
          <View style={styles.policyModalContainer}>
            <View style={styles.policyModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.policyModalTitle}>Manage Exam Access Policy</Text>
                <Text style={styles.policyModalSubtitle}>Configure free exam access and subscription rules.</Text>
              </View>
              <Pressable onPress={() => setShowPolicyModal(false)} hitSlop={12}>
                <Text style={styles.policyCloseButton}>×</Text>
              </Pressable>
            </View>

            <ScrollView
              style={styles.policyModalBody}
              showsVerticalScrollIndicator
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.policyModalScroll}
            >
              <Text style={styles.policyFieldTitle}>Policy Status</Text>
              <View style={styles.policySwitchRow}>
                <Switch value={tempPolicy.policyStatus} onValueChange={value => setTempPolicy(p => ({ ...p, policyStatus: value }))} trackColor={{ false: '#D5D9E2', true: '#A8EBDD' }} thumbColor={tempPolicy.policyStatus ? COLORS.green : '#FFFFFF'} />
                <Text style={[styles.policySwitchText, { color: tempPolicy.policyStatus ? COLORS.green : COLORS.gray }]}>{tempPolicy.policyStatus ? 'Active' : 'Inactive'}</Text>
              </View>

              <Text style={styles.policyFieldTitle}>Allow Free Exam Access</Text>
              <View style={styles.policySwitchRow}>
                <Switch value={tempPolicy.allowFreeExam} onValueChange={value => setTempPolicy(p => ({ ...p, allowFreeExam: value }))} trackColor={{ false: '#D5D9E2', true: '#A8EBDD' }} thumbColor={tempPolicy.allowFreeExam ? COLORS.green : '#FFFFFF'} />
                <Text style={styles.policySwitchText}>{tempPolicy.allowFreeExam ? 'Enabled' : 'Disabled'}</Text>
              </View>

              <Text style={styles.policyFieldTitle}>Free Exams Per Student</Text>
              <TextInput
                value={tempPolicy.freeExamCount}
                onChangeText={value => setTempPolicy(p => ({ ...p, freeExamCount: value.replace(/[^0-9]/g, '') }))}
                keyboardType="number-pad"
                placeholder="Enter number of free exams"
                placeholderTextColor="#9AA1AF"
                style={styles.policyNumberInput}
              />
              <Text style={styles.policyHelperText}>Number of free exams allowed for each student.</Text>

              <Text style={styles.policyFieldTitle}>Eligible Exams</Text>
              <View style={styles.eligibleExamGrid}>
                {exams.map(exam => {
                  const selected = tempPolicy.eligibleExams[exam];
                  return (
                    <Pressable
                      key={exam}
                      onPress={() => setTempPolicy(p => ({ ...p, eligibleExams: { ...p.eligibleExams, [exam]: !p.eligibleExams[exam] } }))}
                      style={[styles.eligibleExamCard, selected && styles.eligibleExamCardSelected]}
                    >
                      <View style={[styles.examCheckBox, selected && styles.examCheckBoxSelected]}>
                        <Text style={styles.examCheckText}>{selected ? '✓' : ''}</Text>
                      </View>
                      <Text style={[styles.eligibleExamText, selected && styles.eligibleExamTextSelected]}>{exam}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={styles.policyHelperText}>Select exams eligible for free access.</Text>

              <Text style={styles.policyFieldTitle}>Require Subscription After Free Exam</Text>
              <View style={styles.policySwitchRow}>
                <Switch value={tempPolicy.requireSubscription} onValueChange={value => setTempPolicy(p => ({ ...p, requireSubscription: value }))} trackColor={{ false: '#D5D9E2', true: '#A8EBDD' }} thumbColor={tempPolicy.requireSubscription ? COLORS.green : '#FFFFFF'} />
                <Text style={styles.policySwitchText}>{tempPolicy.requireSubscription ? 'Required' : 'Not Required'}</Text>
              </View>

              <Text style={styles.policyFieldTitle}>Payment Required For Paid Exams</Text>
              <View style={styles.policySwitchRow}>
                <Switch value={tempPolicy.paymentRequired} onValueChange={value => setTempPolicy(p => ({ ...p, paymentRequired: value }))} trackColor={{ false: '#D5D9E2', true: '#A8EBDD' }} thumbColor={tempPolicy.paymentRequired ? COLORS.green : '#FFFFFF'} />
                <Text style={styles.policySwitchText}>{tempPolicy.paymentRequired ? 'Enabled' : 'Disabled'}</Text>
              </View>
            </ScrollView>

            <View style={styles.policyModalActions}>
              <Pressable style={styles.policyCancelButton} onPress={() => setShowPolicyModal(false)}>
                <Text style={styles.policyCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.policySaveButton} onPress={savePolicy}>
                <Text style={styles.policySaveText}>Save Changes</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add/Edit Plan Modal */}
      <Modal visible={showPlanModal} transparent animationType="slide" statusBarTranslucent onRequestClose={() => setShowPlanModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.formModal}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>{editingPlan ? 'Edit Subscription Plan' : 'Add Subscription Plan'}</Text>
                <Text style={styles.modalSubtitle}>Enter the plan details below.</Text>
              </View>
              <Pressable onPress={() => setShowPlanModal(false)} hitSlop={12}><Text style={styles.closeText}>×</Text></Pressable>
            </View>

            <Text style={styles.inputLabel}>Exam</Text>
            <View style={styles.examChoices}>
              {exams.map(exam => (
                <Pressable key={exam} onPress={() => setPlanForm(current => ({
                  ...current,
                  exam,
                  name: current.name ? `${exam} ${current.name.replace(/^(JEE|NEET|CET|FMGE)\s*/, '')}` : '',
                }))} style={[styles.examChoice, planForm.exam === exam && styles.examChoiceSelected]}>
                  <Text style={[styles.examChoiceText, planForm.exam === exam && styles.examChoiceTextSelected]}>{exam}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>Plan Name</Text>
            <TextInput value={planForm.name} onChangeText={name => setPlanForm(current => ({ ...current, name }))} placeholder="e.g. JEE Monthly" placeholderTextColor="#9AA1AF" style={styles.textInput} />

            <Text style={styles.inputLabel}>Duration</Text>
            <View style={styles.durationChoices}>
              {['1 Month', '6 Months', '12 Months'].map(duration => (
                <Pressable key={duration} onPress={() => setPlanForm(current => ({ ...current, duration }))} style={[styles.durationChoice, planForm.duration === duration && styles.examChoiceSelected]}>
                  <Text style={[styles.durationChoiceText, planForm.duration === duration && styles.examChoiceTextSelected]}>{duration}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>Price (₹)</Text>
            <TextInput value={planForm.price} onChangeText={price => setPlanForm(current => ({ ...current, price }))} placeholder="Enter price" placeholderTextColor="#9AA1AF" keyboardType="decimal-pad" style={styles.textInput} />

            <View style={styles.statusFormRow}>
              <Text style={styles.inputLabel}>Plan Status</Text>
              <View style={styles.statusSwitch}>
                <Text style={styles.statusText}>{planForm.active ? 'Active' : 'Inactive'}</Text>
                <Switch value={planForm.active} onValueChange={active => setPlanForm(current => ({ ...current, active }))} />
              </View>
            </View>

            <View style={styles.modalActions}>
              <Pressable style={styles.cancelButton} onPress={() => setShowPlanModal(false)}><Text style={styles.cancelText}>Cancel</Text></Pressable>
              <Pressable style={styles.saveButton} onPress={savePlan}><Text style={styles.saveText}>{editingPlan ? 'Save Changes' : 'Add Plan'}</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

function PolicyCard({ label, value, sub, color, icon }: { label: string; value: string; sub: string; color: string; icon: string }) {
  return (
    <View style={styles.policyCard}>
      <View style={[styles.policyIcon, { backgroundColor: `${color}18` }]}><Text style={styles.policyIconText}>{icon}</Text></View>
      <View style={styles.policyDetails}>
        <Text style={styles.policyLabel}>{label}</Text>
        <Text style={[styles.policyValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
        <Text style={styles.policySub}>{sub}</Text>
      </View>
    </View>
  );
}

function PeriodSelector({ value, onPress }: { value: Period; onPress: () => void }) {
  return <Pressable style={styles.periodSelector} onPress={onPress}><Text style={styles.periodSelectorText}>{value}</Text><Text style={styles.chevron}>⌄</Text></Pressable>;
}

function RevenueDonut({ segments, total }: { segments: RevenueSegment[]; total: number }) {
  const size = 176;
  const radius = 57;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <View style={styles.donutWrapper}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#EEF1F5" strokeWidth={strokeWidth} fill="none" />
        {segments.map(segment => {
          const length = circumference * (segment.amount / total);
          const dashOffset = -offset;
          offset += length;
          return <Circle key={segment.exam} cx={size / 2} cy={size / 2} r={radius} stroke={segment.color} strokeWidth={strokeWidth} fill="none" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={dashOffset} rotation="-90" origin={`${size / 2}, ${size / 2}`} />;
        })}
      </Svg>
      <View style={styles.donutCenter}>
        <Text style={styles.donutCenterValue}>₹{(total / 100000).toFixed(2)}L</Text>
        <Text style={styles.donutCenterLabel}>Total Revenue</Text>
      </View>
    </View>
  );
}

function MiniGraph({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  return (
    <View style={styles.miniGraph}>
      {data.map((value, index) => <View key={`${value}-${index}`} style={{ width: 4, height: 7 + ((value - min) / (max - min || 1)) * 19, borderRadius: 3, backgroundColor: color, marginLeft: index === 0 ? 0 : 3 }} />)}
    </View>
  );
}

function QuickAction({ title, symbol, background, color, onPress }: { title: string; symbol: string; background: string; color: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress || (() => Alert.alert(title, `${title} action selected.`))} style={[styles.quickAction, { backgroundColor: background }]}>
      <View style={[styles.quickCircle, { backgroundColor: color }]}><Text style={styles.quickSymbol}>{symbol}</Text></View>
      <Text style={styles.quickTitle}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 15, paddingBottom: 25 },
  pageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  pageTitle: { fontSize: 26, fontWeight: '800', color: COLORS.heading },
  welcomeText: { color: COLORS.gray, fontSize: 11, marginTop: 4, paddingRight: 8 },
  todayButton: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.lightGray, borderRadius: 8, paddingHorizontal: 13, paddingVertical: 9 },
  todayText: { color: COLORS.heading, fontSize: 11, fontWeight: '600' },
  statsContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statCard: { width: '48.3%', backgroundColor: COLORS.white, borderRadius: 12, borderWidth: 1, borderColor: COLORS.lightGray, padding: 12, marginBottom: 12 },
  statIcon: { width: 42, height: 42, borderRadius: 11, justifyContent: 'center', alignItems: 'center', marginBottom: 9 },
  statTitle: { fontSize: 10, color: COLORS.gray },
  statValue: { color: COLORS.heading, fontSize: 17, fontWeight: '800', marginTop: 5, marginBottom: 5 },
  changeText: { fontSize: 10, fontWeight: '700' },
  compareText: { color: COLORS.gray, fontSize: 8, marginTop: 2 },
  card: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.lightGray, borderRadius: 12, marginBottom: 15, overflow: 'hidden' },
  cardHeader: { minHeight: 55, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { color: COLORS.heading, fontSize: 14, fontWeight: '700', flex: 1, paddingRight: 6 },
  cardSubtitle: { color: COLORS.gray, fontSize: 9, marginTop: 4 },
  smallActionButton: { backgroundColor: '#EFEDFF', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 7 },
  smallActionText: { color: COLORS.primary, fontSize: 10, fontWeight: '700' },
  infoBox: { backgroundColor: '#F1EFFF', marginHorizontal: 12, marginTop: 5, borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'flex-start' },
  infoIconContainer: { width: 27, height: 27, borderRadius: 8, backgroundColor: '#DED8FF', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  infoIcon: { color: COLORS.primary, fontSize: 16, fontWeight: '800' },
  infoTitle: { color: COLORS.heading, fontSize: 10, fontWeight: '700' },
  infoDescription: { color: COLORS.gray, fontSize: 9, lineHeight: 14, marginTop: 4 },
  policyRow: { padding: 12, gap: 9 },
  policyCard: { width: '100%', borderWidth: 1, borderColor: COLORS.lightGray, borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white },
  policyIcon: { width: 38, height: 38, borderRadius: 9, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  policyIconText: { fontSize: 17 },
  policyDetails: { flex: 1 },
  policyLabel: { color: COLORS.gray, fontSize: 9 },
  policyValue: { fontSize: 15, fontWeight: '800', marginTop: 3 },
  policySub: { color: COLORS.gray, fontSize: 8, marginTop: 2 },
  periodSelector: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F6FA', borderWidth: 1, borderColor: COLORS.lightGray, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 7 },
  periodSelectorText: { color: COLORS.heading, fontSize: 9, fontWeight: '600' },
  chevron: { color: COLORS.gray, marginLeft: 7, fontSize: 13 },
  revenueSummary: { backgroundColor: COLORS.navy, marginHorizontal: 12, borderRadius: 10, padding: 15, alignItems: 'center' },
  revenueLabel: { color: '#CBD2E1', fontSize: 10 },
  revenueValue: { color: COLORS.white, fontSize: 23, fontWeight: '800', marginVertical: 5 },
  revenueChange: { color: '#9DE8D5', fontSize: 10, fontWeight: '600' },
  donutArea: { alignItems: 'center', paddingTop: 8, paddingBottom: 5 },
  donutWrapper: { width: 176, height: 176, alignItems: 'center', justifyContent: 'center' },
  donutCenter: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  donutCenterValue: { color: COLORS.heading, fontSize: 18, fontWeight: '800' },
  donutCenterLabel: { color: COLORS.gray, fontSize: 9, marginTop: 2 },
  revenueRow: { minHeight: 55, borderTopWidth: 1, borderTopColor: COLORS.lightGray, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  revenueDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  revenueContent: { flex: 1 },
  revenueTitle: { color: COLORS.heading, fontSize: 10, fontWeight: '600' },
  revenueAmount: { color: COLORS.gray, fontSize: 9, marginTop: 3 },
  percentage: { color: COLORS.heading, fontSize: 10, fontWeight: '700' },
  subscriptionRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, borderTopWidth: 1, borderTopColor: COLORS.lightGray },
  examBadge: { width: 43, height: 43, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 9 },
  examBadgeText: { fontSize: 9, fontWeight: '800' },
  subscriptionContent: { flex: 1 },
  subscriptionTitle: { color: COLORS.heading, fontSize: 9, fontWeight: '600' },
  subscriberCount: { color: COLORS.heading, fontSize: 15, fontWeight: '800', marginTop: 3 },
  smallText: { color: COLORS.gray, fontSize: 8, marginTop: 2 },
  subscriptionRight: { alignItems: 'flex-end', minWidth: 104 },
  subscriptionRevenue: { color: COLORS.heading, fontSize: 9, fontWeight: '700' },
  miniGraph: { height: 30, flexDirection: 'row', alignItems: 'flex-end', marginTop: 3 },
  planRow: { minHeight: 82, paddingHorizontal: 11, paddingVertical: 9, borderTopWidth: 1, borderTopColor: COLORS.lightGray, flexDirection: 'row', alignItems: 'center' },
  planExam: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  planExamText: { fontSize: 8, fontWeight: '800' },
  planContent: { flex: 1 },
  planName: { color: COLORS.heading, fontSize: 10, fontWeight: '700' },
  planDuration: { color: COLORS.gray, fontSize: 9, marginTop: 3 },
  planStatus: { fontSize: 8, fontWeight: '700', marginTop: 3 },
  planActions: { alignItems: 'flex-end', marginLeft: 5 },
  actionButtonsRow: { flexDirection: 'row', alignItems: 'center' },
  editButton: { paddingHorizontal: 7, paddingVertical: 5 },
  editText: { color: COLORS.blue, fontSize: 9, fontWeight: '700' },
  deleteButton: { paddingHorizontal: 5, paddingVertical: 5 },
  deleteText: { color: '#E05252', fontSize: 9, fontWeight: '700' },
  planCount: { textAlign: 'center', color: COLORS.gray, fontSize: 9, padding: 11, borderTopWidth: 1, borderTopColor: COLORS.lightGray },
  emptyText: { textAlign: 'center', color: COLORS.gray, padding: 20, fontSize: 11 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 5 },
  quickAction: { width: '48%', minHeight: 88, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10, padding: 8 },
  quickCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 7 },
  quickSymbol: { color: COLORS.white, fontSize: 18, fontWeight: '800' },
  quickTitle: { color: COLORS.heading, fontSize: 9, fontWeight: '700', textAlign: 'center' },
  bottomSpace: { height: 15 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(5,15,35,0.55)', justifyContent: 'center', alignItems: 'center', padding: 18 },
  periodModal: { width: '100%', maxWidth: 360, backgroundColor: COLORS.white, borderRadius: 14, padding: 18 },
  modalTitle: { color: COLORS.heading, fontSize: 17, fontWeight: '800' },
  periodOption: { minHeight: 48, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  periodOptionText: { color: COLORS.heading, fontSize: 13 },
  periodCheck: { color: COLORS.primary, fontWeight: '800', fontSize: 16 },
  formModal: { width: '100%', maxWidth: 420, maxHeight: '92%', backgroundColor: COLORS.white, borderRadius: 15, padding: 17 },
  modalHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 13 },
  modalSubtitle: { color: COLORS.gray, fontSize: 10, marginTop: 4 },
  closeText: { color: COLORS.gray, fontSize: 28, lineHeight: 28 },
  inputLabel: { color: COLORS.heading, fontSize: 10, fontWeight: '700', marginTop: 10, marginBottom: 6 },
  examChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  examChoice: { borderWidth: 1, borderColor: COLORS.lightGray, borderRadius: 7, paddingHorizontal: 12, paddingVertical: 8 },
  examChoiceSelected: { borderColor: COLORS.primary, backgroundColor: '#EFEDFF' },
  examChoiceText: { color: COLORS.gray, fontSize: 10, fontWeight: '600' },
  examChoiceTextSelected: { color: COLORS.primary, fontWeight: '800' },
  textInput: { borderWidth: 1, borderColor: COLORS.lightGray, borderRadius: 8, paddingHorizontal: 11, paddingVertical: 9, color: COLORS.heading, fontSize: 12 },
  durationChoices: { flexDirection: 'row', gap: 6 },
  durationChoice: { flex: 1, alignItems: 'center', borderWidth: 1, borderColor: COLORS.lightGray, borderRadius: 7, paddingVertical: 9 },
  durationChoiceText: { color: COLORS.gray, fontSize: 9, fontWeight: '600' },
  statusFormRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 },
  statusSwitch: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  statusText: { color: COLORS.gray, fontSize: 10 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 18, gap: 9 },
  cancelButton: { borderWidth: 1, borderColor: COLORS.lightGray, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 11 },
  cancelText: { color: COLORS.gray, fontSize: 11, fontWeight: '700' },
  saveButton: { backgroundColor: COLORS.primary, borderRadius: 8, paddingHorizontal: 17, paddingVertical: 11 },
  saveText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  policyModalBackdrop: { flex: 1, backgroundColor: 'rgba(5,15,35,0.65)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  policyModalContainer: { width: '100%', maxWidth: 480, maxHeight: '88%', backgroundColor: COLORS.white, borderRadius: 16, padding: 18, elevation: 15 },
  policyModalHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
  policyModalTitle: { color: COLORS.heading, fontSize: 17, fontWeight: '800' },
  policyModalSubtitle: { color: COLORS.gray, fontSize: 10, marginTop: 5 },
  policyCloseButton: { color: COLORS.gray, fontSize: 27, fontWeight: '500', lineHeight: 27 },
  policyModalBody: { flexShrink: 1 },
  policyModalScroll: { paddingBottom: 10 },
  policyFieldTitle: { color: COLORS.heading, fontSize: 12, fontWeight: '700', marginTop: 12, marginBottom: 5 },
  policySwitchRow: { flexDirection: 'row', alignItems: 'center', minHeight: 35 },
  policySwitchText: { color: COLORS.heading, fontSize: 12, marginLeft: 8, fontWeight: '500' },
  policyNumberInput: { height: 42, borderWidth: 1, borderColor: '#D9DFEA', borderRadius: 8, paddingHorizontal: 12, color: COLORS.heading, fontSize: 13, backgroundColor: COLORS.white },
  policyHelperText: { color: COLORS.gray, fontSize: 9, marginTop: 5 },
  eligibleExamGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 9, marginTop: 4 },
  eligibleExamCard: { width: '48%', minHeight: 70, borderWidth: 1, borderColor: '#D9DFEA', borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', padding: 8 },
  eligibleExamCardSelected: { borderColor: COLORS.navy, backgroundColor: '#EDF3FF' },
  examCheckBox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: '#AAB4C5', alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  examCheckBoxSelected: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  examCheckText: { color: COLORS.white, fontSize: 14, fontWeight: '800' },
  eligibleExamText: { color: COLORS.gray, fontSize: 11, fontWeight: '600' },
  eligibleExamTextSelected: { color: COLORS.navy, fontWeight: '800' },
  policyModalActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.lightGray, paddingTop: 13, marginTop: 8, gap: 9 },
  policyCancelButton: { borderWidth: 1, borderColor: '#D9DFEA', borderRadius: 8, paddingHorizontal: 15, paddingVertical: 10 },
  policyCancelText: { color: COLORS.heading, fontSize: 11, fontWeight: '600' },
  policySaveButton: { backgroundColor: COLORS.primary, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 11 },
  policySaveText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
});
