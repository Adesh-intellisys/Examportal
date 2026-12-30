import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../theme/admin-colors';
import { adminLayout as layout } from '../../theme/admin-layout';
import { ADMIN_SUBSCRIPTION_EXAMS, ADMIN_SUBSCRIPTION_SAMPLES, normalizeAdminSubscriptions, type AdminSubscription, adminAllSubscriptionsStyles as styles } from '../../theme/admin-subscription';
import { useAdminStoredState } from './useAdminStoredState';

const STORAGE_KEY = 'examportal_admin_subscriptions';
type Tab = 'All' | AdminSubscription['status'];
type SortKey = 'student' | 'amount' | 'startDate';
const formatAmount = (value: number) => `₹${value.toLocaleString('en-IN')}`;
const formatDate = (value: string) => { const date = new Date(`${value}T00:00:00`); return Number.isNaN(date.valueOf()) ? value : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); };

export default function AllSubscriptionsScreen() {
  const [subscriptions, setSubscriptions, subscriptionsReady] = useAdminStoredState<AdminSubscription[]>(STORAGE_KEY, ADMIN_SUBSCRIPTION_SAMPLES);
  const safeSubscriptions = useMemo(() => normalizeAdminSubscriptions(subscriptions, ADMIN_SUBSCRIPTION_SAMPLES), [subscriptions]);
  const [query, setQuery] = useState('');
  const [plan, setPlan] = useState('All');
  const [exam, setExam] = useState('All');
  const [tab, setTab] = useState<Tab>('All');
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'startDate', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [details, setDetails] = useState<AdminSubscription | null>(null);
  const pageSize = 8;
  const planNames = useMemo(() => [...new Set(safeSubscriptions.map((item) => item.plan).filter(Boolean))].sort(), [safeSubscriptions]);
  const counts = useMemo(() => ({ All: safeSubscriptions.length, Active: safeSubscriptions.filter((item) => item.status === 'Active').length, Cancelled: safeSubscriptions.filter((item) => item.status === 'Cancelled').length, Expired: safeSubscriptions.filter((item) => item.status === 'Expired').length }), [safeSubscriptions]);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const rows = safeSubscriptions.filter((item) => (tab === 'All' || item.status === tab) && (plan === 'All' || item.plan === plan) && (exam === 'All' || item.exam === exam) && (!normalized || `${item.student} ${item.id}`.toLowerCase().includes(normalized)));
    const sign = sort.dir === 'asc' ? 1 : -1;
    return rows.sort((a, b) => (sort.key === 'amount' ? a.amount - b.amount : sort.key === 'startDate' ? a.startDate.localeCompare(b.startDate) : a.student.localeCompare(b.student)) * sign);
  }, [safeSubscriptions, query, tab, plan, exam, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  useEffect(() => { if (subscriptionsReady && JSON.stringify(safeSubscriptions) !== JSON.stringify(subscriptions)) setSubscriptions(safeSubscriptions); }, [subscriptions, subscriptionsReady, safeSubscriptions, setSubscriptions]);
  useEffect(() => { setPage(1); setSelected([]); }, [query, tab, plan, exam, sort]);
  useEffect(() => { setPage((value) => Math.min(value, pageCount)); }, [pageCount]);

  const setStatus = (items: AdminSubscription[], status: AdminSubscription['status']) => setSubscriptions((all) => normalizeAdminSubscriptions(all, ADMIN_SUBSCRIPTION_SAMPLES).map((item) => items.some((row) => row.id === item.id) ? { ...item, status } : item));
  const changeStatus = (item: AdminSubscription) => {
    const next = item.status === 'Active' ? 'Cancelled' : 'Active';
    Alert.alert(`${next === 'Active' ? 'Reactivate' : 'Cancel'} subscription?`, `${item.student} · ${item.plan}`, [{ text: 'Back', style: 'cancel' }, { text: next, onPress: () => setStatus([item], next) }]);
  };
  const bulkChange = (status: AdminSubscription['status']) => {
    const targets = safeSubscriptions.filter((item) => selected.includes(item.id) && item.status !== status);
    if (!targets.length) return;
    Alert.alert(`${status === 'Cancelled' ? 'Cancel' : 'Reactivate'} ${targets.length} subscriptions?`, 'The selected records will be updated on this device.', [{ text: 'Back', style: 'cancel' }, { text: 'Confirm', onPress: () => { setStatus(targets, status); setSelected([]); } }]);
  };
  const toggleSort = (key: SortKey) => setSort((value) => ({ key, dir: value.key === key && value.dir === 'asc' ? 'desc' : 'asc' }));
  const clearFilters = () => { setQuery(''); setPlan('All'); setExam('All'); setTab('All'); setSort({ key: 'startDate', dir: 'desc' }); };
  const toggleSelected = (id: string) => setSelected((value) => value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  const allPageSelected = rows.length > 0 && rows.every((item) => selected.includes(item.id));

  return <View style={layout.screen}><ScrollView contentContainerStyle={layout.content} keyboardShouldPersistTaps="handled">
    <Text style={layout.eyebrow}>ADMIN PANEL / BILLING</Text><Text style={layout.title}>All Subscriptions</Text><Text style={layout.subtitle}>Search, filter and manage every student subscription.</Text>
    <View style={styles.statusTabs}>{(['All', 'Active', 'Cancelled', 'Expired'] as const).map((value) => <TouchableOpacity key={value} onPress={() => setTab(value)} style={[styles.statusTab, tab === value && styles.statusTabActive]}><Text style={[styles.statusTabText, tab === value && styles.statusTabTextActive]}>{value} <Text style={[styles.tabCount, tab === value && styles.tabCountActive]}>{counts[value]}</Text></Text></TouchableOpacity>)}</View>
    <View style={[layout.card, styles.filtersCard]}><TextInput value={query} onChangeText={setQuery} placeholder="Search student name" placeholderTextColor={COLORS.muted} style={[layout.input, styles.search]}/><Text style={styles.filterLabel}>PLAN</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>{['All', ...planNames].map((value) => <TouchableOpacity key={value} onPress={() => setPlan(value)} style={[styles.filterChip, plan === value && styles.filterChipActive]}><Text style={[styles.filterChipText, plan === value && styles.filterChipTextActive]}>{value === 'All' ? 'All plans' : value}</Text></TouchableOpacity>)}</ScrollView><Text style={styles.filterLabel}>EXAM</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>{['All', ...ADMIN_SUBSCRIPTION_EXAMS].map((value) => <TouchableOpacity key={value} onPress={() => setExam(value)} style={[styles.filterChip, exam === value && styles.filterChipActive]}><Text style={[styles.filterChipText, exam === value && styles.filterChipTextActive]}>{value === 'All' ? 'All exams' : value}</Text></TouchableOpacity>)}</ScrollView><TouchableOpacity onPress={clearFilters} style={styles.clearButton}><Text style={styles.clearText}>Clear filters</Text></TouchableOpacity></View>
    {selected.length > 0 && <View style={styles.bulkBar}><Text style={styles.bulkCount}>{selected.length} selected</Text><TouchableOpacity onPress={() => bulkChange('Cancelled')} style={styles.bulkCancel}><Text style={styles.bulkCancelText}>Cancel active</Text></TouchableOpacity><TouchableOpacity onPress={() => bulkChange('Active')} style={styles.bulkReactivate}><Text style={styles.bulkReactivateText}>Reactivate</Text></TouchableOpacity><TouchableOpacity onPress={() => setSelected([])}><Text style={styles.clearText}>Clear</Text></TouchableOpacity></View>}
    <View style={[layout.card, styles.recordsCard]}><View style={styles.recordHeader}><Text style={layout.sectionTitle}>Subscription records</Text><TouchableOpacity onPress={() => { const next = !allPageSelected; setSelected((value) => next ? [...new Set([...value, ...rows.map((item) => item.id)])] : value.filter((id) => !rows.some((item) => item.id === id))); }}><Text style={styles.selectAll}>{allPageSelected ? 'Deselect page' : 'Select page'}</Text></TouchableOpacity></View><Text style={styles.resultText}>Showing {rows.length} of {filtered.length} subscriptions</Text><View style={styles.sortRow}><TouchableOpacity onPress={() => toggleSort('student')} style={styles.sortButton}><Text style={styles.sortText}>Student {sort.key === 'student' ? (sort.dir === 'asc' ? '↑' : '↓') : ''}</Text></TouchableOpacity><TouchableOpacity onPress={() => toggleSort('amount')} style={styles.sortButton}><Text style={styles.sortText}>Amount {sort.key === 'amount' ? (sort.dir === 'asc' ? '↑' : '↓') : ''}</Text></TouchableOpacity><TouchableOpacity onPress={() => toggleSort('startDate')} style={styles.sortButton}><Text style={styles.sortText}>Date {sort.key === 'startDate' ? (sort.dir === 'asc' ? '↑' : '↓') : ''}</Text></TouchableOpacity></View>
      {rows.map((item) => <View key={item.id} style={styles.record}><TouchableOpacity onPress={() => toggleSelected(item.id)} style={[styles.checkbox, selected.includes(item.id) && styles.checkboxOn]}><Text style={styles.checkboxText}>{selected.includes(item.id) ? '✓' : ''}</Text></TouchableOpacity><View style={styles.avatar}><Text style={styles.avatarText}>{item.student.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</Text></View><View style={styles.recordCopy}><TouchableOpacity onPress={() => setDetails(item)}><Text style={styles.student}>{item.student}</Text></TouchableOpacity><Text style={styles.recordMeta}>{item.id} · {formatDate(item.startDate)}</Text><View style={styles.pills}><Text style={styles.pill}>{item.plan}</Text><Text style={styles.pill}>{item.exam}</Text></View></View><View style={styles.recordRight}><Text style={styles.amount}>{formatAmount(item.amount)}</Text><Text style={[styles.status, item.status === 'Active' ? styles.active : item.status === 'Cancelled' ? styles.cancelled : styles.expired]}>{item.status}</Text><TouchableOpacity onPress={() => changeStatus(item)} style={styles.rowAction}><Text style={styles.rowActionText}>{item.status === 'Active' ? 'Cancel' : 'Reactivate'}</Text></TouchableOpacity></View></View>)}
      {rows.length === 0 && <Text style={styles.empty}>No subscriptions match these filters.</Text>}
      <View style={styles.pagination}><Text style={styles.resultText}>Page {currentPage} of {pageCount}</Text><View style={styles.paginationButtons}><TouchableOpacity disabled={currentPage === 1} onPress={() => setPage(currentPage - 1)} style={[styles.pageButton, currentPage === 1 && styles.pageDisabled]}><Text style={styles.pageText}>‹</Text></TouchableOpacity><TouchableOpacity disabled={currentPage === pageCount} onPress={() => setPage(currentPage + 1)} style={[styles.pageButton, currentPage === pageCount && styles.pageDisabled]}><Text style={styles.pageText}>›</Text></TouchableOpacity></View></View>
    </View>
  </ScrollView>
  <Modal visible={!!details} transparent animationType="fade" onRequestClose={() => setDetails(null)}><View style={styles.modalBackdrop}><View style={styles.detailModal}><View style={styles.detailHeader}><View><Text style={styles.detailKicker}>SUBSCRIPTION DETAILS</Text><Text style={styles.detailTitle}>{details?.student}</Text></View><TouchableOpacity onPress={() => setDetails(null)} style={styles.close}><Text style={styles.closeText}>×</Text></TouchableOpacity></View>{([['Subscription ID', details?.id], ['Plan', details?.plan], ['Exam', details?.exam], ['Amount', details ? formatAmount(details.amount) : ''], ['Start date', details ? formatDate(details.startDate) : ''], ['Status', details?.status]] as const).map(([label, value]) => <View key={label} style={styles.detailLine}><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue}>{value}</Text></View>)}<TouchableOpacity onPress={() => setDetails(null)} style={styles.doneButton}><Text style={styles.doneText}>Close</Text></TouchableOpacity></View></View></Modal>
  </View>;
}
