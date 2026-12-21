<<<<<<< HEAD

import React, { useState } from "react";
import styles from "../../theme/ProfileScreen.styles";
import * as ImagePicker from "expo-image-picker";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  GraduationCap,
  Bell,
  ChevronDown,
  ChevronRight,
  House,
  ClipboardList,
  BookOpen,
  ChartNoAxesColumn,
  UserRound,
  Settings,
  Headset,
  Pencil,
  Camera,
  Mail,
  Phone,
  FileText,
  Zap,
  LockKeyhole,
  X,
  CheckCircle2,
  LogOut,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react-native";


type ModalType = "edit" | "update" | "password" | null;

type Student = {
  name: string;
  role: string;
  email: string;
  phone: string;
  studentId: string;
  registrationDate: string;
  status: string;
  lastLogin: string;
  examName: string;
  category: string;
  examType: string;
  validity: string;
  attemptLimit: string;
  questions: string;
};

const initialStudent: Student = {
  name: "Gayatri Gadbail",
  role: "Student",
  email: "gayatri.gadbail@gmail.com",
  phone: "+91 93591 71730",
  studentId: "STU10024",
  registrationDate: "05 Oct 2025",
  status: "Active",
  lastLogin: "05 Oct 2025, 10:20 AM",
  examName: "Full Stack Development",
  category: "Technical",
  examType: "Free Exam",
  validity: "30 Days",
  attemptLimit: "3",
  questions: "30",
};

const navigation = [
  { label: "Home", icon: House },
  { label: "My Exams", icon: ClipboardList },
  { label: "Practice", icon: BookOpen },
  { label: "Results", icon: ChartNoAxesColumn },
  { label: "Profile", icon: UserRound },
  { label: "Settings", icon: Settings },
];

type InfoRowProps = {
  label: string;
  value: string;
  status?: boolean;
};

function InfoRow({ label, value, status }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoColon}>:</Text>
      {status ? (
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>{value}</Text>
        </View>
      ) : (
        <Text style={styles.infoValue}>{value}</Text>
      )}
    </View>
  );
}

type ProfileModalProps = {
  visible: boolean;
  type: ModalType;
  student: Student;
  onClose: () => void;
  onSave: (data: any) => void;
};

function ProfileModal({
  visible,
  type,
  student,
  onClose,
  onSave,
}: ProfileModalProps) {
  const isPassword = type === "password";

  const [name, setName] = useState(student.name);
  const [email, setEmail] = useState(student.email);
  const [phone, setPhone] = useState(student.phone);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSave = () => {
    if (isPassword) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        Alert.alert("Validation", "Please complete all password fields.");
        return;
      }

      if (newPassword.length < 8) {
        Alert.alert("Validation", "Password must contain at least 8 characters.");
        return;
      }

      if (newPassword !== confirmPassword) {
        Alert.alert("Validation", "Passwords do not match.");
        return;
      }

      onSave({ action: "password" });
      return;
    }

    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert("Validation", "Please complete all profile fields.");
      return;
    }

    onSave({
      action: "profile",
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });
  };

  const title =
    type === "password"
      ? "Change Password"
      : type === "edit"
        ? "Edit Profile"
        : "Update Information";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>{title}</Text>
              <Text style={styles.modalSubtitle}>
                {isPassword
                  ? "Protect your account with a strong password."
                  : "Update your student information."}
              </Text>
            </View>

            <Pressable onPress={onClose} style={styles.closeButton}>
              <X color="#593477" size={22} />
            </Pressable>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled">
            {isPassword ? (
              <>
                <Text style={styles.fieldLabel}>Current Password</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter current password"
                  secureTextEntry={!showPassword}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                />

                <Text style={styles.fieldLabel}>New Password</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter new password"
                  secureTextEntry={!showPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                />

                <Text style={styles.fieldLabel}>Confirm New Password</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Confirm new password"
                  secureTextEntry={!showPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />

                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.showPasswordButton}
                >
                  {showPassword ? (
                    <EyeOff size={17} color="#65418C" />
                  ) : (
                    <Eye size={17} color="#65418C" />
                  )}
                  <Text style={styles.showPasswordText}>
                    {showPassword ? "Hide password" : "Show password"}
                  </Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.fieldLabel}>Full Name</Text>
                <TextInput
                  style={styles.textInput}
                  value={name}
                  onChangeText={setName}
                  placeholder="Full name"
                />

                <Text style={styles.fieldLabel}>Email Address</Text>
                <TextInput
                  style={styles.textInput}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="Email address"
                />

                <Text style={styles.fieldLabel}>Mobile Number</Text>
                <TextInput
                  style={styles.textInput}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholder="Mobile number"
                />
              </>
            )}

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={onClose}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Text style={styles.saveText}>
                  {isPassword ? "Update Password" : "Save Changes"}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

type ProfileScreenProps = {
  onNavigateToExam?: () => void;
};

export default function ProfileScreen({ onNavigateToExam }: ProfileScreenProps) {
  const [student, setStudent] = useState<Student>(initialStudent);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Profile");
  const [photo, setPhoto] = useState<string | null>(null);
  const [supportVisible, setSupportVisible] = useState(false);

  const handleSave = (data: any) => {
    if (data.action === "password") {
      setModalType(null);
      Alert.alert(
        "Password",
        "Connect your backend password API to complete this change securely."
      );
      return;
    }

    setStudent((current) => ({
      ...current,
      name: data.name,
      email: data.email,
      phone: data.phone,
    }));

    setModalType(null);
    Alert.alert("Success", "Profile information updated successfully.");
  };
const showPhotoMessage = async () => {
  try {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow gallery access."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  } catch (error) {
    console.log(error);
    Alert.alert("Error", "Unable to select photo.");
  }
};

  const handleNavigation = (label: string) => {
    setActiveTab(label);

    if (label === "My Exams") {
      onNavigateToExam?.();
      return;
    }

    if (label !== "Profile") {
      Alert.alert(label, `${label} screen navigation can be connected here.`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.brand}>
          <GraduationCap color="#FFFFFF" size={32} />
          <Text style={styles.brandName}>ExamPrep</Text>
        </View>

        <View style={styles.headerRight}>
          <Pressable
            style={styles.notificationButton}
            onPress={() => Alert.alert("Notifications", "No new notifications.")}
          >
            <Bell color="#FFFFFF" size={22} />
            <View style={styles.notificationDot} />
          </Pressable>

          <Pressable
            style={styles.accountButton}
            onPress={() => setMenuOpen(!menuOpen)}
          >
            <View style={styles.headerAvatar}>
              <UserRound color="#70478C" size={22} />
            </View>
            <ChevronDown color="#FFFFFF" size={17} />
          </Pressable>
        </View>
      </View>

      {menuOpen && (
        <View style={styles.accountMenu}>
          <Pressable onPress={() => setMenuOpen(false)}>
            <Text style={styles.menuItem}>My Profile</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMenuOpen(false);
              Alert.alert("Settings", "Settings screen can be connected here.");
            }}
          >
            <Text style={styles.menuItem}>Settings</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMenuOpen(false);
              Alert.alert("Logout", "Connect your logout functionality here.");
            }}
          >
            <Text style={styles.menuItem}>Logout</Text>
          </Pressable>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* PAGE HEADING */}
        <View style={styles.pageHeading}>
          <View>
            <Text style={styles.pageTitle}>Profile</Text>
            <Text style={styles.pageDescription}>
              View and manage your personal information and exam details.
            </Text>
          </View>

          <Pressable
            style={styles.editButton}
            onPress={() => setModalType("edit")}
          >
            <Pencil color="#FFFFFF" size={16} />
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </Pressable>
        </View>

        {/* STUDENT PROFILE CARD */}
        <View style={styles.identityCard}>
          <View style={styles.profileTop}>
            <View style={styles.photoWrap}>
              {photo ? (
                <Image source={{ uri: photo }} style={styles.profilePhoto} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.initials}>
                    {student.name
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </Text>
                </View>
              )}

              <Pressable
                style={styles.cameraButton}
                onPress={showPhotoMessage}
              >
                <Camera size={17} color="#FFFFFF" />
              </Pressable>
            </View>

            <View style={styles.identityDetails}>
              <Text style={styles.studentName}>{student.name}</Text>
              <Text style={styles.studentRole}>{student.role}</Text>

              <View style={styles.contactLine}>
                <Mail color="#70458F" size={17} />
                <Text style={styles.contactText}>{student.email}</Text>
              </View>

              <View style={styles.contactLine}>
                <Phone color="#70458F" size={17} />
                <Text style={styles.contactText}>{student.phone}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* EXAM INFORMATION */}
        <View style={styles.card}>
          <View style={styles.sectionHeading}>
            <FileText color="#70458F" size={22} />
            <Text style={styles.sectionTitle}>
              Selected Exam Information
            </Text>
          </View>

          <View style={styles.examPanel}>
            <InfoRow label="Exam Name" value={student.examName} />
            <InfoRow label="Category" value={student.category} />
            <InfoRow label="Exam Type" value={student.examType} />
            <InfoRow label="Validity" value={student.validity} />
            <InfoRow label="Attempt Limit" value={student.attemptLimit} />
            <InfoRow label="Questions per Exam" value={student.questions} />

            <Pressable
              style={styles.certificateRow}
              onPress={() =>
                Alert.alert("Certificate", "Available after passing the exam.")
              }
            >
              <FileText color="#70458F" size={22} />
              <View style={styles.certificateCopy}>
                <Text style={styles.certificateTitle}>Certificate</Text>
                <Text style={styles.certificateSubtitle}>
                  Available after passing the exam
                </Text>
              </View>
              <ChevronRight color="#70458F" size={20} />
            </Pressable>
          </View>
        </View>

        {/* ACCOUNT INFORMATION */}
        <View style={styles.card}>
          <View style={styles.accountHeading}>
            <UserRound color="#70458F" size={22} />
            <Text style={styles.sectionTitle}>Account Information</Text>
          </View>

          <View style={styles.accountInfo}>
            <InfoRow label="Student ID" value={student.studentId} />
            <InfoRow
              label="Registration Date"
              value={student.registrationDate}
            />
            <InfoRow
              label="Account Status"
              value={student.status}
              status
            />
            <InfoRow label="Last Login" value={student.lastLogin} />
          </View>
        </View>

        {/* ACTIONS */}
        <View style={styles.card}>
          <View style={styles.sectionHeading}>
            <Zap color="#70458F" size={22} />
            <Text style={styles.sectionTitle}>Actions</Text>
          </View>

          <Pressable
            style={styles.actionButton}
            onPress={() => setModalType("update")}
          >
            <Pencil color="#FFFFFF" size={18} />
            <Text style={styles.actionText}>Update Information</Text>
            <ChevronRight color="#FFFFFF" size={19} />
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={() => setModalType("password")}
          >
            <LockKeyhole color="#FFFFFF" size={18} />
            <Text style={styles.actionText}>Change Password</Text>
            <ChevronRight color="#FFFFFF" size={19} />
          </Pressable>

          <View style={styles.securityHint}>
            <ShieldCheck color="#70458F" size={16} />
            <Text style={styles.securityText}>
              Keep your profile information up to date.
            </Text>
          </View>
        </View>

       {/* SUPPORT */}
<Pressable
  style={styles.supportCard}
  onPress={() => {
    Alert.alert(
      "ExamPrep Support",
      "How can we help you?",
      [
        {
          text: "Close",
          style: "cancel",
        },
        {
          text: "Contact Support",
          onPress: () => {
            Alert.alert(
              "Contact Support",
              "Please contact the ExamPrep support team."
            );
          },
        },
      ]
    );
  }}
  android_ripple={{ color: "#EAE2F5" }}
>
  <Headset color="#70458F" size={24} />

  <View style={styles.supportCopy}>
    <Text style={styles.supportTitle}>Need help?</Text>
    <Text style={styles.supportSubtitle}>
      Contact support
    </Text>
  </View>

  <ChevronRight color="#70458F" size={20} />
</Pressable>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        {navigation.map(({ label, icon: Icon }) => (
          <Pressable
            key={label}
            style={styles.bottomNavItem}
            onPress={() => handleNavigation(label)}
          >
            <Icon
              size={20}
              color={activeTab === label ? "#70458F" : "#85808E"}
            />
            <Text
              style={[
                styles.bottomNavText,
                activeTab === label && styles.activeBottomNavText,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* MODAL */}
      <ProfileModal
        visible={modalType !== null}
        type={modalType}
        student={student}
        onClose={() => setModalType(null)}
        onSave={handleSave}
      />
    </SafeAreaView>
  );
}
=======
import React from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../../theme/colors";
import ScreenPlaceholder from "../../components/common/ScreenPlaceholder";

function LegacyProfileScreen() {
  return (
    <ScreenPlaceholder
      icon="👤"
      title="Profile"
      description="View and edit your personal details here."
    />
  );
}

export default function ProfileScreen() {
  return (
    <ScrollView contentContainerStyle={s.page}>
      <LinearGradient colors={["#60347e", "#9970ce", "#c3a0ed"]} style={s.hero}>
        <Image source={require("../../../assets/vedika.jpg")} style={s.avatar} />
        <View style={s.heroText}>
          <Text style={s.kicker}>STUDENT PROFILE</Text>
          <Text style={s.name}>Vedika Sapkal</Text>
          <Text style={s.sub}>Your learning profile and exam preferences</Text>
        </View>
      </LinearGradient>
      <View style={s.card}><Text style={s.icon}>🎓</Text><View><Text style={s.label}>Student name</Text><Text style={s.value}>Vedika Sapkal</Text></View></View>
      <View style={s.card}><Text style={s.icon}>📚</Text><View><Text style={s.label}>Learning track</Text><Text style={s.value}>JEE · NEET · CET</Text></View></View>
      <View style={s.card}><Text style={s.icon}>✨</Text><View><Text style={s.label}>Account status</Text><Text style={s.value}>Active student</Text></View></View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: 14, gap: 12, paddingBottom: 24 },
  hero: { minHeight: 142, flexDirection: "row", alignItems: "center", gap: 16, padding: 20, borderRadius: 22, overflow: "hidden" },
  avatar: { width: 84, height: 84, borderRadius: 42, borderWidth: 3, borderColor: "rgba(255,255,255,.9)" },
  heroText: { flex: 1 },
  kicker: { color: "rgba(255,255,255,.75)", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  name: { color: "#fff", fontSize: 24, fontWeight: "800", marginTop: 4 },
  sub: { color: "rgba(255,255,255,.88)", fontSize: 12, marginTop: 3 },
  card: { minHeight: 74, flexDirection: "row", alignItems: "center", gap: 14, padding: 14, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
  icon: { width: 42, height: 42, textAlign: "center", textAlignVertical: "center", overflow: "hidden", borderRadius: 13, backgroundColor: "#F0EAFA", fontSize: 20 },
  label: { color: colors.muted, fontSize: 11 },
  value: { color: colors.text, fontSize: 14, fontWeight: "800", marginTop: 3 },
});
>>>>>>> origin/vedika
