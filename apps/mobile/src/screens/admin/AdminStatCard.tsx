import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/admin-colors';

type Props = {
  title: string;
  value: string;
  change: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  wide?: boolean;
};

export default function AdminStatCard({ title, value, change, icon, color, wide = false }: Props) {
  return <View style={[styles.card, wide && styles.cardWide, { borderColor: `${color}38`, borderRightColor: color, backgroundColor: `${color}0A` }]}>
    <View style={[styles.icon, { backgroundColor: `${color}18`, borderColor: `${color}24` }]}><Ionicons name={icon} size={22} color={color} /></View>
    <View style={styles.copy}><Text style={styles.title}>{title}</Text><Text style={styles.value}>{value}</Text><Text style={styles.change}>↑ {change}<Text style={styles.note}> vs last week</Text></Text></View>
  </View>;
}

const styles = StyleSheet.create({
  card: { width: '48%', flexGrow: 1, minHeight: 108, padding: 13, borderWidth: 1, borderRightWidth: 4, borderColor: COLORS.border, borderRadius: 15, backgroundColor: COLORS.white, flexDirection: 'row', alignItems: 'center', gap: 10, shadowColor: '#17264B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.055, shadowRadius: 9, elevation: 2 },
  cardWide: { width: '24%', flexGrow: 0, minHeight: 132, padding: 18 },
  icon: { width: 42, height: 42, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 }, title: { color: COLORS.darkGray, fontSize: 10 }, value: { color: COLORS.heading, fontSize: 18, fontWeight: '800', marginTop: 4 }, change: { color: COLORS.green, fontSize: 9, fontWeight: '800', marginTop: 4 }, note: { color: COLORS.muted, fontWeight: '400' },
});
