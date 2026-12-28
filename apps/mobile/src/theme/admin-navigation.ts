import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';

export type AdminPage = 'dashboard' | 'users' | 'exams' | 'questions' | 'subscriptions' | 'allSubscriptions' | 'offers' | 'payments' | 'coupons' | 'reports' | 'notifications' | 'settings' | 'support' | 'freeExamPolicy' | 'fmgeTests' | 'fmgeQuestions';
type IconName = ComponentProps<typeof Ionicons>['name'];
export type AdminMenuItem = { id: AdminPage; label: string; icon: IconName };

export const ADMIN_MENU: AdminMenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid-outline' },
  { id: 'users', label: 'Users', icon: 'people-outline' },
  { id: 'exams', label: 'Exams', icon: 'document-text-outline' },
  { id: 'questions', label: 'Questions', icon: 'help-circle-outline' },
  { id: 'subscriptions', label: 'Subscriptions', icon: 'card-outline' },
  { id: 'offers', label: 'Offer', icon: 'gift-outline' },
  { id: 'payments', label: 'Orders & Payments', icon: 'wallet-outline' },
  { id: 'coupons', label: 'Coupons', icon: 'ticket-outline' },
  { id: 'reports', label: 'Reports', icon: 'bar-chart-outline' },
  { id: 'notifications', label: 'Notifications', icon: 'notifications-outline' },
  { id: 'settings', label: 'Settings & Support', icon: 'settings-outline' },
];
