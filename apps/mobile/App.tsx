import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MobileHeader from './src/components/layout/MobileHeader';
import MobileSidebar from './src/components/layout/MobileSidebar';
import AdminLoginScreen from './src/screens/admin/AdminLoginScreen';
import Dashboard from './src/screens/admin/AdminDashboardScreen';
import Users from './src/screens/admin/ManageUsersScreen';
import Questions from './src/screens/admin/AdminQuestionsScreen';
import Payments from './src/screens/admin/AdminPaymentScreen';
import Offers from './src/screens/admin/AdminOffersScreen';
import Coupons from './src/screens/admin/AdminCouponsScreen';
import Exams from './src/screens/admin/ManageExamsScreen';
import Subscriptions from './src/screens/admin/SubscriptionPlansScreen';
import Reports from './src/screens/admin/ReportsScreen';
import Notifications from './src/screens/admin/AdminNotificationsScreen';
import Settings from './src/screens/admin/AdminSettingsScreen';
import AllSubscriptions from './src/screens/admin/AllSubscriptionsScreen';
import SupportTickets from './src/screens/admin/SupportTicketsScreen';
import FreeExamPolicy from './src/screens/admin/FreeExamPolicyScreen';
import FMGETests from './src/screens/admin/FMGETestManagementScreen';
import FMGEQuestions from './src/screens/admin/FMGEQuestionManagementScreen';
import { COLORS } from './src/theme/admin-colors';
import { ADMIN_MENU, type AdminPage } from './src/theme/admin-navigation';

type Props = { onNavigate?: (page: AdminPage) => void };

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isCheckingLogin, setIsCheckingLogin] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<AdminPage>('dashboard');

  useEffect(() => {
    AsyncStorage.getItem('examportal_admin_logged_in')
      .then((value) => setIsAdminLoggedIn(value === 'true'))
      .catch(() => setIsAdminLoggedIn(false))
      .finally(() => setIsCheckingLogin(false));
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('examportal_admin_logged_in');
    setSidebarOpen(false);
    setCurrentScreen('dashboard');
    setIsAdminLoggedIn(false);
  };

  const page = useMemo(() => {
    const navigate: Props['onNavigate'] = (nextPage) => setCurrentScreen(nextPage);
    switch (currentScreen) {
      case 'dashboard': return <Dashboard onNavigate={navigate} />;
      case 'users': return <Users />;
      case 'exams': return <Exams onNavigate={navigate} />;
      case 'questions': return <Questions onNavigate={navigate} />;
      case 'subscriptions': return <Subscriptions onNavigate={navigate} />;
      case 'allSubscriptions': return <AllSubscriptions />;
      case 'reports': return <Reports onNavigate={navigate} />;
      case 'notifications': return <Notifications />;
      case 'settings': return <Settings onNavigate={navigate} />;
      case 'support': return <SupportTickets onNavigate={navigate} />;
      case 'freeExamPolicy': return <FreeExamPolicy />;
      case 'fmgeTests': return <FMGETests onNavigate={navigate} />;
      case 'fmgeQuestions': return <FMGEQuestions />;
      case 'payments': return <Payments />;
      case 'offers': return <Offers />;
      case 'coupons': return <Coupons />;
      default: return <Dashboard onNavigate={navigate} />;
    }
  }, [currentScreen]);

  if (isCheckingLogin) return <View style={styles.loading}><ActivityIndicator size="large" color={COLORS.purple} /></View>;
  if (!isAdminLoggedIn) return <AdminLoginScreen onLoginSuccess={() => setIsAdminLoggedIn(true)} />;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <MobileHeader onMenuPress={() => setSidebarOpen(true)} onNotificationsPress={() => setCurrentScreen('notifications')} />
      <View style={styles.content}>{page}</View>
      <MobileSidebar visible={sidebarOpen} onClose={() => setSidebarOpen(false)} currentScreen={currentScreen} onNavigate={(nextPage) => { setCurrentScreen(nextPage); setSidebarOpen(false); }} onLogout={handleLogout} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
});
