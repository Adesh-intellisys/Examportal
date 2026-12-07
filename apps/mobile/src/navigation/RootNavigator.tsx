import React, { useState } from 'react';
import WelcomeScreen from '../screens/WelcomeScreen';
import ReportsScreen from '../components/admin/ReportsScreen';
import ScannerScreen from '../screens/ScannerScreen';

export default function RootNavigator() {
  const [screen, setScreen] = useState<'welcome' | 'reports' | 'scanner'>('welcome');

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        onGetStarted={() => setScreen('reports')}
        onLogin={() => setScreen('reports')}
        onSignUp={() => setScreen('reports')}
        onSelectExam={() => setScreen('reports')}
        onScanCode={() => setScreen('scanner')}
      />
    );
  }

  if (screen === 'scanner') {
    return <ScannerScreen onBack={() => setScreen('welcome')} />;
  }

  return <ReportsScreen onLogout={() => setScreen('welcome')} />;
}
