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
};

export default function AdminStatCard({ title, value, change, icon, color }: Props) {
  return <View style={styles.card}>
    <View style={[styles.icon, { backgroundColor: `${color}18` }]}><Ionicons name={icon} size={23} color={color} /></View>
    <View style={styles.copy}><Text style={styles.title}>{title}</Text><Text style={styles.value}>{value}</Text><Text style={styles.change}>↑ {change}<Text style={styles.note}> vs last week</Text></Text></View>
  </View>;
}

const styles = StyleSheet.create({
  card: { width: '48%', flexGrow: 1, minHeight: 108, padding: 12, borderWidth: 1, borderColor: COLORS.border, borderRadius: 13, backgroundColor: COLORS.white, flexDirection: 'row', alignItems: 'center', gap: 9 },
  icon: { width: 39, height: 39, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 }, title: { color: COLORS.darkGray, fontSize: 10 }, value: { color: COLORS.heading, fontSize: 18, fontWeight: '800', marginTop: 4 }, change: { color: COLORS.green, fontSize: 9, fontWeight: '800', marginTop: 4 }, note: { color: COLORS.muted, fontWeight: '400' },
});
