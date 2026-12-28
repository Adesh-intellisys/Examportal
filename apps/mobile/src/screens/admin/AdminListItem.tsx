import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../theme/admin-colors';

type Props = { title: string; subtitle: string; trailing: string; badge?: string };

export default function AdminListItem({ title, subtitle, trailing, badge }: Props) {
  return <View style={styles.row}><View style={styles.copy}><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text></View><View style={styles.trailing}><Text style={styles.amount}>{trailing}</Text>{badge ? <Text style={styles.badge}>{badge}</Text> : null}</View></View>;
}

const styles = StyleSheet.create({
  row: { minHeight: 58, paddingVertical: 8, borderTopWidth: 1, borderTopColor: COLORS.border, flexDirection: 'row', alignItems: 'center', gap: 12 },
  copy: { flex: 1 }, title: { color: COLORS.heading, fontSize: 12, fontWeight: '700' }, subtitle: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  trailing: { alignItems: 'flex-end', gap: 3 }, amount: { color: COLORS.heading, fontSize: 12, fontWeight: '800' }, badge: { color: '#087c5b', backgroundColor: '#e0f8f1', overflow: 'hidden', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3, fontSize: 9, fontWeight: '700' },
});
