import { adminSettingsScreenStyles as styles } from '../../theme/admin-settings';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Switch, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../theme/admin-colors';
import { adminLayout as layout } from '../../theme/admin-layout';
import { ADMIN_SETTINGS_INITIAL_VALUES, ADMIN_SETTINGS_SECTIONS, adminSettingsResponsiveStyles as responsive, adminSettingsTheme as theme, type AdminSettingField, type AdminSettingsKey, type AdminSettingsValues } from '../../theme/admin-settings';
import type { AdminPage } from '../../theme/admin-navigation';
import { useAdminStoredState } from './useAdminStoredState';

const SETTINGS_KEY = 'examportal-admin-settings';
export default function AdminSettingsScreen({ onNavigate }: { onNavigate?: (page: AdminPage) => void }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const isTablet = width >= 600;
  const [values, setValues, ready] = useAdminStoredState<AdminSettingsValues>(SETTINGS_KEY, ADMIN_SETTINGS_INITIAL_VALUES);
  const [activeId, setActiveId] = useState('general');
  const [saved, setSaved] = useState(false);
  const section = useMemo(() => ADMIN_SETTINGS_SECTIONS.find((item) => item.id === activeId) ?? ADMIN_SETTINGS_SECTIONS[0], [activeId]);
  const update = (key: AdminSettingsKey, value: string | boolean) => { setValues((current) => ({ ...current, [key]: value })); setSaved(false); };
  const save = () => { setSaved(true); Alert.alert('Settings saved', 'Your preferences have been saved on this device.'); };

  return <View style={layout.screen}><ScrollView contentContainerStyle={[layout.content, responsive.pageContent]} keyboardShouldPersistTaps="handled">
    <LinearGradient colors={['#101D42', '#4033A8', '#6957FF']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[responsive.hero, width < 400 && responsive.heroCompact]}><View style={responsive.heroCopy}><Text style={responsive.heroEyebrow}>ADMIN SETTINGS</Text><Text style={responsive.heroTitle}>Settings &amp; Support</Text><Text style={responsive.heroSubtitle}>Manage your platform and student support.</Text></View><View style={responsive.heroIcon}><Ionicons name="settings-outline" size={25} color={COLORS.white}/></View></LinearGradient>
    <View style={responsive.mainTabs}><TouchableOpacity style={[responsive.mainTab, responsive.mainTabActive]}><Ionicons name="settings-outline" size={17} color={COLORS.blue}/><Text style={responsive.mainTabTextActive}>Settings</Text></TouchableOpacity><TouchableOpacity onPress={() => onNavigate?.('support')} style={responsive.mainTab}><Ionicons name="help-buoy-outline" size={17} color={COLORS.muted}/><Text style={responsive.mainTabText}>Support</Text><Text style={responsive.supportCount}>12</Text></TouchableOpacity></View>
    <Text style={responsive.sectionHeading}>Settings sections</Text>
    <View style={[theme.sectionTabs, responsive.sectionTabsGrid, !isTablet && responsive.sectionTabsMobile, isTablet && responsive.sectionTabsTablet, isWide && responsive.sectionTabsWide]}>{ADMIN_SETTINGS_SECTIONS.map((item) => <TouchableOpacity key={item.id} onPress={() => setActiveId(item.id)} style={[theme.sectionTab, !isTablet && responsive.sectionTabMobile, isTablet && responsive.sectionTabTablet, isWide && responsive.sectionTabWide, activeId === item.id && theme.sectionTabActive, activeId === item.id && responsive.sectionTabSelected]}><View style={[responsive.sectionIcon, { backgroundColor: `${item.color}18` }]}><Ionicons name={item.icon as React.ComponentProps<typeof Ionicons>['name']} size={20} color={item.color}/></View><Text style={[theme.sectionTitle, activeId === item.id && styles.activeTitle]}>{item.label}</Text></TouchableOpacity>)}</View>
    <View style={[layout.card, theme.panel, responsive.settingsPanel]}><View style={styles.sectionHead}><View style={[styles.sectionIcon, { backgroundColor: `${section.color}18` }]}><Ionicons name={section.icon as React.ComponentProps<typeof Ionicons>['name']} size={20} color={section.color}/></View><View style={{ flex: 1 }}><Text style={layout.sectionTitle}>{section.label}</Text><Text style={layout.muted}>{section.description}</Text></View><TouchableOpacity disabled={!ready} onPress={save} style={[layout.button, responsive.saveButton, !ready && styles.disabled]}><Ionicons name="save-outline" size={15} color={COLORS.white}/><Text style={responsive.saveButtonText}>Save Changes</Text></TouchableOpacity></View>
      <View style={[responsive.fieldsGrid, isWide && responsive.fieldsGridWide]}>{section.fields.map((field) => <SettingField key={`${section.id}-${field.key}`} field={field} value={values[field.key]} wide={isWide} onChange={(value) => update(field.key, value)}/>)}</View>
    </View>
    {saved && <Text style={responsive.saved}>Settings saved on this device.</Text>}
    <TouchableOpacity onPress={() => onNavigate?.('support')} style={[layout.card, theme.supportCard]}><View style={styles.supportIcon}><Ionicons name="headset-outline" size={19} color={COLORS.purple}/></View><View style={{ flex: 1 }}><Text style={layout.sectionTitle}>Support tickets</Text><Text style={layout.muted}>Review learner issues and follow-up requests.</Text></View><Ionicons name="chevron-forward" size={18} color={COLORS.purple}/></TouchableOpacity>
  </ScrollView></View>;
}

function SettingField({ field, value, onChange, wide }: { field: AdminSettingField; value: string | boolean; onChange: (value: string | boolean) => void; wide: boolean }) {
  const fieldStyle = [responsive.settingField, wide && responsive.settingFieldWide, wide && (field.type === 'textarea' || field.type === 'toggle') && responsive.settingFieldFull];
  if (field.type === 'toggle') return <View style={[theme.toggleRow, fieldStyle]}><View style={theme.toggleCopy}><Text style={styles.fieldTitle}>{field.label}</Text>{field.hint && <Text style={theme.fieldHint}>{field.hint}</Text>}</View><Switch accessibilityLabel={field.label} value={Boolean(value)} onValueChange={onChange} trackColor={{ false: COLORS.border, true: '#BDB4FF' }} thumbColor={Boolean(value) ? COLORS.purple : COLORS.white}/></View>;
  return <View style={fieldStyle}><Text style={theme.fieldLabel}>{field.label}</Text>{field.type === 'select' ? <View style={theme.choices}>{(field.options ?? []).map((option) => <TouchableOpacity key={option} onPress={() => onChange(option)} style={[theme.choice, value === option && theme.choiceActive]}><Text style={[theme.choiceText, value === option && theme.choiceTextActive]}>{option}</Text></TouchableOpacity>)}</View> : <TextInput value={String(value)} onChangeText={onChange} keyboardType={field.type === 'number' ? 'number-pad' : field.type === 'email' ? 'email-address' : field.type === 'url' ? 'url' : 'default'} autoCapitalize={field.type === 'email' || field.type === 'url' ? 'none' : 'sentences'} multiline={field.type === 'textarea'} style={[layout.input, field.type === 'textarea' && theme.inputArea]} />}</View>;
}

