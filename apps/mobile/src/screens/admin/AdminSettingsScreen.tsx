import { adminSettingsScreenStyles as styles } from '../../theme/admin-settings';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/admin-colors';
import { adminLayout as layout } from '../../theme/admin-layout';
import { ADMIN_SETTINGS_INITIAL_VALUES, ADMIN_SETTINGS_SECTIONS, adminSettingsTheme as theme, type AdminSettingField, type AdminSettingsKey, type AdminSettingsValues } from '../../theme/admin-settings';
import type { AdminPage } from '../../theme/admin-navigation';
import { useAdminStoredState } from './useAdminStoredState';

const SETTINGS_KEY = 'examportal-admin-settings';
export default function AdminSettingsScreen({ onNavigate }: { onNavigate?: (page: AdminPage) => void }) {
  const [values, setValues, ready] = useAdminStoredState<AdminSettingsValues>(SETTINGS_KEY, ADMIN_SETTINGS_INITIAL_VALUES);
  const [activeId, setActiveId] = useState('general');
  const [saved, setSaved] = useState(false);
  const section = useMemo(() => ADMIN_SETTINGS_SECTIONS.find((item) => item.id === activeId) ?? ADMIN_SETTINGS_SECTIONS[0], [activeId]);
  const update = (key: AdminSettingsKey, value: string | boolean) => { setValues((current) => ({ ...current, [key]: value })); setSaved(false); };
  const save = () => { setSaved(true); Alert.alert('Settings saved', 'Your preferences have been saved on this device.'); };

  return <View style={layout.screen}><ScrollView contentContainerStyle={layout.content} keyboardShouldPersistTaps="handled"><Text style={layout.eyebrow}>ADMIN PANEL / WORKSPACE</Text><Text style={layout.title}>Settings</Text><Text style={layout.subtitle}>Configure platform, exam, subscription, payment, notification and security preferences.</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={theme.sectionTabs}>{ADMIN_SETTINGS_SECTIONS.map((item) => <TouchableOpacity key={item.id} onPress={() => setActiveId(item.id)} style={[theme.sectionTab, activeId === item.id && theme.sectionTabActive]}><View style={styles.tabHead}><Ionicons name={item.icon as React.ComponentProps<typeof Ionicons>['name']} size={16} color={activeId === item.id ? COLORS.purple : COLORS.darkGray}/><Text style={[theme.sectionTitle, activeId === item.id && styles.activeTitle]}>{item.label}</Text></View><Text style={theme.sectionHint}>{item.description}</Text></TouchableOpacity>)}</ScrollView>
    <View style={[layout.card, theme.panel]}><View style={styles.sectionHead}><View style={[styles.sectionIcon, { backgroundColor: `${section.color}18` }]}><Ionicons name={section.icon as React.ComponentProps<typeof Ionicons>['name']} size={20} color={section.color}/></View><View style={{ flex: 1 }}><Text style={layout.sectionTitle}>{section.label}</Text><Text style={layout.muted}>{section.description}</Text></View></View>
      {section.fields.map((field) => <SettingField key={`${section.id}-${field.key}`} field={field} value={values[field.key]} onChange={(value) => update(field.key, value)}/>)}
    </View>
    <View style={theme.saveRow}><TouchableOpacity disabled={!ready} onPress={save} style={[layout.button, !ready && styles.disabled]}><Ionicons name="save-outline" size={16} color={COLORS.white}/><Text style={layout.buttonText}>Save changes</Text></TouchableOpacity>{saved && <Text style={theme.saved}>Saved</Text>}</View>
    <TouchableOpacity onPress={() => onNavigate?.('support')} style={[layout.card, theme.supportCard]}><View style={styles.supportIcon}><Ionicons name="headset-outline" size={19} color={COLORS.purple}/></View><View style={{ flex: 1 }}><Text style={layout.sectionTitle}>Support tickets</Text><Text style={layout.muted}>Review learner issues and follow-up requests.</Text></View><Ionicons name="chevron-forward" size={18} color={COLORS.purple}/></TouchableOpacity>
  </ScrollView></View>;
}

function SettingField({ field, value, onChange }: { field: AdminSettingField; value: string | boolean; onChange: (value: string | boolean) => void }) {
  if (field.type === 'toggle') return <View style={theme.toggleRow}><View style={theme.toggleCopy}><Text style={styles.fieldTitle}>{field.label}</Text>{field.hint && <Text style={theme.fieldHint}>{field.hint}</Text>}</View><Switch accessibilityLabel={field.label} value={Boolean(value)} onValueChange={onChange} trackColor={{ false: COLORS.border, true: '#BDB4FF' }} thumbColor={Boolean(value) ? COLORS.purple : COLORS.white}/></View>;
  return <View><Text style={theme.fieldLabel}>{field.label}</Text>{field.type === 'select' ? <View style={theme.choices}>{(field.options ?? []).map((option) => <TouchableOpacity key={option} onPress={() => onChange(option)} style={[theme.choice, value === option && theme.choiceActive]}><Text style={[theme.choiceText, value === option && theme.choiceTextActive]}>{option}</Text></TouchableOpacity>)}</View> : <TextInput value={String(value)} onChangeText={onChange} keyboardType={field.type === 'number' ? 'number-pad' : field.type === 'email' ? 'email-address' : field.type === 'url' ? 'url' : 'default'} autoCapitalize={field.type === 'email' || field.type === 'url' ? 'none' : 'sentences'} multiline={field.type === 'textarea'} style={[layout.input, field.type === 'textarea' && theme.inputArea]} />}</View>;
}

