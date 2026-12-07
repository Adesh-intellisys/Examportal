
import React, { useState, useEffect } from 'react';

import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import MobileHeader from './src/components/layout/MobileHeader';
import MobileSidebar from './src/components/layout/MobileSidebar';

import Dashboard from './src/components/admin/Dashboard';
import ManageUserScreen from './src/screens/admin/ManageUsersScreen';
import AdminLoginScreen from './src/screens/admin/AdminLoginScreen';

type ScreenName = 'Dashboard' | 'Users';

export default function App() {

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const [isCheckingLogin, setIsCheckingLogin] = useState(true);

  const [currentScreen, setCurrentScreen] =
    useState<ScreenName>('Dashboard');

  // CHECK SAVED LOGIN SESSION
  useEffect(() => {

    const checkLoginSession = async () => {
      try {
        const loginStatus = await AsyncStorage.getItem(
          'examportal_admin_logged_in'
        );

        setIsAdminLoggedIn(loginStatus === 'true');

      } catch (error) {
        console.log('Login Session Error:', error);
        setIsAdminLoggedIn(false);

      } finally {
        setIsCheckingLogin(false);
      }
    };

    checkLoginSession();

  }, []);

  // SIDEBAR NAVIGATION
  const handleNavigate = (screen: string) => {

    if (screen === 'Dashboard' || screen === 'Users') {
      setCurrentScreen(screen);
    }

    setSidebarOpen(false);
  };

  // LOGOUT FUNCTION
  const handleLogout = async () => {

    try {
      await AsyncStorage.removeItem(
        'examportal_admin_logged_in'
      );

      setSidebarOpen(false);
      setCurrentScreen('Dashboard');
      setIsAdminLoggedIn(false);

    } catch (error) {
      console.log('Logout Error:', error);
    }
  };

  // LOGIN SUCCESS
  const handleLoginSuccess = () => {

    setCurrentScreen('Dashboard');
    setIsAdminLoggedIn(true);

  };

  // RENDER SELECTED SCREEN
  const renderScreen = () => {

    switch (currentScreen) {

      case 'Users':
        return <ManageUserScreen />;

      case 'Dashboard':
      default:
        return <Dashboard />;

    }
  };

  // CHECKING LOGIN SESSION
  if (isCheckingLogin) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#0755AE"
        />
      </View>
    );
  }

  // ADMIN LOGIN SCREEN
  if (!isAdminLoggedIn) {
    return (
      <AdminLoginScreen
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // ADMIN DASHBOARD
  return (
    <SafeAreaView style={styles.container}>

      <StatusBar
        barStyle="light-content"
        backgroundColor="#101D42"
      />

      {/* HEADER */}
      <MobileHeader
        onMenuPress={() => setSidebarOpen(true)}
      />

      {/* CURRENT SCREEN */}
      <View style={styles.content}>
        {renderScreen()}
      </View>

      {/* SIDEBAR */}
      <MobileSidebar
        visible={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

    </SafeAreaView>
  );
}

// ======================================================
// STYLES
// ======================================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F7F8FF',
  },

  content: {
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F8FF',
  },

});
