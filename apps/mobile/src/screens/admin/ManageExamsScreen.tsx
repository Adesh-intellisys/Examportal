import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Switch, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../theme/admin-colors';
import { adminLayout as layout } from '../../theme/admin-layout';
import { adminExamsScreenStyles as styles } from '../../theme/admin-exam';
import type { AdminPage } from '../../theme/admin-navigation';
import { createAdminExam, deleteAdminExam, getAdminExams, type AdminExam, updateAdminExam } from '../../services/adminExamService';

type ExamDraft = Omit<AdminExam, 'id'>;
type ExamFilter = 'All' | 'Active' | 'Inactive';
type SortOrder = 'Default order' | 'Name A-Z' | 'Active first';

const emptyExam = (): ExamDraft => ({ code: '', name: '', active: true, modes: ['timed'], availability: 'always', startDate: '', endDate: '', duration: 180, totalMarks: 100, negativeMarking: 0 });
const toDraft = ({ id: _id, ...exam }: AdminExam): ExamDraft => ({ ...exam, modes: [...exam.modes] });
const NEGATIVE_OPTIONS = [{ value: 0, label: 'None' }, { value: 0.25, label: '1/4 mark' }, { value: 0.33, label: '1/3 mark' }, { value: 0.5, label: '1/2 mark' }];
const MODES = [{ key: 'timed', label: 'Timed Test', icon: 'timer-outline' as const }, { key: 'sectional', label: 'Sectional', icon: 'layers-outline' as const }];
const AVAILABILITY = [{ key: 'always', label: 'Always on', icon: 'infinite-outline' as const }, { key: 'dateRange', label: 'Date range', icon: 'calendar-outline' as const }, { key: 'weekly', label: 'Weekly', icon: 'repeat-outline' as const }];

function examTone(code: string) {
  const normalized = code.toUpperCase();
  if (normalized.includes('NEET')) return styles.toneGreen;
  if (normalized.includes('CET')) return styles.toneOrange;
  if (normalized.includes('FMGE')) return styles.toneBlue;
  return styles.tonePurple;
}

function examAccent(code: string) {
  const normalized = code.toUpperCase();
  if (normalized.includes('NEET')) return styles.examBadgeGreen;
  if (normalized.includes('CET')) return styles.examBadgeOrange;
  if (normalized.includes('FMGE')) return styles.examBadgeBlue;
  return styles.examBadgePurple;
}

function examInitials(exam: Pick<AdminExam, 'code' | 'name'>) {
  const code = exam.code.trim();
  return code ? code.slice(0, 2).toUpperCase() : (exam.name.trim().slice(0, 2) || 'EX').toUpperCase();
}

function examSubtitle(exam: AdminExam) {
  if (exam.availability === 'always') return 'Always Available';
  if (exam.availability === 'weekly') return 'Weekly';
  return exam.startDate && exam.endDate ? `${exam.startDate} - ${exam.endDate}` : 'Not scheduled';
}

function availabilityNote(exam: ExamDraft) {
  if (exam.availability === 'always') return 'Available to students all the time.';
  if (exam.availability === 'weekly') return 'Repeats every week.';
  if (exam.startDate && exam.endDate) return `Open from ${exam.startDate} to ${exam.endDate}.`;
  return 'Choose a start date and an end date.';
}

export default function ManageExamsScreen({ onNavigate }: { onNavigate?: (page: AdminPage) => void }) {
  const isWide = useWindowDimensions().width >= 1050;
  const [exams, setExams] = useState<AdminExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ExamFilter>('All');
  const [sort, setSort] = useState<SortOrder>('Default order');
  const [selectedId, setSelectedId] = useState<AdminExam['id'] | null>(null);
  const [editingId, setEditingId] = useState<AdminExam['id'] | null>(null);
  const [draft, setDraft] = useState<ExamDraft | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getAdminExams();
      setExams(Array.isArray(result) ? result : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load exams. Check that the API is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const selectedExam = exams.find((exam) => String(exam.id) === String(selectedId)) ?? null;
  const originalExam = exams.find((exam) => String(exam.id) === String(editingId)) ?? null;
  const hasUnsavedChanges = draft !== null && (editingId === null
    ? JSON.stringify(draft) !== JSON.stringify(emptyExam())
    : originalExam !== null && JSON.stringify(draft) !== JSON.stringify(toDraft(originalExam)));
  useEffect(() => {
    if (draft || loading || exams.length === 0) return;
    const next = exams.find((exam) => String(exam.id) === String(selectedId)) ?? exams[0];
    setSelectedId(next.id);
    setEditingId(next.id);
    setDraft(toDraft(next));
  }, [draft, exams, loading, selectedId]);

  const counts = useMemo(() => ({
    All: exams.length,
    Active: exams.filter((exam) => exam.active).length,
    Inactive: exams.filter((exam) => !exam.active).length,
  }), [exams]);

  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const result = exams.filter((exam) => {
      const matchesQuery = `${exam.code} ${exam.name}`.toLowerCase().includes(normalizedQuery);
      const matchesFilter = filter === 'All' || (filter === 'Active') === exam.active;
      return matchesQuery && matchesFilter;
    });
    if (sort === 'Name A-Z') result.sort((a, b) => (a.code || a.name).localeCompare(b.code || b.name));
    if (sort === 'Active first') result.sort((a, b) => Number(b.active) - Number(a.active));
    return result;
  }, [exams, filter, query, sort]);

  const today = new Date().toISOString().slice(0, 10);
  const liveNow = exams.filter((exam) => exam.active && (exam.availability === 'always' || exam.availability === 'weekly' || (exam.startDate && exam.endDate && exam.startDate <= today && exam.endDate >= today))).length;

  const openExam = (exam: AdminExam) => {
    const select = () => {
      setSelectedId(exam.id);
      setEditingId(exam.id);
      setDraft(toDraft(exam));
    };
    if (hasUnsavedChanges) {
      Alert.alert('Discard unsaved changes?', 'Your exam edits have not been saved.', [
        { text: 'Keep editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: select },
      ]);
      return;
    }
    select();
  };

  const openCreate = () => {
    const create = () => {
      setSelectedId(null);
      setEditingId(null);
      setDraft(emptyExam());
    };
    if (hasUnsavedChanges) {
      Alert.alert('Discard unsaved changes?', 'Your exam edits have not been saved.', [
        { text: 'Keep editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: create },
      ]);
      return;
    }
    create();
  };

  const cancelEdit = () => {
    if (editingId === null) {
      const first = exams.find((exam) => String(exam.id) === String(selectedId)) ?? exams[0] ?? null;
      setSelectedId(first?.id ?? null);
      setEditingId(first?.id ?? null);
      setDraft(first ? toDraft(first) : null);
      return;
    }
    const current = exams.find((exam) => String(exam.id) === String(editingId));
    setDraft(current ? toDraft(current) : null);
  };

  const save = async () => {
    if (!draft) return;
    if (!draft.code.trim() || !draft.name.trim()) {
      Alert.alert('Required fields', 'Enter both an exam code and exam name.');
      return;
    }
    if (draft.modes.length === 0) {
      Alert.alert('Choose an exam mode', 'Select Timed Test, Sectional, or both.');
      return;
    }
    if (draft.availability === 'dateRange' && (!draft.startDate || !draft.endDate)) {
      Alert.alert('Schedule required', 'Enter both start and end dates in YYYY-MM-DD format.');
      return;
    }
    if (draft.duration < 0 || draft.duration > 1440 || draft.totalMarks < 0) {
      Alert.alert('Check exam rules', 'Duration must be between 0 and 1440 minutes, and marks cannot be negative.');
      return;
    }
    setSaving(true);
    try {
      const saved = editingId === null ? await createAdminExam(draft) : await updateAdminExam(editingId, draft);
      setExams((current) => editingId === null ? [...current, saved] : current.map((exam) => String(exam.id) === String(editingId) ? saved : exam));
      setSelectedId(saved.id);
      setEditingId(saved.id);
      setDraft(toDraft(saved));
    } catch (reason) {
      Alert.alert('Could not save exam', reason instanceof Error ? reason.message : 'Check the API connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  const duplicate = async (exam: AdminExam) => {
    const { id: _id, ...copy } = exam;
    try {
      const saved = await createAdminExam({ ...copy, code: `${exam.code}-COPY`, name: `${exam.name} (Copy)`, active: false });
      setExams((current) => [...current, saved]);
      openExam(saved);
    } catch (reason) {
      Alert.alert('Could not duplicate exam', reason instanceof Error ? reason.message : 'Check the API connection.');
    }
  };

  const remove = () => {
    if (!selectedExam) return;
    Alert.alert('Delete exam?', `Remove ${selectedExam.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await deleteAdminExam(selectedExam.id);
          const remaining = exams.filter((exam) => String(exam.id) !== String(selectedExam.id));
          setExams(remaining);
          const next = remaining[0] ?? null;
          setSelectedId(next?.id ?? null);
          setEditingId(next?.id ?? null);
          setDraft(next ? toDraft(next) : null);
        } catch (reason) {
          Alert.alert('Could not delete exam', reason instanceof Error ? reason.message : 'Check the API connection.');
        }
      } },
    ]);
  };

  const setField = <K extends keyof ExamDraft>(key: K, value: ExamDraft[K]) => setDraft((current) => current ? { ...current, [key]: value } : current);
  const toggleMode = (mode: 'timed' | 'sectional') => setDraft((current) => current ? { ...current, modes: current.modes.includes(mode) ? current.modes.filter((item) => item !== mode) : [...current.modes, mode] } : current);

  return <View style={[layout.screen, styles.screen]}>
    <ScrollView contentContainerStyle={[layout.content, styles.page]} keyboardShouldPersistTaps="handled">
      <LinearGradient colors={['#101D42', '#35258F', '#6957FF']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.hero}>
        <View style={styles.heroCopy}><Text style={styles.heroTitle}>Exams Management</Text><Text style={styles.heroSubtitle}>Add, edit, and configure exams</Text></View>
        <TouchableOpacity accessibilityRole="button" onPress={openCreate} style={styles.heroButton}><Ionicons name="add" size={18} color={COLORS.purple}/><Text style={styles.heroButtonText}>Add Exam</Text></TouchableOpacity>
      </LinearGradient>

      <View style={[styles.stats, isWide && styles.statsWide]}>{[
        { label: 'Total Exams', value: exams.length, tone: styles.statPurple, icon: 'book-outline' as const, color: COLORS.purple },
        { label: 'Active', value: counts.Active, tone: styles.statGreen, icon: 'checkmark-circle-outline' as const, color: COLORS.green },
        { label: 'Inactive', value: counts.Inactive, tone: styles.statOrange, icon: 'eye-off-outline' as const, color: COLORS.orange },
        { label: 'Live now', value: liveNow, tone: styles.statBlue, icon: 'radio-outline' as const, color: COLORS.blue },
      ].map((item) => <View key={item.label} style={[layout.card, styles.stat, isWide && styles.statWide, item.tone]}><View style={styles.statIcon}><Ionicons name={item.icon} size={18} color={item.color}/></View><View style={styles.statCopy}><Text style={styles.statLabel}>{item.label}</Text><Text style={styles.statValue}>{item.value}</Text></View></View>)}</View>

      {error ? <View style={styles.errorBox}><Ionicons name="cloud-offline-outline" size={21} color={COLORS.red}/><Text style={styles.errorText}>{error}</Text><TouchableOpacity onPress={() => void load()}><Text style={styles.retry}>Retry</Text></TouchableOpacity></View> : null}

      <View style={[styles.examsGrid, isWide && styles.examsGridWide]}>
        <View style={[layout.card, styles.listPanel, isWide && styles.listPanelWide]}>
          <View style={[styles.listTools, isWide && styles.listToolsWide]}>
            <View style={[styles.searchBox, isWide && styles.searchBoxWide]}><Ionicons name="search-outline" size={17} color={COLORS.purple}/><TextInput value={query} onChangeText={setQuery} placeholder="Search exams" placeholderTextColor={COLORS.muted} style={styles.searchInput}/></View>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Sort exams" onPress={() => Alert.alert('Sort exams', undefined, [...(['Default order', 'Name A-Z', 'Active first'] as const).map((value) => ({ text: value, onPress: () => setSort(value) })), { text: 'Cancel', style: 'cancel' }])} style={styles.sortButton}><Text numberOfLines={1} style={styles.sortText}>{sort}</Text><Ionicons name="chevron-down" size={15} color={COLORS.heading}/></TouchableOpacity>
          </View>
          <View style={styles.filters}>{(['All', 'Active', 'Inactive'] as const).map((item) => <TouchableOpacity key={item} onPress={() => setFilter(item)} style={[styles.filterChip, filter === item && styles.filterChipActive]}><Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item} <Text style={filter === item ? styles.filterCountActive : styles.filterCount}>{counts[item]}</Text></Text></TouchableOpacity>)}</View>
          {loading ? <View style={styles.loading}><ActivityIndicator color={COLORS.purple}/><Text style={layout.muted}>Loading exams…</Text></View> : visible.length === 0 ? <View style={styles.emptyList}><Ionicons name="file-tray-outline" size={23} color={COLORS.muted}/><Text style={styles.emptyText}>{exams.length === 0 ? 'No exams yet. Add your first exam.' : 'No exams match your search.'}</Text></View> : <View style={styles.examList}>{visible.map((exam) => {
            const selected = String(exam.id) === String(selectedId);
            const tone = examTone(exam.code);
            return <TouchableOpacity key={String(exam.id)} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => openExam(exam)} activeOpacity={0.88} style={[styles.examItem, selected && styles.examItemSelected, selected && tone]}>
              <View style={[styles.examBadge, examAccent(exam.code)]}><Text style={styles.examCode}>{examInitials(exam)}</Text></View>
              <View style={styles.examCopy}><Text numberOfLines={1} style={styles.examName}>{exam.code || exam.name}</Text><Text numberOfLines={1} style={styles.examMeta}>{examSubtitle(exam)}</Text><View style={styles.modeRow}><Text style={[styles.phaseChip, exam.active ? styles.phaseLive : styles.phaseOff]}>{exam.active ? '● Live' : '● Ended'}</Text>{exam.modes.map((mode) => <Text key={mode} style={styles.modeChip}>{mode === 'timed' ? 'Timed Test' : 'Sectional'}</Text>)}</View></View>
              <View style={[styles.statusBadge, exam.active ? styles.statusActive : styles.statusInactive]}><Text style={[styles.statusText, exam.active ? styles.statusTextActive : styles.statusTextInactive]}>{exam.active ? 'Active' : 'Inactive'}</Text></View>
            </TouchableOpacity>;
          })}</View>}
        </View>

        {draft ? <View style={[layout.card, styles.editorPanel, isWide && styles.editorPanelWide]}>
          <View style={[styles.editorHeader, examTone(draft.code)]}>
            <View style={[styles.examBadge, examAccent(draft.code), styles.editorBadge]}><Text style={styles.examCode}>{examInitials({ code: draft.code, name: draft.name })}</Text></View>
            <View style={styles.editorHeading}><Text style={styles.editorTitle}>{editingId === null ? 'Add New Exam' : `Edit ${selectedExam?.code || draft.code || 'Exam'}`}</Text><Text style={styles.editorSubtitle}>{hasUnsavedChanges ? 'Unsaved changes' : editingId === null ? 'Fill in the exam settings' : 'Update the exam settings'}</Text></View>
            {editingId !== null ? <TouchableOpacity onPress={() => selectedExam && void duplicate(selectedExam)} style={styles.duplicateButton}><Ionicons name="copy-outline" size={15} color={COLORS.darkGray}/><Text style={styles.duplicateText}>Duplicate</Text></TouchableOpacity> : null}
            <View style={styles.activeToggle}><Switch value={draft.active} onValueChange={(active) => setField('active', active)} trackColor={{ false: '#D7DDE8', true: '#B9F0DF' }} thumbColor={draft.active ? COLORS.green : '#FFFFFF'}/><Text style={styles.activeLabel}>{draft.active ? 'Active' : 'Inactive'}</Text></View>
          </View>

          <View style={styles.editorBody}>
            <View style={styles.previewBlock}><Text style={styles.previewLabel}>HOW STUDENTS WILL SEE IT</Text><View style={[styles.previewCard, examTone(draft.code)]}><View style={[styles.examBadge, examAccent(draft.code), styles.previewBadge]}><Text style={styles.examCode}>{examInitials({ code: draft.code, name: draft.name })}</Text></View><View style={styles.previewCopy}><Text numberOfLines={2} style={styles.previewName}>{draft.name.trim() || 'Untitled exam'}</Text><View style={styles.previewChips}><Text style={[styles.phaseChip, draft.active ? styles.phaseLive : styles.phaseOff]}>{draft.availability === 'always' ? '● Always on' : draft.availability === 'weekly' ? '● Weekly' : draft.startDate && draft.endDate ? `${draft.startDate} - ${draft.endDate}` : '● Scheduled'}</Text>{draft.duration > 0 ? <Text style={styles.previewChip}>{Math.floor(draft.duration / 60) > 0 ? `${Math.floor(draft.duration / 60)}h` : `${draft.duration}m`}</Text> : null}{draft.totalMarks > 0 ? <Text style={styles.previewChip}>🏆 {draft.totalMarks} marks</Text> : null}{draft.negativeMarking > 0 ? <Text style={styles.previewChip}>− {draft.negativeMarking} mark</Text> : null}{draft.modes.map((mode) => <Text key={mode} style={styles.previewChip}>{mode === 'timed' ? 'Timed Test' : 'Sectional'}</Text>)}</View></View></View></View>

            <Section icon="document-text-outline" title="Basics">
              <Field label="Exam Name" value={draft.name} onChangeText={(value) => setField('name', value)} placeholder="Enter exam name"/>
              <Field label="Exam code" value={draft.code} onChangeText={(value) => setField('code', value.toUpperCase())} placeholder="e.g. JEE" autoCapitalize="characters"/>
            </Section>

            <Section icon="grid-outline" title="Exam mode">
              <View style={styles.choiceRow}>{MODES.map((mode) => { const active = draft.modes.includes(mode.key); return <Choice key={mode.key} label={mode.label} icon={active ? 'checkmark' : mode.icon} active={active} onPress={() => toggleMode(mode.key)}/>; })}</View>
            </Section>

            <Section icon="options-outline" title="Exam rules">
              <View style={[styles.ruleFields, isWide && styles.ruleFieldsWide]}><Field label="Duration (minutes)" value={draft.duration ? String(draft.duration) : ''} onChangeText={(value) => setField('duration', Math.max(0, Number.parseInt(value || '0', 10) || 0))} placeholder="e.g. 180" keyboardType="number-pad"/><Field label="Total marks" value={draft.totalMarks ? String(draft.totalMarks) : ''} onChangeText={(value) => setField('totalMarks', Math.max(0, Number.parseInt(value || '0', 10) || 0))} placeholder="e.g. 300" keyboardType="number-pad"/></View>
              <Text style={styles.fieldLabel}>Negative marking (per wrong answer)</Text><View style={styles.choiceRow}>{NEGATIVE_OPTIONS.map((option) => <Choice key={option.value} label={option.label} active={draft.negativeMarking === option.value} onPress={() => setField('negativeMarking', option.value)}/>)}</View>
            </Section>

            <Section icon="calendar-outline" title="Scheduling availability">
              <View style={styles.choiceRow}>{AVAILABILITY.map((item) => <Choice key={item.key} label={item.label} icon={item.icon} active={draft.availability === item.key} onPress={() => setField('availability', item.key)}/>)}</View>
              {draft.availability === 'dateRange' ? <View style={[styles.ruleFields, isWide && styles.ruleFieldsWide]}><Field label="Start date (YYYY-MM-DD)" value={draft.startDate} onChangeText={(value) => setField('startDate', value)} placeholder="2026-12-01"/><Field label="End date (YYYY-MM-DD)" value={draft.endDate} onChangeText={(value) => setField('endDate', value)} placeholder="2026-12-31"/></View> : null}
              <View style={styles.availabilityNote}><Ionicons name="information-circle-outline" size={17} color={COLORS.purple}/><Text style={styles.availabilityText}>{availabilityNote(draft)}</Text></View>
            </Section>

            <View style={styles.editorActions}>{editingId !== null ? <TouchableOpacity onPress={remove} style={[styles.actionButton, styles.deleteButton]}><Ionicons name="trash-outline" size={16} color={COLORS.red}/><Text style={[styles.actionButtonText, { color: COLORS.red }]}>Delete Exam</Text></TouchableOpacity> : null}<View style={styles.editorActionSpacer}/><TouchableOpacity onPress={cancelEdit} style={styles.cancelButton}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity disabled={saving} onPress={() => void save()} style={[layout.button, styles.saveButton, saving && styles.disabled]}>{saving ? <ActivityIndicator size="small" color={COLORS.white}/> : <Text style={layout.buttonText}>Save Changes</Text>}</TouchableOpacity></View>
          </View>
        </View> : <View style={[layout.card, styles.noSelection, isWide && styles.editorPanelWide]}><Ionicons name="create-outline" size={22} color={COLORS.purple}/><Text style={styles.noSelectionTitle}>Select an exam to edit</Text><Text style={layout.muted}>Choose an exam from the list or add a new one.</Text><TouchableOpacity onPress={openCreate} style={layout.button}><Text style={layout.buttonText}>Add Exam</Text></TouchableOpacity></View>}
      </View>

      <TouchableOpacity onPress={() => onNavigate?.('freeExamPolicy')} style={styles.related}><Text style={styles.relatedText}>Manage free exam access policy</Text><Ionicons name="chevron-forward" size={17} color={COLORS.purple}/></TouchableOpacity>
      <TouchableOpacity onPress={() => onNavigate?.('fmgeTests')} style={styles.related}><Text style={styles.relatedText}>Open FMGE test management</Text><Ionicons name="chevron-forward" size={17} color={COLORS.purple}/></TouchableOpacity>
    </ScrollView>
  </View>;
}

function Section({ icon, title, children }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; children: React.ReactNode }) {
  return <View style={styles.section}><View style={styles.sectionTitleRow}><View style={styles.sectionIcon}><Ionicons name={icon} size={14} color={COLORS.purple}/></View><Text style={styles.sectionTitle}>{title}</Text></View>{children}</View>;
}

function Field({ label, value, onChangeText, placeholder, keyboardType = 'default', autoCapitalize = 'sentences' }: { label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; keyboardType?: 'default' | 'number-pad'; autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters' }) {
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} keyboardType={keyboardType} autoCapitalize={autoCapitalize} placeholderTextColor={COLORS.muted} style={styles.input}/></View>;
}

function Choice({ label, icon, active, onPress }: { label: string; icon?: React.ComponentProps<typeof Ionicons>['name']; active: boolean; onPress: () => void }) {
  return <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={[styles.choice, active && styles.choiceActive]}>{icon ? <Ionicons name={icon} size={14} color={active ? COLORS.white : COLORS.purple}/> : null}<Text style={[styles.choiceText, active && styles.choiceTextActive]}>{label}</Text></TouchableOpacity>;
}
