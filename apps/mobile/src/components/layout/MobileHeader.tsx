import React from 'react';
import { Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/admin-colors';
import { adminHeaderStyles as styles } from '../../theme/admin-header';

type Props = { onMenuPress: () => void; onNotificationsPress?: () => void };

export default function MobileHeader({ onMenuPress, onNotificationsPress }: Props) {
  const compact = useWindowDimensions().width < 390;
  return <View style={styles.header}>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Open admin navigation" style={styles.menuButton} onPress={onMenuPress}>
      <Ionicons name="menu" size={23} color={COLORS.white} />
    </TouchableOpacity>
    <View style={styles.brand}>
      <View style={styles.logo}><Ionicons name="school" size={22} color={COLORS.white} /></View>
      <View style={styles.brandCopy}><Text style={styles.brandName}>Exam <Text style={styles.brandAccent}>Hub</Text></Text><Text style={styles.brandCaption}>Admin Panel</Text></View>
    </View>
    <Text numberOfLines={1} style={styles.welcome}>{compact ? 'Admin Dashboard' : 'Welcome to Admin Panel'}</Text>
    <View style={styles.actions}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Open notifications" onPress={onNotificationsPress} style={styles.notification}><Ionicons name="notifications-outline" size={19} color={COLORS.blue} /></TouchableOpacity>
      <View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View>
    </View>
  </View>;
}
