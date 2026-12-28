import { adminExamsScreenStyles as styles } from '../../theme/admin-exam';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/admin-colors';
import { adminLayout as layout } from '../../theme/admin-layout';
import { adminExamTheme } from '../../theme/admin-exam';
import type { AdminPage } from '../../theme/admin-navigation';
import { createAdminExam, deleteAdminExam, getAdminExams, type AdminExam, updateAdminExam } from '../../services/adminExamService';

type ExamDraft = Omit<AdminExam, 'id'>;
const emptyExam = (): ExamDraft => ({ code: '', name: '', active: true, modes: ['timed'], availability: 'always', startDate: '', endDate: '', duration: 180, totalMarks: 100, negativeMarking: 0 });
const negativeOptions = [{ value: 0, label: 'None' }, { value: 0.25, label: '¼' }, { value: 0.33, label: '⅓' }, { value: 0.5, label: '½' }];

export default function ManageExamsScreen({ onNavigate }: { onNavigate?: (page: AdminPage) => void }) {
  const [exams, setExams] = useState<AdminExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [sort, setSort] = useState<'Default order' | 'Name A–Z' | 'Active first'>('Default order');
  const [draft, setDraft] = useState<ExamDraft | null>(null);
  const [editingId, setEditingId] = useState<AdminExam['id'] | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setExams(await getAdminExams()); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not load exams.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const visible = useMemo(() => {
    const result = exams.filter((exam) => {
    const matchesQuery = `${exam.code} ${exam.name}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesQuery && (filter === 'All' || (filter === 'Active') === exam.active);
    });
    if (sort === 'Name A–Z') result.sort((a, b) => (a.code || a.name).localeCompare(b.code || b.name));
    if (sort === 'Active first') result.sort((a, b) => Number(b.active) - Number(a.active));
    return result;
  }, [exams, filter, query, sort]);
  const liveNow = exams.filter((exam) => exam.active && (exam.availability === 'always' || (exam.availability === 'dateRange' && exam.startDate && exam.endDate && exam.startDate <= new Date().toISOString().slice(0, 10) && exam.endDate >= new Date().toISOString().slice(0, 10)))).length;
  const duplicate = async (exam: AdminExam) => {
    const { id: _id, ...copy } = exam;
    try { await createAdminExam({ ...copy, code: `${exam.code}-COPY`, name: `${exam.name} (Copy)`, active: false }); await load(); }
    catch (reason) { Alert.alert('Could not duplicate exam', reason instanceof Error ? reason.message : 'Check the API connection.'); }
  };

  const openCreate = () => { setEditingId(null); setDraft(emptyExam()); };
  const openEdit = (exam: AdminExam) => { const { id: _id, ...fields } = exam; setEditingId(exam.id); setDraft(fields); };
  const save = async () => {
    if (!draft?.code.trim() || !draft.name.trim()) { Alert.alert('Required fields', 'Enter both exam code and exam name.'); return; }
    if (draft.availability === 'dateRange' && (!draft.startDate || !draft.endDate)) { Alert.alert('Schedule required', 'Enter start and end dates for this exam.'); return; }
    setSaving(true);
    try {
      if (editingId === null) await createAdminExam(draft);
      else await updateAdminExam(editingId, draft);
      setDraft(null);
      await load();
    } catch (reason) { Alert.alert('Could not save exam', reason instanceof Error ? reason.message : 'Check the API connection and try again.'); }
    finally { setSaving(false); }
  };
  const confirmDelete = (exam: AdminExam) => Alert.alert('Delete exam?', `Remove ${exam.name}?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => { try { await deleteAdminExam(exam.id); await load(); } catch (reason) { Alert.alert('Could not delete exam', reason instanceof Error ? reason.message : 'Check the API connection.'); } } },
  ]);
  const setField = <K extends keyof ExamDraft>(key: K, value: ExamDraft[K]) => setDraft((current) => current ? { ...current, [key]: value } : current);
  const toggleMode = (mode: 'timed' | 'sectional') => setDraft((current) => current ? { ...current, modes: current.modes.includes(mode) ? current.modes.filter((item) => item !== mode) : [...current.modes, mode] } : current);

  return <View style={[layout.screen, adminExamTheme.screen]}>
    <ScrollView contentContainerStyle={layout.content} keyboardShouldPersistTaps="handled">
      <Text style={layout.eyebrow}>ADMIN PANEL / CONTENT</Text><Text style={layout.title}>Exams</Text><Text style={layout.subtitle}>Manage exam details, access rules and schedules.</Text>
      <View style={styles.stats}>{[{ label: 'TOTAL EXAMS', value: exams.length }, { label: 'ACTIVE', value: exams.filter((exam) => exam.active).length }, { label: 'INACTIVE', value: exams.filter((exam) => !exam.active).length }, { label: 'LIVE NOW', value: liveNow }].map((item) => <View key={item.label} style={[layout.card, styles.stat]}><Text style={layout.muted}>{item.label}</Text><Text style={styles.statValue}>{item.value}</Text></View>)}</View>
      <View style={styles.toolbar}><TextInput value={query} onChangeText={setQuery} placeholder="Search exams" placeholderTextColor={COLORS.muted} style={[layout.input, styles.search]} /><TouchableOpacity onPress={() => Alert.alert('Sort exams', undefined, [...(['Default order', 'Name A–Z', 'Active first'] as const).map((value) => ({ text: value, onPress: () => setSort(value) })), { text: 'Cancel', style: 'cancel' }])} style={styles.sortButton}><Ionicons name="swap-vertical" size={16} color={COLORS.purple}/><Text style={styles.sortText}>Sort</Text></TouchableOpacity><TouchableOpacity onPress={openCreate} style={layout.button}><Ionicons name="add" size={18} color={COLORS.white} /><Text style={layout.buttonText}>Add</Text></TouchableOpacity></View>
      <View style={styles.filters}>{(['All', 'Active', 'Inactive'] as const).map((item) => <TouchableOpacity key={item} onPress={() => setFilter(item)} style={[styles.filterChip, filter === item && styles.filterChipActive]}><Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text></TouchableOpacity>)}</View>
      {error ? <View style={styles.errorBox}><Ionicons name="cloud-offline-outline" size={22} color={COLORS.red} /><Text style={styles.errorText}>{error}</Text><TouchableOpacity onPress={() => void load()}><Text style={styles.retry}>Retry</Text></TouchableOpacity></View> : null}
      {loading ? <View style={styles.loading}><ActivityIndicator color={COLORS.purple} /><Text style={layout.muted}>Loading exams from API…</Text></View> : visible.map((exam) => <View key={String(exam.id)} style={[layout.card, styles.examCard]}><View style={styles.examHeader}><View style={styles.examBadge}><Text style={styles.examCode}>{exam.code || 'EX'}</Text></View><View style={styles.examCopy}><Text style={styles.examName}>{exam.code || exam.name}</Text><Text style={styles.examMeta}>{exam.duration || 0} min · {exam.totalMarks || 0} marks · {exam.availability === 'always' ? 'Always available' : exam.availability === 'weekly' ? 'Weekly' : `${exam.startDate || '—'} to ${exam.endDate || '—'}`}</Text><View style={styles.modeRow}>{exam.modes.map((mode) => <Text key={mode} style={styles.modeChip}>{mode === 'timed' ? 'Timed Test' : 'Sectional'}</Text>)}</View></View><Switch value={exam.active} onValueChange={async (active) => { try { await updateAdminExam(exam.id, { active }); await load(); } catch (reason) { Alert.alert('Update failed', reason instanceof Error ? reason.message : 'Check the API connection.'); } }} trackColor={{ false: '#d9deea', true: '#b9f0df' }} thumbColor={exam.active ? COLORS.green : '#fff'} /></View><View style={styles.examActions}><Text style={[styles.status, exam.active ? styles.active : styles.inactive]}>{exam.active ? 'Active' : 'Inactive'}</Text><TouchableOpacity onPress={() => openEdit(exam)} style={styles.action}><Ionicons name="create-outline" size={19} color={COLORS.darkGray} /><Text style={styles.actionText}>Edit</Text></TouchableOpacity><TouchableOpacity onPress={() => void duplicate(exam)} style={styles.action}><Ionicons name="copy-outline" size={17} color={COLORS.darkGray} /><Text style={styles.actionText}>Duplicate</Text></TouchableOpacity><TouchableOpacity onPress={() => confirmDelete(exam)} style={styles.action}><Ionicons name="trash-outline" size={18} color={COLORS.red} /><Text style={[styles.actionText, { color: COLORS.red }]}>Delete</Text></TouchableOpacity></View></View>)}
      {!loading && !error && visible.length === 0 ? <View style={[layout.card, styles.empty]}><Ionicons name="file-tray-outline" size={28} color={COLORS.muted} /><Text style={styles.examName}>No exams found</Text><Text style={layout.muted}>Add an exam or change the search/filter.</Text></View> : null}
      <TouchableOpacity onPress={() => onNavigate?.('freeExamPolicy')} style={styles.related}><Text style={styles.relatedText}>Manage free exam access policy</Text><Ionicons name="chevron-forward" size={17} color={COLORS.purple} /></TouchableOpacity><TouchableOpacity onPress={() => onNavigate?.('fmgeTests')} style={styles.related}><Text style={styles.relatedText}>Open FMGE test management</Text><Ionicons name="chevron-forward" size={17} color={COLORS.purple} /></TouchableOpacity>
    </ScrollView>
    <Modal visible={draft !== null} transparent animationType="slide" onRequestClose={() => setDraft(null)}><View style={styles.modalLayer}><TouchableOpacity style={styles.scrim} activeOpacity={1} onPress={() => setDraft(null)} /><ScrollView keyboardShouldPersistTaps="handled" style={styles.modal}><Text style={layout.eyebrow}>{editingId === null ? 'CREATE EXAM' : 'EDIT EXAM'}</Text><Text style={styles.modalTitle}>{editingId === null ? 'Add exam' : 'Update exam'}</Text><Field label="Exam code" value={draft?.code ?? ''} onChangeText={(value) => setField('code', value.toUpperCase())} placeholder="JEE" /><Field label="Exam name" value={draft?.name ?? ''} onChangeText={(value) => setField('name', value)} placeholder="Exam name" /><Field label="Duration (minutes)" value={String(draft?.duration ?? 0)} onChangeText={(value) => setField('duration', Number(value) || 0)} keyboardType="number-pad" /><Field label="Total marks" value={String(draft?.totalMarks ?? 0)} onChangeText={(value) => setField('totalMarks', Number(value) || 0)} keyboardType="number-pad" /><Text style={styles.fieldLabel}>Negative marking</Text><View style={styles.choiceRow}>{negativeOptions.map((option) => <Choice key={option.value} label={option.label} active={draft?.negativeMarking === option.value} onPress={() => setField('negativeMarking', option.value)} />)}</View><Text style={styles.fieldLabel}>Exam mode</Text><View style={styles.choiceRow}>{(['timed', 'sectional'] as const).map((mode) => <Choice key={mode} label={mode === 'timed' ? 'Timed test' : 'Sectional'} active={draft?.modes.includes(mode) ?? false} onPress={() => toggleMode(mode)} />)}</View><Text style={styles.fieldLabel}>Availability</Text><View style={styles.choiceRow}>{(['always', 'dateRange', 'weekly'] as const).map((availability) => <Choice key={availability} label={availability === 'dateRange' ? 'Date range' : availability === 'always' ? 'Always' : 'Weekly'} active={draft?.availability === availability} onPress={() => setField('availability', availability)} />)}</View>{draft?.availability === 'dateRange' ? <View style={styles.dateRow}><Field label="Start date (YYYY-MM-DD)" value={draft.startDate} onChangeText={(value) => setField('startDate', value)} placeholder="2026-12-01" /><Field label="End date (YYYY-MM-DD)" value={draft.endDate} onChangeText={(value) => setField('endDate', value)} placeholder="2026-12-31" /></View> : null}<View style={styles.switchRow}><Text style={styles.fieldLabel}>Exam active</Text><Switch value={draft?.active ?? true} onValueChange={(value) => setField('active', value)} /></View><View style={styles.modalActions}><TouchableOpacity onPress={() => setDraft(null)} style={styles.cancel}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity disabled={saving} onPress={() => void save()} style={[layout.button, saving && styles.disabled]}>{saving ? <ActivityIndicator color={COLORS.white} /> : <Text style={layout.buttonText}>Save exam</Text>}</TouchableOpacity></View></ScrollView></View></Modal>
  </View>;
}

function Field({ label, value, onChangeText, placeholder, keyboardType }: { label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; keyboardType?: 'default' | 'number-pad' }) { return <View><Text style={styles.fieldLabel}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} keyboardType={keyboardType} placeholderTextColor={COLORS.muted} style={layout.input} /></View>; }
function Choice({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) { return <TouchableOpacity onPress={onPress} style={[styles.choice, active && styles.choiceActive]}><Text style={[styles.choiceText, active && styles.choiceTextActive]}>{label}</Text></TouchableOpacity>; }


