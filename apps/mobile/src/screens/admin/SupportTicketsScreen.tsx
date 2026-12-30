import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../theme/admin-colors';
import { adminLayout as layout } from '../../theme/admin-layout';
import { adminSettingsResponsiveStyles as shell } from '../../theme/admin-settings';
import { adminSupportTheme as styles } from '../../theme/admin-support';
import type { AdminPage } from '../../theme/admin-navigation';
import { useAdminStoredState } from './useAdminStoredState';

type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
type Priority = 'High' | 'Medium' | 'Low';
type Ticket = { id: string; subject: string; student: string; category: string; status: TicketStatus; priority: Priority; date: string; detail: string };
const initial: Ticket[] = [
  { id: 'TKT-001', student: 'Rohan Sharma', category: 'Technical Issue', subject: 'Unable to login to my account', status: 'Open', priority: 'High', date: '07 Oct 2026', detail: 'The student cannot access the account after resetting the password.' },
  { id: 'TKT-002', student: 'Rani Sharma', category: 'Subscription', subject: 'Plan renewal not showing', status: 'In Progress', priority: 'Medium', date: '07 Oct 2026', detail: 'The renewed subscription is not appearing in the student portal.' },
  { id: 'TKT-003', student: 'Priya Sharma', category: 'Course Related', subject: 'Missing mock test access', status: 'Resolved', priority: 'Low', date: '06 Oct 2026', detail: 'Mock test access was restored after reviewing the student plan.' },
  { id: 'TKT-004', student: 'Diya Sharma', category: 'Payment', subject: 'Payment confirmation query', status: 'Closed', priority: 'High', date: '06 Oct 2026', detail: 'The student asked for confirmation of a completed payment.' },
];
const STATUSES: Array<'All statuses' | TicketStatus> = ['All statuses', 'Open', 'In Progress', 'Resolved', 'Closed'];
const PRIORITIES: Array<'All priorities' | Priority> = ['All priorities', 'High', 'Medium', 'Low'];
const STATUS_ORDER: TicketStatus[] = ['Open', 'In Progress', 'Resolved', 'Closed'];

export default function SupportTicketsScreen({ onNavigate }: { onNavigate?: (page: AdminPage) => void }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 980;
  const isCompact = width < 400;
  const [tickets, setTickets] = useAdminStoredState<Ticket[]>('examportal_admin_support_tickets_v2', initial);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<(typeof STATUSES)[number]>('All statuses');
  const [priorityFilter, setPriorityFilter] = useState<(typeof PRIORITIES)[number]>('All priorities');
  const visible = useMemo(() => tickets.filter((ticket) => (!query || `${ticket.id} ${ticket.subject} ${ticket.student} ${ticket.category}`.toLowerCase().includes(query.trim().toLowerCase())) && (statusFilter === 'All statuses' || ticket.status === statusFilter) && (priorityFilter === 'All priorities' || ticket.priority === priorityFilter)), [tickets, query, statusFilter, priorityFilter]);
  const counts = useMemo(() => ({ total: tickets.length, open: tickets.filter((ticket) => ticket.status === 'Open').length, progress: tickets.filter((ticket) => ticket.status === 'In Progress').length, resolved: tickets.filter((ticket) => ticket.status === 'Resolved').length, closed: tickets.filter((ticket) => ticket.status === 'Closed').length }), [tickets]);
  const advance = (ticket: Ticket) => {
    const next = STATUS_ORDER[(STATUS_ORDER.indexOf(ticket.status) + 1) % STATUS_ORDER.length];
    setTickets((all) => all.map((item) => item.id === ticket.id ? { ...item, status: next } : item));
  };
  const resetFilters = () => { setQuery(''); setStatusFilter('All statuses'); setPriorityFilter('All priorities'); };
  const chooseStatus = () => Alert.alert('Filter by status', undefined, [...STATUSES.map((value) => ({ text: value, onPress: () => setStatusFilter(value) })), { text: 'Cancel', style: 'cancel' }]);
  const choosePriority = () => Alert.alert('Filter by priority', undefined, [...PRIORITIES.map((value) => ({ text: value, onPress: () => setPriorityFilter(value) })), { text: 'Cancel', style: 'cancel' }]);
  const stats = [
    { key: 'All statuses' as const, label: 'Total Tickets', value: counts.total, color: '#2563EB', background: '#E8F1FF', icon: 'ticket-outline' },
    { key: 'Open' as const, label: 'Open', value: counts.open, color: '#059669', background: '#E6F8F0', icon: 'radio-button-on-outline' },
    { key: 'In Progress' as const, label: 'In Progress', value: counts.progress, color: '#EA580C', background: '#FFF2DF', icon: 'time-outline' },
    { key: 'Resolved' as const, label: 'Resolved', value: counts.resolved, color: '#7C3AED', background: '#F1EAFE', icon: 'checkmark-circle-outline' },
    { key: 'Closed' as const, label: 'Closed', value: counts.closed, color: '#64748B', background: '#EEF1F5', icon: 'close-circle-outline' },
  ];

  return <View style={layout.screen}><ScrollView contentContainerStyle={[layout.content, shell.pageContent]} keyboardShouldPersistTaps="handled">
    <LinearGradient colors={['#101D42', '#4033A8', '#6957FF']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[shell.hero, isCompact && shell.heroCompact]}><View style={shell.heroCopy}><Text style={shell.heroEyebrow}>ADMIN SETTINGS</Text><Text style={shell.heroTitle}>Settings &amp; Support</Text><Text style={shell.heroSubtitle}>Manage your platform and student support.</Text></View><View style={shell.heroIcon}><Ionicons name="settings-outline" size={25} color={COLORS.white}/></View></LinearGradient>
    <View style={shell.mainTabs}><TouchableOpacity onPress={() => onNavigate?.('settings')} style={shell.mainTab}><Ionicons name="settings-outline" size={17} color={COLORS.muted}/><Text style={shell.mainTabText}>Settings</Text></TouchableOpacity><TouchableOpacity style={[shell.mainTab, shell.mainTabActive]}><Ionicons name="help-buoy-outline" size={17} color="#1D5DA8"/><Text style={shell.mainTabTextActive}>Support</Text><Text style={shell.supportCount}>12</Text></TouchableOpacity></View>
    <View style={styles.overviewHead}><View><Text style={layout.sectionTitle}>Support overview</Text><Text style={layout.muted}>Select a card to filter tickets by status.</Text></View><TouchableOpacity onPress={resetFilters} style={styles.viewAll}><Text style={styles.viewAllText}>View all</Text><Ionicons name="arrow-forward" size={15} color={COLORS.purple}/></TouchableOpacity></View>
    <View style={[styles.stats, isWide && styles.statsWide]}>{stats.map((stat) => <TouchableOpacity key={stat.label} onPress={() => setStatusFilter(stat.key)} style={[styles.stat, width >= 620 && !isWide && styles.statTablet, isWide && styles.statWide, { backgroundColor: stat.background, borderColor: `${stat.color}35` }, statusFilter === stat.key && styles.statSelected]}><View style={[styles.statIcon, { backgroundColor: '#FFFFFFB8' }]}><Ionicons name={stat.icon as React.ComponentProps<typeof Ionicons>['name']} size={18} color={stat.color}/></View><View style={styles.statCopy}><Text style={styles.statLabel}>{stat.label}</Text><Text style={styles.statValue}>{stat.value}</Text></View></TouchableOpacity>)}</View>
    <View style={styles.list}><View style={styles.listHead}><View><Text style={layout.sectionTitle}>Recent support tickets</Text><Text style={layout.muted}>Review and follow up on student requests.</Text></View><Text style={styles.listCount}>{visible.length} shown of {tickets.length}</Text></View>
      <View style={styles.toolbar}><View style={styles.searchWrap}><Ionicons name="search-outline" size={17} color={COLORS.muted}/><TextInput value={query} onChangeText={setQuery} placeholder="Search ticket, student or subject" placeholderTextColor={COLORS.muted} style={styles.search}/></View><TouchableOpacity onPress={chooseStatus} style={styles.filterButton}><Text numberOfLines={1} style={styles.filterText}>{statusFilter}</Text><Ionicons name="chevron-down" size={14} color={COLORS.darkGray}/></TouchableOpacity><TouchableOpacity onPress={choosePriority} style={styles.filterButton}><Text numberOfLines={1} style={styles.filterText}>{priorityFilter}</Text><Ionicons name="chevron-down" size={14} color={COLORS.darkGray}/></TouchableOpacity><TouchableOpacity onPress={resetFilters} style={styles.resetButton}><Ionicons name="refresh" size={14} color={COLORS.purple}/><Text style={styles.resetText}>Reset</Text></TouchableOpacity></View>
      {isWide && <View style={styles.tableHeader}><Text style={[styles.tableLabel, styles.idCell]}>TICKET ID</Text><Text style={[styles.tableLabel, styles.studentCell]}>STUDENT</Text><Text style={[styles.tableLabel, styles.categoryCell]}>CATEGORY</Text><Text style={[styles.tableLabel, styles.subjectCell]}>SUBJECT</Text><Text style={[styles.tableLabel, styles.statusCell]}>STATUS</Text><Text style={[styles.tableLabel, styles.priorityCell]}>PRIORITY</Text><Text style={[styles.tableLabel, styles.dateCell]}>DATE</Text></View>}
      {visible.map((ticket) => isWide ? <View key={ticket.id} style={styles.tableRow}><Text style={[styles.tableValue, styles.idCell]}>{ticket.id}</Text><Text style={[styles.tableValue, styles.studentCell]}>{ticket.student}</Text><Text style={[styles.tableValue, styles.categoryCell]}>{ticket.category}</Text><Text style={[styles.tableValue, styles.subjectCell]}>{ticket.subject}</Text><TouchableOpacity onPress={() => advance(ticket)} style={[styles.rowStatus, styles.statusCell]}><Text style={styles.rowStatusText}>{ticket.status}</Text></TouchableOpacity><Text style={[styles.tableValue, styles.priorityCell, styles.priority, ticket.priority === 'High' ? styles.priorityHigh : ticket.priority === 'Medium' ? styles.priorityMedium : styles.priorityLow]}>{ticket.priority}</Text><Text style={[styles.tableValue, styles.dateCell]}>{ticket.date}</Text></View> : <View key={ticket.id} style={styles.ticketCard}><View style={styles.ticketIcon}><Ionicons name="chatbubble-ellipses-outline" size={18} color={COLORS.purple}/></View><View style={styles.copy}><View style={styles.ticketTop}><Text style={styles.subject}>{ticket.subject}</Text><Text style={[styles.priority, ticket.priority === 'High' ? styles.priorityHigh : ticket.priority === 'Medium' ? styles.priorityMedium : styles.priorityLow]}>{ticket.priority}</Text></View><Text style={styles.meta}>{ticket.id}  /  {ticket.student}  /  {ticket.date}</Text><Text style={styles.category}>{ticket.category}</Text><Text style={styles.detail}>{ticket.detail}</Text><TouchableOpacity onPress={() => Alert.alert(ticket.subject, `${ticket.id}\n${ticket.student} / ${ticket.category}\nPriority: ${ticket.priority}\n\n${ticket.detail}`, [{ text: 'Close' }, { text: `Mark ${ticket.status === 'Closed' ? 'open' : ticket.status === 'Open' ? 'in progress' : ticket.status === 'In Progress' ? 'resolved' : 'closed'}`, onPress: () => advance(ticket) }])} style={styles.statusButton}><Text style={styles.status}>{ticket.status}  ›</Text></TouchableOpacity></View></View>)}
      {visible.length === 0 && <Text style={[layout.muted, styles.empty]}>No matching support tickets.</Text>}
    </View>
  </ScrollView></View>;
}
