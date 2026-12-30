import { adminUsersScreenStyles as styles } from '../../theme/admin-users';

import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from "expo-image-picker";
import { useAdminStoredState } from './useAdminStoredState';
import { ADMIN_USER_COLORS as COLORS, adminUsersTheme } from '../../theme/admin-users';

type ExamType = "JEE" | "NEET" | "CET" | "FMGE";
type SubscriptionType = "Free" | "Premium" | "Expired";
type StatusType = "Active" | "Inactive";

type User = {
  id: number;
  name: string;
  email: string;
  mobile: string;
  exam: ExamType;
  subscription: SubscriptionType;
  status: StatusType;
  lastActive: string;
  image?: string;
};

const initialUsers: User[] = [
  { id: 1, name: "Rahul Sharma", email: "rahul.sharma@example.com", mobile: "+91 98765 43210", exam: "JEE", subscription: "Premium", status: "Active", lastActive: "2 mins ago" },
  { id: 2, name: "Priya Patil", email: "priya.patil@example.com", mobile: "+91 97654 32109", exam: "NEET", subscription: "Free", status: "Active", lastActive: "15 mins ago" },
  { id: 3, name: "Amit Kulkarni", email: "amit.kulkarni@example.com", mobile: "+91 96543 21098", exam: "JEE", subscription: "Expired", status: "Inactive", lastActive: "2 days ago" },
  { id: 4, name: "Sneha Deshmukh", email: "sneha.d@example.com", mobile: "+91 95432 10987", exam: "NEET", subscription: "Premium", status: "Active", lastActive: "30 mins ago" },
  { id: 5, name: "Rohan More", email: "rohan.more@example.com", mobile: "+91 94321 09876", exam: "CET", subscription: "Free", status: "Active", lastActive: "1 hour ago" },
  { id: 6, name: "Anjali Jadhav", email: "anjali.j@example.com", mobile: "+91 93210 98765", exam: "JEE", subscription: "Premium", status: "Active", lastActive: "3 hours ago" },
  { id: 7, name: "Omkar Pawar", email: "omkar.p@example.com", mobile: "+91 92109 87654", exam: "NEET", subscription: "Expired", status: "Inactive", lastActive: "5 days ago" },
  { id: 8, name: "Pooja Shinde", email: "pooja.shinde@example.com", mobile: "+91 91098 76543", exam: "CET", subscription: "Premium", status: "Active", lastActive: "10 mins ago" },
  { id: 9, name: "Snehal Patil", email: "snehal.patil@example.com", mobile: "+91 90987 65432", exam: "FMGE", subscription: "Premium", status: "Active", lastActive: "5 mins ago" },
  { id: 10, name: "Akash Desai", email: "akash.desai@example.com", mobile: "+91 90876 54321", exam: "FMGE", subscription: "Free", status: "Active", lastActive: "20 mins ago" },
];

const emptyForm: Omit<User, "id" | "lastActive"> = {
  name: "",
  email: "",
  mobile: "",
  exam: "JEE",
  subscription: "Free",
  status: "Active",
  image: "",
};

const examOptions: ExamType[] = ["JEE", "NEET", "CET", "FMGE"];
const subscriptionOptions: SubscriptionType[] = [
  "Free",
  "Premium",
  "Expired",
];
const statusOptions: StatusType[] = ["Active", "Inactive"];

export default function UsersManagementScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 720;
  const isCompact = width < 390;
  const [users, setUsers] = useAdminStoredState<User[]>('examportal_admin_users_v1', initialUsers);

  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("All");
  const [subscriptionFilter, setSubscriptionFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [showActionModal, setShowActionModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  // Filter users
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchMatch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        user.mobile.includes(search) ||
        (search.replace(/\D/g, '').length > 0 && user.mobile.replace(/\D/g, '').includes(search.replace(/\D/g, '')));

      const examMatch =
        examFilter === "All" || user.exam === examFilter;

      const subscriptionMatch =
        subscriptionFilter === "All" ||
        user.subscription === subscriptionFilter;

      const statusMatch =
        statusFilter === "All" || user.status === statusFilter;

      return (
        searchMatch &&
        examMatch &&
        subscriptionMatch &&
        statusMatch
      );
    });
  }, [users, search, examFilter, subscriptionFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / pageSize)
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const updateFilter = (
    setter: React.Dispatch<React.SetStateAction<string>>,
    value: string
  ) => {
    setter(value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setExamFilter('All');
    setSubscriptionFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  // Open Add User
  const openAddUser = () => {
    setEditingUser(null);
    setFormData({ ...emptyForm });
    setShowUserModal(true);
  };

  // Open action menu
  const openActions = (user: User) => {
    setSelectedUser(user);
    setShowActionModal(true);
  };

  // Pick profile picture from mobile gallery
  const handlePickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select your profile picture."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        setFormData((previous) => ({
          ...previous,
          image: result.assets[0].uri,
        }));
      }
    } catch (error) {
      Alert.alert("Error", "Unable to open your photo gallery.");
    }
  };

  // Remove selected picture
  const handleRemoveImage = () => {
    setFormData((previous) => ({
      ...previous,
      image: "",
    }));
  };

  // Close form
  const closeUserModal = () => {
    setShowUserModal(false);
    setEditingUser(null);
    setFormData({ ...emptyForm });
  };

  // View user
  const handleViewUser = () => {
    setShowActionModal(false);
    setShowViewModal(true);
  };

  // Edit user
  const handleEditUser = () => {
    if (!selectedUser) return;

    setEditingUser(selectedUser);

    setFormData({
      name: selectedUser.name,
      email: selectedUser.email,
      mobile: selectedUser.mobile.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''),
      exam: selectedUser.exam,
      subscription: selectedUser.subscription,
      status: selectedUser.status,
      image: selectedUser.image || "",
    });

    setShowActionModal(false);
    setShowUserModal(true);
  };

  // Delete user
  const handleDeleteUser = () => {
    if (!selectedUser) return;

    setShowActionModal(false);

    Alert.alert(
      "Delete User",
      `Are you sure you want to delete ${selectedUser.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setUsers((previous) =>
              previous.filter(
                (user) => user.id !== selectedUser.id
              )
            );
            setSelectedUser(null);
          },
        },
      ]
    );
  };

  // Add / Update user
  const handleSaveUser = () => {
    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.mobile.trim()
    ) {
      Alert.alert("Required", "Please fill all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      Alert.alert("Invalid Email", "Please enter a valid email.");
      return;
    }

    const mobileDigits = formData.mobile.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!/^\d{10}$/.test(mobileDigits)) {
      Alert.alert("Invalid Mobile", "Enter a 10-digit mobile number.");
      return;
    }

    const normalizedForm = { ...formData, mobile: `+91 ${mobileDigits.slice(0, 5)} ${mobileDigits.slice(5)}` };

    if (editingUser) {
      setUsers((previous) =>
        previous.map((user) =>
          user.id === editingUser.id
            ? { ...user, ...normalizedForm }
            : user
        )
      );

      Alert.alert("Success", "User updated successfully.");
    } else {
      const newUser: User = {
        id: Date.now(),
        ...normalizedForm,
        lastActive: "Just now",
      };

      setUsers((previous) => [newUser, ...previous]);
      setCurrentPage(1);

      Alert.alert("Success", "User added successfully.");
    }

    closeUserModal();
  };

  // Reusable chips
  const renderChips = (
    options: string[],
    selected: string,
    onSelect: (value: string) => void
  ) => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.chipContainer}
    >
      {options.map((option) => (
        <TouchableOpacity
          key={option}
          style={[
            styles.chip,
            selected === option && styles.selectedChip,
          ]}
          onPress={() => onSelect(option)}
        >
          <Text
            style={[
              styles.chipText,
              selected === option && styles.selectedChipText,
            ]}
          >
            {option}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  // Reusable input field
  const renderField = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    placeholder: string,
    keyboardType:
      | "default"
      | "email-address"
      | "phone-pad" = "default"
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        keyboardType={keyboardType}
        autoCapitalize={
          keyboardType === "email-address" ? "none" : "words"
        }
      />
    </View>
  );

  return (
    <View style={[styles.container, adminUsersTheme.screen]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.pageContent}
      >
        <LinearGradient colors={['#101D42', '#4932B6', '#6957FF']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[styles.hero, isCompact && styles.heroCompact, isWide && styles.heroWide]}>
          <View style={styles.heroCopy}>
            <Text style={styles.title}>Users Management</Text>
            <Text style={styles.subtitle}>Manage registered students and their subscriptions</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={openAddUser}
          >
            <Ionicons name="add" size={18} color={COLORS.primary} />
            <Text style={styles.addButtonText}>Add User</Text>
          </TouchableOpacity>
        </LinearGradient>

        <View style={[styles.filtersPanel, isWide && styles.filtersWide]}>
          <View style={[styles.searchContainer, isWide && styles.searchWide]}>
            <Ionicons name="search-outline" size={19} color={COLORS.primary} />
            <TextInput
            style={styles.searchInput}
            placeholder="Search by name, email or mobile"
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
            />
          </View>

          <View style={styles.filterGroup}><Text style={styles.filterHeading}>Select Exam</Text>{renderChips(["All", ...examOptions], examFilter, (value) => updateFilter(setExamFilter, value))}</View>
          <View style={styles.filterGroup}><Text style={styles.filterHeading}>Subscription</Text>{renderChips(["All", ...subscriptionOptions], subscriptionFilter, (value) => updateFilter(setSubscriptionFilter, value))}</View>
          <View style={styles.filterGroup}><Text style={styles.filterHeading}>Account Status</Text>{renderChips(["All", ...statusOptions], statusFilter, (value) => updateFilter(setStatusFilter, value))}</View>
          <TouchableOpacity style={styles.resetButton} onPress={resetFilters}><Ionicons name="refresh" size={15} color={COLORS.text} /><Text style={styles.resetText}>Reset</Text></TouchableOpacity>
        </View>

        {/* User count */}
        <View style={styles.listHeader}>
          <View><Text style={styles.sectionTitle}>All Users</Text><Text style={styles.listSubtitle}>Registered learners and account details</Text></View>
          <View style={styles.countBadge}><Text style={styles.countText}>{filteredUsers.length} users</Text></View>
        </View>

        {/* User Cards */}
        {paginatedUsers.length > 0 ? (
          paginatedUsers.map((user) => (
            <View key={user.id} style={[styles.userCard, isWide && styles.userCardWide]}>
              <View style={styles.userTop}>
                {/* User profile image */}
                <View style={styles.avatar}>
                  {user.image ? (
                    <Image
                      source={{ uri: user.image }}
                      style={styles.avatarImage}
                    />
                  ) : (
                    <Text style={styles.avatarText}>
                      {user.name.charAt(0).toUpperCase()}
                    </Text>
                  )}
                </View>

                <View style={styles.userInfo}>
                  <Text style={styles.userName}>
                    {user.name}
                  </Text>

                  <Text style={styles.userEmail}>
                    {user.email}
                  </Text>

                  <Text style={styles.userMobile}>
                    <Text style={styles.userMobileIcon}>• </Text>
                    {user.mobile}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.moreButton}
                  onPress={() => openActions(user)}
                >
                  <Text style={styles.moreText}>⋮</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.userDetails}>
                <View style={styles.detailCell}><Text style={styles.detailLabel}>EXAM</Text><Text style={[styles.detailPill, user.exam === 'JEE' ? styles.examJee : user.exam === 'NEET' ? styles.examNeet : user.exam === 'CET' ? styles.examCet : styles.examFmge]}>{user.exam}</Text></View>
                <View style={styles.detailCell}><Text style={styles.detailLabel}>SUBSCRIPTION</Text><Text style={[styles.detailPill, user.subscription === 'Premium' ? styles.premiumPill : user.subscription === 'Expired' ? styles.expiredPill : styles.freePill]}>{user.subscription}</Text></View>
                <View style={styles.detailCell}><Text style={styles.detailLabel}>ACCOUNT STATUS</Text><View style={[styles.statusBadge, user.status === 'Active' ? styles.statusActive : styles.statusInactive]}><View style={[styles.statusDot, user.status === 'Active' ? styles.statusDotActive : styles.statusDotInactive]} /><Text style={[styles.statusText, user.status === 'Active' ? styles.activeText : styles.inactiveText]}>{user.status}</Text></View></View>
                <View style={styles.lastActiveCell}><Text style={styles.detailLabel}>LAST ACTIVE</Text><Text style={styles.lastActive}>{user.lastActive}</Text></View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        )}

        {/* Pagination */}
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[
              styles.pageButton,
              currentPage === 1 && styles.disabledButton,
            ]}
            disabled={currentPage === 1}
            onPress={() =>
              setCurrentPage((page) => Math.max(1, page - 1))
            }
          >
            <Text style={styles.pageButtonText}>{isCompact ? "Prev" : "Previous"}</Text>
          </TouchableOpacity>

          <Text style={styles.pageNumber}>
            {filteredUsers.length === 0 ? "0 users" : `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filteredUsers.length)} of ${filteredUsers.length}`}
          </Text>

          <TouchableOpacity
            style={[
              styles.pageButton,
              currentPage >= totalPages && styles.disabledButton,
            ]}
            disabled={currentPage >= totalPages}
            onPress={() =>
              setCurrentPage((page) =>
                Math.min(totalPages, page + 1)
              )
            }
          >
            <Text style={styles.pageButtonText}>Next</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ACTION MODAL */}
      <Modal
        visible={showActionModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowActionModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowActionModal(false)}
        >
          <View style={styles.actionModal}>
            <Text style={styles.modalTitle}>User Actions</Text>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={handleViewUser}
            >
              <Text style={styles.actionIcon}>👁</Text>
              <Text style={styles.actionText}>View</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={handleEditUser}
            >
              <Text style={styles.actionIcon}>✎</Text>
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={handleDeleteUser}
            >
              <Text style={styles.actionIcon}>🗑</Text>
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowActionModal(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* VIEW USER MODAL */}
      <Modal
        visible={showViewModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowViewModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.formModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>User Details</Text>

              <TouchableOpacity
                onPress={() => setShowViewModal(false)}
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedUser && (
              <>
                <View style={styles.viewProfile}>
                  <View style={styles.profilePreview}>
                    {selectedUser.image ? (
                      <Image
                        source={{ uri: selectedUser.image }}
                        style={styles.profileImage}
                      />
                    ) : (
                      <Text style={styles.profileInitial}>
                        {selectedUser.name.charAt(0).toUpperCase()}
                      </Text>
                    )}
                  </View>

                  <Text style={styles.viewProfileName}>
                    {selectedUser.name}
                  </Text>
                  <Text style={styles.viewProfileEmail}>
                    {selectedUser.email}
                  </Text>
                </View>

                {[
                  ["Mobile", selectedUser.mobile],
                  ["Exam", selectedUser.exam],
                  ["Subscription", selectedUser.subscription],
                  ["Status", selectedUser.status],
                  ["Last Active", selectedUser.lastActive],
                ].map(([label, value]) => (
                  <View key={label} style={styles.viewRow}>
                    <Text style={styles.viewLabel}>{label}</Text>
                    <Text style={styles.viewValue}>{value}</Text>
                  </View>
                ))}
              </>
            )}

            <TouchableOpacity
              style={styles.saveButton}
              onPress={() => setShowViewModal(false)}
            >
              <Text style={styles.saveButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ADD / EDIT USER MODAL */}
      <Modal
        visible={showUserModal}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={closeUserModal}
      >
        <View style={styles.formOverlay}>
          <KeyboardAvoidingView
            style={styles.keyboardContainer}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View style={styles.userFormModal}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>
                    {editingUser ? "Edit User" : "Add New User"}
                  </Text>

                  <Text style={styles.modalSubtitle}>
                    Enter student details below
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={closeUserModal}
                >
                  <Text style={styles.closeIcon}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.formScroll}
                contentContainerStyle={styles.formScrollContent}
                showsVerticalScrollIndicator={true}
                keyboardShouldPersistTaps="handled"
              >
                {/* PROFILE PICTURE SECTION */}
                <View style={styles.profileUploadSection}>
                  <TouchableOpacity
                    style={styles.profilePreview}
                    onPress={handlePickImage}
                    activeOpacity={0.8}
                  >
                    {formData.image ? (
                      <Image
                        source={{ uri: formData.image }}
                        style={styles.profileImage}
                      />
                    ) : (
                      <Text style={styles.profileInitial}>
                        {formData.name?.charAt(0).toUpperCase() || "U"}
                      </Text>
                    )}

                    <View style={styles.cameraBadge}>
                      <Text style={styles.cameraText}>✎</Text>
                    </View>
                  </TouchableOpacity>

                  <View style={styles.profileUploadInfo}>
                    <Text style={styles.profileTitle}>
                      Profile Picture
                    </Text>

                    <Text style={styles.profileSubtitle}>
                      Upload or change student profile photo
                    </Text>

                    <View style={styles.photoButtons}>
                      <TouchableOpacity
                        style={styles.chooseImageButton}
                        onPress={handlePickImage}
                      >
                        <Text style={styles.chooseImageText}>
                          + Choose Photo
                        </Text>
                      </TouchableOpacity>

                      {formData.image ? (
                        <TouchableOpacity
                          style={styles.removeImageButton}
                          onPress={handleRemoveImage}
                        >
                          <Text style={styles.removeImageText}>
                            Remove
                          </Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                </View>

                {/* FULL NAME */}
                {renderField(
                  "Full Name",
                  formData.name,
                  (value) =>
                    setFormData((previous) => ({
                      ...previous,
                      name: value,
                    })),
                  "Enter full name"
                )}

                {/* EMAIL */}
                {renderField(
                  "Email Address",
                  formData.email,
                  (value) =>
                    setFormData((previous) => ({
                      ...previous,
                      email: value,
                    })),
                  "Enter email address",
                  "email-address"
                )}

                {/* MOBILE */}
                {renderField(
                  "Mobile Number",
                  formData.mobile,
                  (value) =>
                    setFormData((previous) => ({
                      ...previous,
                      mobile: value,
                    })),
                  "Enter 10-digit mobile number",
                  "phone-pad"
                )}

                {/* EXAM */}
                <View style={styles.formGroup}>
                  <Text style={styles.fieldLabel}>Select Exam</Text>

                  {renderChips(
                    examOptions,
                    formData.exam,
                    (value) =>
                      setFormData((previous) => ({
                        ...previous,
                        exam: value as ExamType,
                      }))
                  )}
                </View>

                {/* SUBSCRIPTION */}
                <View style={styles.formGroup}>
                  <Text style={styles.fieldLabel}>Subscription</Text>

                  {renderChips(
                    subscriptionOptions,
                    formData.subscription,
                    (value) =>
                      setFormData((previous) => ({
                        ...previous,
                        subscription: value as SubscriptionType,
                      }))
                  )}
                </View>

                {/* STATUS */}
                <View style={styles.formGroup}>
                  <Text style={styles.fieldLabel}>Account Status</Text>

                  {renderChips(
                    statusOptions,
                    formData.status,
                    (value) =>
                      setFormData((previous) => ({
                        ...previous,
                        status: value as StatusType,
                      }))
                  )}
                </View>

                {/* SAVE BUTTON */}
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSaveUser}
                  activeOpacity={0.85}
                >
                  <Text style={styles.saveButtonText}>
                    {editingUser ? "Update User" : "Add User"}
                  </Text>
                </TouchableOpacity>

                {/* CANCEL BUTTON */}
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={closeUserModal}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}


