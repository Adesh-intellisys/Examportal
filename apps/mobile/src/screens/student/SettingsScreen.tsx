import React, { useEffect, useState } from "react";
import { Image, Modal, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Float from "../../components/common/Float";
import Reveal from "../../components/common/Reveal";
import Shine from "../../components/common/Shine";
import { styles } from "../../theme/settings";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
type Section = "account" | "privacy" | "password" | "notifications" | "security" | "logout";
type PasswordKey = "current" | "next" | "confirm";

/* ---------- Dummy data ---------- */
const PROFILE = {
  name: "Vedika Sapkal",
  email: "vedikasapkal@gmail.com",
  phone: "+91 98765 43210",
  role: "Student",
  status: "Active",
};
const PROFILE_STORAGE_KEY = "student-profile";

const INFO_TILES: { icon?: IconName; emoji?: string; title: string; value: string }[] = [
  { emoji: "🎓", title: "Academic Details", value: "B.Tech – Information Technology (2023 – 2026)" },
  { icon: "calendar", title: "Joined On", value: "15 Jan 2025" },
];

const ACTIVITIES: {
  id: number; activity: string; time: string; status: string; fg: string; bg: string;
  icon: IconName; dotFg: string; dotBg: string; statusIcon: IconName;
}[] = [
  { id: 1, activity: "Logged in", time: "03 Nov 2026, 10:45 AM", status: "Success", fg: "#087C57", bg: "#D7F5E8", icon: "checkmark", dotFg: "#fff", dotBg: "#1FA971", statusIcon: "checkmark" },
  { id: 2, activity: "Attempted Mock Test", time: "02 Nov 2026, 07:20 PM", status: "Completed", fg: "#1D5FD1", bg: "#DBE9FF", icon: "checkmark", dotFg: "#fff", dotBg: "#2F7CF6", statusIcon: "checkmark" },
  { id: 3, activity: "Viewed Result", time: "01 Nov 2026, 06:15 PM", status: "Viewed", fg: "#5535CB", bg: "#EBE7FF", icon: "eye", dotFg: "#5535CB", dotBg: "#EBE7FF", statusIcon: "chevron-down" },
];

const INITIAL_DEVICES = [
  { id: "current", name: "This device", detail: "Android · App · Pune, India · Active now", icon: "📱" },
  { id: "laptop", name: "Windows Laptop", detail: "Chrome · Pune, India · 02 Nov 2026", icon: "💻" },
  { id: "tablet", name: "iPad Air", detail: "Safari · Mumbai, India · 24 Oct 2026", icon: "📲" },
];

/* Order matches the design */
const sections: { id: Section; label: string; icon: IconName; tint: string; chip: string; desc: string }[] = [
  { id: "account", label: "Account Settings", icon: "person", tint: "#5535CB", chip: "#E9E6FF", desc: "View and manage your account details" },
  { id: "privacy", label: "Privacy Settings", icon: "shield-checkmark", tint: "#3B5BDB", chip: "#E3E9FF", desc: "Control profile visibility and data sharing" },
  { id: "password", label: "Password Settings", icon: "key", tint: "#F08C00", chip: "#FFEFD5", desc: "Change your password" },
  { id: "notifications", label: "Notification Settings", icon: "notifications", tint: "#F08C00", chip: "#FFEFD5", desc: "Choose how you want to be notified" },
  { id: "security", label: "Security Settings", icon: "lock-closed", tint: "#4B3CC1", chip: "#E4E1FF", desc: "Two-factor authentication and trusted devices" },
  { id: "logout", label: "Logout", icon: "log-out", tint: "#E03131", chip: "#FFE3E3", desc: "Sign out of your account" },
];

function updatePreference<T extends Record<string, boolean>>(
  setPreferences: React.Dispatch<React.SetStateAction<T>>,
  key: keyof T,
  value: boolean,
) {
  setPreferences((current) => ({ ...current, [key]: value }));
}

function PreferenceToggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={styles.preferenceRow}
    >
      <View style={styles.preferenceText}>
        <Text style={styles.preferenceTitle}>{label}</Text>
        <Text style={styles.preferenceDescription}>{description}</Text>
      </View>
      <View style={[styles.switchTrack, value && styles.switchTrackOn]}>
        <View style={[styles.switchThumb, value && styles.switchThumbOn]} />
      </View>
    </Pressable>
  );
}

/* Password input with working show / hide eye icon */
function PasswordField({
  label,
  value,
  onChangeText,
  visible,
  onToggle,
  autoComplete,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete: "current-password" | "new-password";
}) {
  return (
    <View>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputWrap}>
        <TextInput
          accessibilityLabel={label}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={autoComplete}
          value={value}
          onChangeText={onChangeText}
          style={styles.inputWithEye}
        />
        <Pressable
          onPress={onToggle}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          style={styles.eyeButton}
        >
          <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={19} color="#65738B" />
        </Pressable>
      </View>
    </View>
  );
}

type Props = { onLogout?: () => void; onStartExam?: () => void };

export default function SettingsScreen({ onLogout, onStartExam }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const [active, setActive] = useState<Section>("account");
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [profile, setProfile] = useState(PROFILE);
  const [profileDraft, setProfileDraft] = useState(PROFILE);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ type: "error" | "ok"; text: string } | null>(null);
  const [notifications, setNotifications] = useState({ email: true, sms: false, push: true });
  const [privacy, setPrivacy] = useState({ profileVisible: true, shareProgress: false, analytics: true });
  const [twoFactor, setTwoFactor] = useState(false);
  const [devices, setDevices] = useState(INITIAL_DEVICES);
  const [password, setPassword] = useState({ current: "", next: "", confirm: "" });
  const [showPassword, setShowPassword] = useState<Record<PasswordKey, boolean>>({
    current: false,
    next: false,
    confirm: false,
  });
  const [passwordMessage, setPasswordMessage] = useState<{ type: "error" | "ok"; text: string } | null>(null);

  const toggleVisibility = (key: PasswordKey) =>
    setShowPassword((current) => ({ ...current, [key]: !current[key] }));

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(PROFILE_STORAGE_KEY)
      .then((saved) => {
        if (!mounted || !saved) return;
        const parsed: unknown = JSON.parse(saved);
        if (
          !parsed || typeof parsed !== "object" ||
          !("name" in parsed) || !("email" in parsed) || !("phone" in parsed) ||
          typeof parsed.name !== "string" || typeof parsed.email !== "string" || typeof parsed.phone !== "string"
        ) {
          throw new Error("Saved profile data is invalid.");
        }
        const nextProfile = { ...PROFILE, name: parsed.name, email: parsed.email, phone: parsed.phone };
        setProfile(nextProfile);
        setProfileDraft(nextProfile);
      })
      .catch((error: unknown) => {
        console.error("Unable to load saved student profile.", error);
        if (mounted) setProfileMessage({ type: "error", text: "Unable to load saved profile details." });
      });
    return () => { mounted = false; };
  }, []);

  const saveProfile = async () => {
    const nextProfile = {
      ...profileDraft,
      name: profileDraft.name.trim(),
      email: profileDraft.email.trim(),
      phone: profileDraft.phone.trim(),
    };
    if (!nextProfile.name) {
      setProfileMessage({ type: "error", text: "Enter your name before saving." });
      return;
    }
    if (nextProfile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextProfile.email)) {
      setProfileMessage({ type: "error", text: "Enter a valid email address." });
      return;
    }
    try {
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(nextProfile));
    } catch (error) {
      console.error("Unable to save student profile.", error);
      setProfileMessage({ type: "error", text: "Unable to save your profile on this device." });
      return;
    }
    setProfile(nextProfile);
    setEditingProfile(false);
    setProfileMessage({ type: "ok", text: "Profile saved on this device." });
  };

  const startEdit = () => {
    setProfileDraft(profile);
    setEditingProfile(true);
    setProfileMessage(null);
  };

  const cancelProfileEdit = () => {
    setProfileDraft(profile);
    setEditingProfile(false);
    setProfileMessage(null);
  };

  const submitPassword = () => {
    if (!password.current || !password.next || !password.confirm) {
      setPasswordMessage({ type: "error", text: "Complete all password fields before continuing." });
    } else if (password.next.length < 8) {
      setPasswordMessage({ type: "error", text: "Your new password must be at least 8 characters." });
    } else if (password.next !== password.confirm) {
      setPasswordMessage({ type: "error", text: "The new password and confirmation do not match." });
    } else {
      setPasswordMessage({ type: "ok", text: "Password updated successfully (demo)." });
      setPassword({ current: "", next: "", confirm: "" });
      setShowPassword({ current: false, next: false, confirm: false });
    }
  };

  const confirmLogout = () => {
    setLogoutVisible(false);
    onLogout?.();
  };

  const section = sections.find((item) => item.id === active)!;

  const promoCard = (
    <View style={wide ? styles.promoWide : styles.promo}>
      <Text style={wide ? styles.promoTrophyWide : styles.promoTrophy}>🏆</Text>
      <View style={[styles.promoCopy, wide && styles.promoCopyWide]}>
        <Text style={styles.promoTitle}>Achieve More</Text>
        <Text style={[styles.promoText, wide && { textAlign: "center" }]}>Keep learning and reach your goals!</Text>
        <Pressable onPress={onStartExam} style={[styles.promoButton, wide && styles.promoButtonWide]}>
          <Text style={styles.promoButtonText}>Start Exam</Text>
          <Ionicons name="arrow-forward" size={13} color="#fff" />
        </Pressable>
      </View>
    </View>
  );

  return (
    <>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        {/* ===== Hero ===== */}
        <Reveal variant="up">
          <LinearGradient
            colors={["#EEECFF", "#E3EDFF", "#F4EEFF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <View style={styles.heroIcon}>
              <Ionicons name="settings" size={28} color="#5535CB" />
            </View>
            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle}>Settings</Text>
              <Text style={styles.heroDescription}>Update your personal information and account details.</Text>
            </View>
            <Float distance={5} duration={2800} style={styles.heroArtWrap}>
              <Image source={require("../../../assets/account-settings.png")} style={styles.heroArt} resizeMode="contain" accessibilityLabel="Settings illustration" />
            </Float>
            <Shine duration={2200} pause={1800} opacity={0.28} barWidth={58} />
          </LinearGradient>
        </Reveal>

        <View style={wide ? styles.layoutWide : styles.layoutStack}>
        {/* ===== Left column: nav (+ promo on wide screens) ===== */}
        <View style={wide ? styles.sideWide : styles.sideStack}>
        <View style={[styles.sectionNav, wide && styles.sectionNavWide]}>
          {sections.map((item) => {
            const isActive = active === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => (item.id === "logout" ? setLogoutVisible(true) : setActive(item.id))}
                style={[styles.sectionButton, wide && styles.sectionButtonWide, isActive && styles.sectionButtonActive]}
              >
                <View style={[styles.sectionIconWrap, { backgroundColor: item.chip }, isActive && styles.sectionIconWrapActive]}>
                  <Ionicons name={item.icon} size={17} color={isActive ? "#fff" : item.tint} />
                </View>
                <Text numberOfLines={2} style={[styles.sectionLabel, isActive && styles.sectionLabelActive]}>{item.label}</Text>
                {isActive && wide && <Ionicons name="chevron-forward" size={18} color="#fff" />}
                {isActive && <Shine duration={1000} pause={1500} opacity={0.45} barWidth={40} />}
              </Pressable>
            );
          })}
        </View>

        {wide && promoCard}
        </View>

        {/* ===== Content ===== */}
        <View style={wide ? styles.mainWide : styles.mainStack}>
        <Reveal key={active} variant="up" style={styles.cardReveal}>
          {/* ---- ACCOUNT ---- */}
          {active === "account" && (
            <View style={{ gap: 12 }}>
              <View style={styles.accountInfo}>
                <LinearGradient
                  colors={["#4830BD", "#6950DF", "#7D6AF0"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.accountInfoHeader}
                >
                  <View style={styles.accountInfoIcon}>
                    <Ionicons name="person" size={22} color="#5535CB" />
                  </View>
                  <View style={styles.accountInfoCopy}>
                    <Text style={styles.accountInfoTitle}>Account Information</Text>
                    <Text style={styles.accountInfoSubtitle}>{section.desc}</Text>
                  </View>
                  {editingProfile ? (
                    <View style={styles.editActions}>
                      <Pressable onPress={saveProfile} style={styles.editButton}>
                        <Ionicons name="checkmark" size={13} color="#2F1D96" />
                        <Text style={styles.editButtonText}>Save</Text>
                      </Pressable>
                      <Pressable onPress={cancelProfileEdit} style={styles.cancelEditButton}>
                        <Text style={styles.cancelEditText}>Cancel</Text>
                      </Pressable>
                    </View>
                  ) : (
                    <Pressable onPress={startEdit} style={styles.editButton}>
                      <Ionicons name="pencil" size={12} color="#2F1D96" />
                      <Text style={styles.editButtonText}>Edit Profile</Text>
                    </Pressable>
                  )}
                  <Shine duration={2200} pause={1800} opacity={0.28} barWidth={58} />
                </LinearGradient>

                <View style={[styles.profileDetails, wide && styles.profileDetailsWide]}>
                  <View>
                    <Image source={require("../../../assets/vedika.jpg")} style={styles.profilePhoto} accessibilityLabel="Student profile photo" />
                    <View style={styles.cameraBadge}><Ionicons name="camera" size={11} color="#fff" /></View>
                  </View>
                  <View style={[styles.profileRows, wide && styles.profileRowsWide]}>
                    <View style={wide ? [styles.fieldWide, styles.fieldWideFirst] : undefined}>
                      <Text style={styles.profileLabel}>Full Name</Text>
                      {editingProfile
                        ? <TextInput accessibilityLabel="Full name" value={profileDraft.name} onChangeText={(name) => setProfileDraft({ ...profileDraft, name })} style={styles.profileInput} />
                        : <Text style={styles.profileValue}>{profile.name}</Text>}
                    </View>
                    <View style={wide ? styles.fieldWide : undefined}>
                      <Text style={styles.profileLabel}>Email Address</Text>
                      {editingProfile
                        ? <TextInput accessibilityLabel="Email address" keyboardType="email-address" autoCapitalize="none" value={profileDraft.email} onChangeText={(email) => setProfileDraft({ ...profileDraft, email })} style={styles.profileInput} />
                        : <Text style={styles.profileValue}>{profile.email || "Not provided"}</Text>}
                    </View>
                    <View style={wide ? styles.fieldWide : undefined}>
                      <Text style={styles.profileLabel}>Phone Number</Text>
                      {editingProfile
                        ? <TextInput accessibilityLabel="Phone number" keyboardType="phone-pad" value={profileDraft.phone} onChangeText={(phone) => setProfileDraft({ ...profileDraft, phone })} style={styles.profileInput} />
                        : <Text style={styles.profileValue}>{profile.phone || "Not provided"}</Text>}
                    </View>
                    <View style={wide ? styles.fieldWide : undefined}>
                      <Text style={styles.profileLabel}>Role</Text>
                      <Text style={styles.profileValue}>{profile.role}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.profileStatus}>
                  <Text style={styles.profileStatusLabel}>Account Status</Text>
                  <View style={styles.activeBadge}>
                    <Ionicons name="checkmark" size={13} color="#087C57" />
                    <Text style={styles.activeBadgeText}>{profile.status}</Text>
                  </View>
                </View>
                {profileMessage && (
                  <Text accessibilityRole="alert" style={[styles.profileMessage, profileMessage.type === "ok" ? styles.formOk : styles.formError]}>
                    {profileMessage.text}
                  </Text>
                )}
              </View>

              <View style={wide ? styles.tilesWide : styles.tilesStack}>
              {INFO_TILES.map((tile) => (
                <View key={tile.title} style={[styles.tile, wide && styles.tileWide]}>
                  <View style={styles.tileIcon}>
                    {tile.icon
                      ? <Ionicons name={tile.icon} size={24} color="#4830BD" />
                      : <Text style={styles.tileEmoji}>{tile.emoji}</Text>}
                  </View>
                  <View style={styles.tileCopy}>
                    <Text style={styles.tileTitle}>{tile.title}</Text>
                    <Text style={styles.tileValue}>{tile.value}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#4830BD" />
                </View>
              ))}
              </View>

              <View style={styles.activityCard}>
                <LinearGradient colors={["#ECEAFF", "#E7E4FF", "#E7EFFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.activityHeader}>
                  <View style={styles.activityHeaderIcon}>
                    <Ionicons name="pulse" size={20} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.activityTitle}>Recent Activity</Text>
                    <Text style={styles.activitySub}>Track your recent activities</Text>
                  </View>
                  <Pressable style={styles.viewAll}>
                    <Text style={styles.viewAllText}>View All</Text>
                    <Ionicons name="arrow-forward" size={11} color="#2F1D96" />
                  </Pressable>
                  <Shine duration={2200} pause={1800} opacity={0.24} barWidth={48} />
                </LinearGradient>
                {ACTIVITIES.map((a) => (
                  <View key={a.id} style={styles.activityRow}>
                    <View style={[styles.activityDot, { backgroundColor: a.dotBg }]}>
                      <Ionicons name={a.icon} size={14} color={a.dotFg} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.activityName}>{a.activity}</Text>
                      {!wide && <Text style={styles.activityTime}>{a.time}</Text>}
                    </View>
                    {wide && <Text style={styles.activityTimeWide}>{a.time}</Text>}
                    <View style={[styles.statusPill, { backgroundColor: a.bg }]}>
                      <Ionicons name={a.statusIcon} size={11} color={a.fg} />
                      <Text style={[styles.statusPillText, { color: a.fg }]}>{a.status}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ---- OTHER SECTIONS ---- */}
          {active !== "account" && (
            <View style={styles.card}>
              <LinearGradient
                colors={["#F0EDFF", "#E5EFFF", "#F4EDFF"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.cardHeading}
              >
                <View style={styles.cardHeadingIcon}>
                  <Ionicons name={section.icon} size={22} color={section.tint} />
                </View>
                <View style={styles.cardHeadingCopy}>
                  <Text style={styles.cardTitle}>{section.label}</Text>
                  <Text style={styles.cardSubtitle}>{section.desc}</Text>
                </View>
                <Shine duration={2200} pause={1800} opacity={0.22} barWidth={48} />
              </LinearGradient>

              {active === "notifications" && (
                <>
                  <PreferenceToggle label="Email notifications" description="Exam reminders and important account updates" value={notifications.email} onChange={(v) => updatePreference(setNotifications, "email", v)} />
                  <PreferenceToggle label="SMS notifications" description={`Time-sensitive reminders sent to ${profile.phone || "your phone"}`} value={notifications.sms} onChange={(v) => updatePreference(setNotifications, "sms", v)} />
                  <PreferenceToggle label="Push notifications" description="Updates from Exam Hub on this device" value={notifications.push} onChange={(v) => updatePreference(setNotifications, "push", v)} />
                </>
              )}

              {active === "privacy" && (
                <>
                  <PreferenceToggle label="Profile visibility" description="Allow other students to see your learning profile" value={privacy.profileVisible} onChange={(v) => updatePreference(setPrivacy, "profileVisible", v)} />
                  <PreferenceToggle label="Share learning progress" description="Use your progress to improve recommendations" value={privacy.shareProgress} onChange={(v) => updatePreference(setPrivacy, "shareProgress", v)} />
                  <PreferenceToggle label="Usage analytics" description="Share anonymous usage data to help improve Exam Hub" value={privacy.analytics} onChange={(v) => updatePreference(setPrivacy, "analytics", v)} />
                </>
              )}

              {active === "security" && (
                <>
                  <PreferenceToggle label="Two-factor authentication" description="Add an extra verification step when signing in" value={twoFactor} onChange={setTwoFactor} />
                  <View style={styles.deviceHeading}>
                    <View>
                      <Text style={styles.subheading}>Trusted devices</Text>
                      <Text style={styles.deviceHint}>Devices that accessed this account</Text>
                    </View>
                    <Text style={styles.deviceCount}>{devices.length}</Text>
                  </View>
                  {devices.length === 0 && <Text style={styles.deviceHint}>No trusted devices.</Text>}
                  {devices.map((device) => (
                    <View key={device.id} style={styles.deviceRow}>
                      <Text style={styles.deviceIcon}>{device.icon}</Text>
                      <View style={styles.deviceCopy}>
                        <Text style={styles.deviceName}>{device.name}</Text>
                        <Text style={styles.deviceHint}>{device.detail}</Text>
                      </View>
                      {device.id !== "current" && (
                        <Pressable onPress={() => setDevices((items) => items.filter((i) => i.id !== device.id))} style={styles.removeButton}>
                          <Text style={styles.removeText}>Remove</Text>
                        </Pressable>
                      )}
                    </View>
                  ))}
                </>
              )}

              {active === "password" && (
                <View style={styles.passwordForm}>
                  <PasswordField
                    label="Current password"
                    autoComplete="current-password"
                    value={password.current}
                    onChangeText={(current) => setPassword({ ...password, current })}
                    visible={showPassword.current}
                    onToggle={() => toggleVisibility("current")}
                  />
                  <PasswordField
                    label="New password"
                    autoComplete="new-password"
                    value={password.next}
                    onChangeText={(next) => setPassword({ ...password, next })}
                    visible={showPassword.next}
                    onToggle={() => toggleVisibility("next")}
                  />
                  <PasswordField
                    label="Confirm new password"
                    autoComplete="new-password"
                    value={password.confirm}
                    onChangeText={(confirm) => setPassword({ ...password, confirm })}
                    visible={showPassword.confirm}
                    onToggle={() => toggleVisibility("confirm")}
                  />
                  {passwordMessage && (
                    <Text accessibilityRole="alert" style={[styles.formMessage, passwordMessage.type === "ok" ? styles.formOk : styles.formError]}>
                      {passwordMessage.text}
                    </Text>
                  )}
                  <Pressable onPress={submitPassword} style={styles.primaryButton}>
                    <Text style={styles.primaryButtonText}>Update password</Text>
                    <Shine duration={900} pause={1000} opacity={0.45} />
                  </Pressable>
                </View>
              )}
            </View>
          )}
        </Reveal>

        </View>
        </View>

        {!wide && promoCard}
      </ScrollView>

      {/* ===== Logout confirmation ===== */}
      <Modal transparent animationType="fade" visible={logoutVisible} onRequestClose={() => setLogoutVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalIcon}>
              <Ionicons name="log-out" size={30} color="#5535CB" />
            </View>
            <Text style={styles.modalTitle}>Log out?</Text>
            <Text style={styles.modalDescription}>Are you sure you want to log out of your student account?</Text>
            <View style={styles.modalActions}>
              <Pressable onPress={() => setLogoutVisible(false)} style={[styles.cancelButton, { flex: 1 }]}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={confirmLogout} style={[styles.logoutButton, { flex: 1 }]}>
                <Text style={styles.logoutButtonText}>Logout</Text>
                <Shine duration={900} pause={1000} opacity={0.45} />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}