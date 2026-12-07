
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

// ======================================================
// TYPES
// ======================================================

type Props = {
  visible: boolean;
  onClose: () => void;
  currentScreen: string;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
};

type IoniconName =
  React.ComponentProps<typeof Ionicons>['name'];

type MenuItem = {
  label: string;
  icon: IoniconName;
};

// ======================================================
// MENU ITEMS
// ======================================================

const menuItems: MenuItem[] = [
  { label: 'Dashboard', icon: 'grid-outline' },
  { label: 'Users', icon: 'people-outline' },
  { label: 'Exams', icon: 'document-text-outline' },
  { label: 'Questions', icon: 'help-circle-outline' },
  { label: 'Subscriptions', icon: 'card-outline' },
  { label: 'Offer', icon: 'gift-outline' },
  { label: 'Orders & Payments', icon: 'wallet-outline' },
  { label: 'Coupons', icon: 'ticket-outline' },
  { label: 'Reports', icon: 'bar-chart-outline' },
  { label: 'Notifications', icon: 'notifications-outline' },
  { label: 'Settings & Support', icon: 'settings-outline' },
];

// ======================================================
// COMPONENT
// ======================================================

export default function MobileSidebar({
  visible,
  onClose,
  currentScreen,
  onNavigate,
  onLogout,
}: Props) {

  // LOGOUT CONFIRMATION
  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to logout from Admin Panel?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            onClose();
            onLogout();
          },
        },
      ],
      { cancelable: true }
    );
  };

  // Sidebar बंद असेल तर render करू नका
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.overlay}>

      {/* DARK BACKDROP */}
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
      />

      {/* SIDEBAR */}
      <View style={styles.sidebar}>

        {/* BRAND */}
        <View style={styles.brandSection}>

          <View style={styles.logoBox}>
            <Ionicons
              name="school"
              size={27}
              color="#FFFFFF"
            />
          </View>

          <View style={styles.brandContent}>

            <View style={styles.brandNameRow}>
              <Text style={styles.brandName}>Exam</Text>

              <Text style={styles.brandHighlight}>Hub</Text>
            </View>

            <Text style={styles.adminText}>
              Admin Panel
            </Text>

          </View>

          {/* CLOSE BUTTON */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Ionicons
              name="close"
              size={25}
              color="#AAB5D1"
            />
          </TouchableOpacity>

        </View>

        {/* MENU */}
        <ScrollView
          style={styles.menuContainer}
          contentContainerStyle={styles.menuContent}
          showsVerticalScrollIndicator={false}
        >

          {menuItems.map((item) => {

            const active = currentScreen === item.label;

            return (
              <TouchableOpacity
                key={item.label}
                activeOpacity={0.8}
                style={[
                  styles.menuItem,
                  active && styles.activeMenuItem,
                ]}
                onPress={() => {
                  onNavigate(item.label);
                }}
              >

                {/* ACTIVE LEFT LINE */}
                {active && (
                  <View style={styles.activeLine} />
                )}

                {/* MENU ICON */}
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={active ? '#FFFFFF' : '#C7D0EA'}
                  style={styles.menuIcon}
                />

                {/* MENU LABEL */}
                <Text
                  style={[
                    styles.menuLabel,
                    active && styles.activeLabel,
                  ]}
                >
                  {item.label}
                </Text>

                {/* RIGHT ARROW */}
                {item.label !== 'Dashboard' && (
                  <Ionicons
                    name="chevron-forward"
                    size={17}
                    color={active ? '#FFFFFF' : '#7283AE'}
                  />
                )}

              </TouchableOpacity>
            );
          })}

          {/* DIVIDER */}
          <View style={styles.divider} />

          {/* LOGOUT */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.logoutButton}
            onPress={handleLogout}
          >

            <View style={styles.logoutIconBox}>
              <Ionicons
                name="log-out-outline"
                size={23}
                color="#FF6B7A"
              />
            </View>

            <Text style={styles.logoutText}>
              Logout
            </Text>

            <Ionicons
              name="chevron-forward"
              size={17}
              color="#7283AE"
            />

          </TouchableOpacity>

        </ScrollView>

        {/* BOTTOM PROFILE */}
        <View style={styles.footer}>

          <View style={styles.footerLogo}>
            <Ionicons
              name="school"
              size={20}
              color="#9B7BFF"
            />
          </View>

          <View style={styles.footerContent}>
            <Text style={styles.footerTitle}>
              Exam Hub
            </Text>

            <Text style={styles.footerSubtitle}>
              Learn Today, Lead Tomorrow
            </Text>
          </View>

        </View>

      </View>

    </View>
  );
}

// ======================================================
// STYLES
// ======================================================

const styles = StyleSheet.create({

  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    flexDirection: 'row',
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(2, 8, 23, 0.60)',
  },

  sidebar: {
    width: '84%',
    maxWidth: 330,
    height: '100%',
    backgroundColor: '#07152D',
    zIndex: 10000,
    shadowColor: '#000000',
    shadowOffset: {
      width: 5,
      height: 0,
    },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 20,
  },

  brandSection: {
    minHeight: 105,
    paddingHorizontal: 18,
    paddingTop: 15,
    paddingBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A1935',
    borderBottomWidth: 1,
    borderBottomColor: '#172A4E',
  },

  logoBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#6957FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  brandContent: {
    flex: 1,
  },

  brandNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  brandName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },

  brandHighlight: {
    color: '#806DFF',
    fontSize: 20,
    fontWeight: '800',
    marginLeft: 5,
  },

  adminText: {
    color: '#8E9ABB',
    fontSize: 11,
    marginTop: 3,
  },

  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#101F3F',
  },

  menuContainer: {
    flex: 1,
  },

  menuContent: {
    paddingHorizontal: 13,
    paddingTop: 16,
    paddingBottom: 20,
  },

  menuItem: {
    height: 52,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 5,
    position: 'relative',
    overflow: 'hidden',
  },

  activeMenuItem: {
    backgroundColor: '#29366F',
  },

  activeLine: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 4,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: '#6957FF',
  },

  menuIcon: {
    width: 35,
  },

  menuLabel: {
    flex: 1,
    color: '#D5DCF0',
    fontSize: 14,
    fontWeight: '500',
  },

  activeLabel: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  divider: {
    height: 1,
    backgroundColor: '#172A4E',
    marginTop: 10,
    marginBottom: 10,
  },

  logoutButton: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: 11,
  },

  logoutIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255,107,122,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  logoutText: {
    flex: 1,
    color: '#FF8793',
    fontSize: 14,
    fontWeight: '600',
  },

  footer: {
    minHeight: 85,
    borderTopWidth: 1,
    borderTopColor: '#172A4E',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#081831',
  },

  footerLogo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#172A4E',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  footerContent: {
    flex: 1,
  },

  footerTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  footerSubtitle: {
    color: '#7F8DAE',
    fontSize: 9,
    marginTop: 3,
  },

});
