import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/admin-colors';
import { adminLayout as layout } from '../../theme/admin-layout';
import type { AdminPage } from '../../theme/admin-navigation';

export type AdminManagementConfig = {
  title: string;
  category: string;
  description: string;
  addLabel: string;
  initialItems: string[];
  details: string;
  relatedPages?: Array<{ id: AdminPage; label: string; description: string }>;
};

export default function AdminManagementScreen({ config, onNavigate }: { config: AdminManagementConfig; onNavigate?: (page: AdminPage) => void }) {
  const [items, setItems] = useState(config.initialItems);
  const [storageReady, setStorageReady] = useState(false);
  const storageKey = `examportal_admin_${config.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const filtered = useMemo(() => items.map((item, index) => ({ item, index })).filter(({ item }) => item.toLowerCase().includes(query.trim().toLowerCase())), [items, query]);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey).then((saved) => {
      if (!active) return;
      if (saved) {
        try {
          const parsed: unknown = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) setItems(parsed);
        } catch { /* Keep the bundled starter list if local data is invalid. */ }
      }
      setStorageReady(true);
    }).catch(() => { if (active) setStorageReady(true); });
    return () => { active = false; };
  }, [storageKey]);

  useEffect(() => {
    if (storageReady) AsyncStorage.setItem(storageKey, JSON.stringify(items)).catch(() => Alert.alert('Save failed', 'Could not save this list on the device.'));
  }, [items, storageKey, storageReady]);

  const openNew = () => { setEditing(null); setDraft(''); setModalOpen(true); };
  const openEdit = (index: number) => { setEditing(index); setDraft(items[index]); setModalOpen(true); };
  const save = () => {
    const value = draft.trim();
    if (!value) { Alert.alert('Required', `Enter a ${config.title.toLowerCase()} name.`); return; }
    if (editing === null) setItems((current) => [value, ...current]);
    else setItems((current) => current.map((item, index) => index === editing ? value : item));
    setModalOpen(false);
  };
  const remove = (index: number) => Alert.alert('Delete item?', 'This item will be removed from the mobile admin list.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index)) },
  ]);

  return <View style={layout.screen}>
    <ScrollView contentContainerStyle={layout.content} keyboardShouldPersistTaps="handled">
      <Text style={layout.eyebrow}>ADMIN PANEL / {config.category.toUpperCase()}</Text>
      <Text style={layout.title}>{config.title}</Text>
      <Text style={layout.subtitle}>{config.description}</Text>

      <View style={styles.stats}>
        <View style={[layout.card, styles.stat]}><Text style={layout.muted}>TOTAL</Text><Text style={styles.statValue}>{items.length}</Text></View>
        <View style={[layout.card, styles.stat]}><Text style={layout.muted}>SHOWING</Text><Text style={styles.statValue}>{filtered.length}</Text></View>
      </View>

      <View style={styles.toolbar}><TextInput value={query} onChangeText={setQuery} placeholder={`Search ${config.title.toLowerCase()}...`} placeholderTextColor={COLORS.muted} style={[layout.input, styles.search]} /><TouchableOpacity onPress={openNew} style={layout.button}><Ionicons name="add" size={19} color={COLORS.white} /><Text style={layout.buttonText}>{config.addLabel}</Text></TouchableOpacity></View>

      <View style={[layout.card, styles.listCard]}>
        <View style={styles.listHeading}><View style={styles.headingIcon}><Ionicons name="layers-outline" size={19} color={COLORS.purple} /></View><View style={styles.headingCopy}><Text style={layout.sectionTitle}>{config.title} list</Text><Text style={layout.muted}>{config.details}</Text></View></View>
        {filtered.length ? filtered.map(({ item, index }) => {
          return <View key={`${storageKey}-${index}`} style={styles.row}>
            <View style={styles.rowIcon}><Ionicons name="document-text-outline" size={18} color={COLORS.blue} /></View>
            <View style={styles.rowCopy}><Text style={styles.itemTitle}>{item}</Text><Text style={styles.itemMeta}>Saved on this device</Text></View>
            <TouchableOpacity accessibilityLabel={`Edit ${item}`} onPress={() => openEdit(index)} style={styles.action}><Ionicons name="create-outline" size={19} color={COLORS.darkGray} /></TouchableOpacity>
            <TouchableOpacity accessibilityLabel={`Delete ${item}`} onPress={() => remove(index)} style={styles.action}><Ionicons name="trash-outline" size={19} color={COLORS.red} /></TouchableOpacity>
          </View>;
        }) : <View style={styles.empty}><Ionicons name="search-outline" size={25} color={COLORS.muted} /><Text style={styles.emptyTitle}>No matching items</Text><Text style={layout.muted}>Try another search or add a new item.</Text></View>}
        {!!config.relatedPages?.length && <View style={styles.related}><Text style={styles.relatedTitle}>MORE IN THIS SECTION</Text>{config.relatedPages.map((related) => <TouchableOpacity key={related.id} onPress={() => onNavigate?.(related.id)} style={styles.relatedRow}><View style={styles.relatedCopy}><Text style={styles.relatedLabel}>{related.label}</Text><Text style={layout.muted}>{related.description}</Text></View><Ionicons name="chevron-forward" size={18} color={COLORS.purple} /></TouchableOpacity>)}</View>}
      </View>
      <Text style={styles.footer}>EXAMHUB ADMIN · MOBILE WORKSPACE</Text>
    </ScrollView>

    <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
      <View style={styles.modalLayer}><TouchableOpacity style={styles.scrim} activeOpacity={1} onPress={() => setModalOpen(false)} /><View style={styles.modal}>
        <Text style={layout.eyebrow}>{editing === null ? 'CREATE NEW' : 'UPDATE ITEM'}</Text><Text style={styles.modalTitle}>{editing === null ? config.addLabel : `Edit ${config.title}`}</Text>
        <Text style={styles.fieldLabel}>Name</Text><TextInput autoFocus value={draft} onChangeText={setDraft} placeholder={`Enter ${config.title.toLowerCase()} name`} placeholderTextColor={COLORS.muted} style={layout.input} />
        <View style={styles.modalActions}><TouchableOpacity onPress={() => setModalOpen(false)} style={styles.cancel}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity onPress={save} style={layout.button}><Text style={layout.buttonText}>Save</Text></TouchableOpacity></View>
      </View></View>
    </Modal>
  </View>;
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 10, marginTop: 20 }, stat: { flex: 1, minHeight: 90, justifyContent: 'center' }, statValue: { color: COLORS.heading, fontSize: 25, fontWeight: '800', marginTop: 5 },
  toolbar: { flexDirection: 'row', gap: 9, marginTop: 15, marginBottom: 14 }, search: { flex: 1 }, listCard: { padding: 14 }, listHeading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 5 }, headingIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#F0EDFF', alignItems: 'center', justifyContent: 'center' }, headingCopy: { flex: 1 },
  row: { minHeight: 67, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.border, gap: 9 }, rowIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#EEF6FF', alignItems: 'center', justifyContent: 'center' }, rowCopy: { flex: 1 }, itemTitle: { color: COLORS.heading, fontSize: 13, fontWeight: '700' }, itemMeta: { color: COLORS.muted, fontSize: 10, marginTop: 4 }, action: { width: 33, height: 38, alignItems: 'center', justifyContent: 'center' },
  related: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 14, marginTop: 5 }, relatedTitle: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1, marginBottom: 5 }, relatedRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 8 }, relatedCopy: { flex: 1 }, relatedLabel: { color: COLORS.heading, fontWeight: '700', fontSize: 12, marginBottom: 3 },
  empty: { alignItems: 'center', padding: 24, gap: 6 }, emptyTitle: { color: COLORS.heading, fontWeight: '700' }, footer: { color: COLORS.muted, fontSize: 9, textAlign: 'center', marginTop: 20, letterSpacing: 1 },
  modalLayer: { flex: 1, justifyContent: 'center', padding: 22 }, scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(7,21,45,0.58)' }, modal: { padding: 20, borderRadius: 18, backgroundColor: COLORS.white }, modalTitle: { color: COLORS.heading, fontSize: 21, fontWeight: '800', marginTop: 5 }, fieldLabel: { color: COLORS.darkGray, fontSize: 12, fontWeight: '700', marginTop: 20, marginBottom: 7 }, modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 9, marginTop: 18 }, cancel: { minHeight: 44, paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.border, borderRadius: 11, justifyContent: 'center' }, cancelText: { color: COLORS.darkGray, fontWeight: '700' },
});
