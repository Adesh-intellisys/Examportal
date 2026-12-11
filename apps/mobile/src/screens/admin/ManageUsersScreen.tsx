
import React, { useMemo, useState } from "react";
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
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

type ExamType = "JEE" | "NEET" | "CET" | "FMGE";
type SubscriptionType = "Free" | "Monthly" | "6 Months" | "1 Year";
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

const COLORS = {
  primary: "#6957FF",
  secondary: "#5141DB",
  background: "#F5F6FA",
  white: "#FFFFFF",
  text: "#172033",
  muted: "#64748B",
  border: "#E2E8F0",
  green: "#16A34A",
  red: "#DC2626",
  lightPurple: "#F0EDFF",
};

const initialUsers: User[] = [
  { id: 1, name: "Rahul Sharma", email: "rahul@gmail.com", mobile: "9876543210", exam: "JEE", subscription: "Monthly", status: "Active", lastActive: "Today" },
  { id: 2, name: "Priya Patil", email: "priya@gmail.com", mobile: "9876543211", exam: "NEET", subscription: "1 Year", status: "Active", lastActive: "Yesterday" },
  { id: 3, name: "Amit Kumar", email: "amit@gmail.com", mobile: "9876543212", exam: "CET", subscription: "Free", status: "Inactive", lastActive: "2 days ago" },
  { id: 4, name: "Sneha More", email: "sneha@gmail.com", mobile: "9876543213", exam: "NEET", subscription: "6 Months", status: "Active", lastActive: "Today" },
  { id: 5, name: "Akash Jadhav", email: "akash@gmail.com", mobile: "9876543214", exam: "JEE", subscription: "Monthly", status: "Active", lastActive: "Today" },
  { id: 6, name: "Pooja Deshmukh", email: "pooja@gmail.com", mobile: "9876543215", exam: "FMGE", subscription: "1 Year", status: "Active", lastActive: "Yesterday" },
  { id: 7, name: "Rohit Pawar", email: "rohit@gmail.com", mobile: "9876543216", exam: "CET", subscription: "Free", status: "Inactive", lastActive: "3 days ago" },
  { id: 8, name: "Neha Kulkarni", email: "neha@gmail.com", mobile: "9876543217", exam: "FMGE", subscription: "6 Months", status: "Active", lastActive: "Today" },
  { id: 9, name: "Karan Shah", email: "karan@gmail.com", mobile: "9876543218", exam: "JEE", subscription: "1 Year", status: "Active", lastActive: "Yesterday" },
  { id: 10, name: "Anjali Singh", email: "anjali@gmail.com", mobile: "9876543219", exam: "NEET", subscription: "Monthly", status: "Inactive", lastActive: "4 days ago" },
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
  "Monthly",
  "6 Months",
  "1 Year",
];
const statusOptions: StatusType[] = ["Active", "Inactive"];

export default function UsersManagementScreen() {
  const [users, setUsers] = useState<User[]>(initialUsers);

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
        user.mobile.includes(search);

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

  const updateFilter = (
    setter: React.Dispatch<React.SetStateAction<string>>,
    value: string
  ) => {
    setter(value);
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
      mobile: selectedUser.mobile,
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

    if (!/^\d{10}$/.test(formData.mobile)) {
      Alert.alert("Invalid Mobile", "Enter a 10-digit mobile number.");
      return;
    }

    if (editingUser) {
      setUsers((previous) =>
        previous.map((user) =>
          user.id === editingUser.id
            ? { ...user, ...formData }
            : user
        )
      );

      Alert.alert("Success", "User updated successfully.");
    } else {
      const newUser: User = {
        id: Date.now(),
        ...formData,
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
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor={COLORS.white}
        barStyle="dark-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <Text style={styles.title}>Users Management</Text>
            <Text style={styles.subtitle}>
              Manage all registered users
            </Text>
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={openAddUser}
          >
            <Text style={styles.addButtonText}>+ Add User</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search name, email or mobile..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
          />
        </View>

        {/* Filters */}
        <Text style={styles.filterHeading}>Exam</Text>

        {renderChips(
          ["All", ...examOptions],
          examFilter,
          (value) => updateFilter(setExamFilter, value)
        )}

        <Text style={styles.filterHeading}>Subscription</Text>

        {renderChips(
          ["All", ...subscriptionOptions],
          subscriptionFilter,
          (value) => updateFilter(setSubscriptionFilter, value)
        )}

        <Text style={styles.filterHeading}>Status</Text>

        {renderChips(
          ["All", ...statusOptions],
          statusFilter,
          (value) => updateFilter(setStatusFilter, value)
        )}

        {/* User count */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>All Users</Text>
          <Text style={styles.countText}>
            {filteredUsers.length} users found
          </Text>
        </View>

        {/* User Cards */}
        {paginatedUsers.length > 0 ? (
          paginatedUsers.map((user) => (
            <View key={user.id} style={styles.userCard}>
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
                <View>
                  <Text style={styles.detailLabel}>Exam</Text>
                  <Text style={styles.detailValue}>
                    {user.exam}
                  </Text>
                </View>

                <View>
                  <Text style={styles.detailLabel}>
                    Subscription
                  </Text>
                  <Text style={styles.detailValue}>
                    {user.subscription}
                  </Text>
                </View>

                <View>
                  <Text style={styles.detailLabel}>Status</Text>
                  <Text
                    style={[
                      styles.statusText,
                      user.status === "Active"
                        ? styles.activeText
                        : styles.inactiveText,
                    ]}
                  >
                    {user.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.lastActive}>
                Last Active: {user.lastActive}
              </Text>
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
            <Text style={styles.pageButtonText}>Previous</Text>
          </TouchableOpacity>

          <Text style={styles.pageNumber}>
            Page {currentPage} of {totalPages}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    gap: 8,
  },

  headerInfo: {
    flex: 1,
  },

  title: {
    fontSize: 21,
    fontWeight: "bold",
    color: COLORS.text,
  },

  subtitle: {
    color: "#7B8495",
    fontSize: 13,
    marginTop: 4,
  },

  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 8,
  },

  addButtonText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 13,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  searchIcon: {
    fontSize: 25,
    color: COLORS.muted,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    height: 46,
    color: COLORS.text,
    fontSize: 14,
  },

  filterHeading: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#374151",
    marginHorizontal: 16,
    marginTop: 16,
  },

  chipContainer: {
    paddingHorizontal: 16,
    paddingTop: 9,
    paddingBottom: 5,
    gap: 8,
  },

  chip: {
    borderWidth: 1,
    borderColor: "#D8DEE9",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.white,
  },

  selectedChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  chipText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "500",
  },

  selectedChipText: {
    color: COLORS.white,
  },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 22,
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },

  countText: {
    color: COLORS.muted,
    fontSize: 12,
  },

  userCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E8EBF1",
    elevation: 2,
  },

  userTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E8E4FF",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
  },

  avatarText: {
    color: COLORS.primary,
    fontWeight: "bold",
    fontSize: 18,
  },

  userInfo: {
    flex: 1,
    marginLeft: 11,
  },

  userName: {
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.text,
  },

  userEmail: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },

  userMobile: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },

  moreButton: {
    width: 35,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
  },

  moreText: {
    fontSize: 27,
    color: "#475569",
  },

  userDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#EDF0F4",
    paddingVertical: 12,
    marginTop: 13,
  },

  detailLabel: {
    fontSize: 11,
    color: "#94A3B8",
    marginBottom: 5,
  },

  detailValue: {
    fontSize: 12,
    color: "#334155",
    fontWeight: "bold",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "bold",
  },

  activeText: {
    color: COLORS.green,
  },

  inactiveText: {
    color: COLORS.red,
  },

  lastActive: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 10,
  },

  emptyContainer: {
    padding: 35,
    alignItems: "center",
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 25,
  },

  pageButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 7,
  },

  disabledButton: {
    backgroundColor: "#A5B4C9",
  },

  pageButtonText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 12,
  },

  pageNumber: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "600",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },

  actionModal: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 20,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.text,
  },

  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF0F4",
  },

  actionIcon: {
    fontSize: 19,
    width: 35,
    color: "#475569",
  },

  actionText: {
    fontSize: 15,
    color: "#334155",
    fontWeight: "500",
  },

  deleteText: {
    fontSize: 15,
    color: COLORS.red,
    fontWeight: "500",
  },

  // View modal
  formModal: {
    width: "100%",
    maxWidth: 430,
    maxHeight: "90%",
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
  },

  viewProfile: {
    alignItems: "center",
    paddingVertical: 15,
  },

  viewProfileName: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text,
    marginTop: 10,
  },

  viewProfileEmail: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },

  viewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF0F4",
  },

  viewLabel: {
    fontSize: 13,
    color: COLORS.muted,
  },

  viewValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "600",
    maxWidth: "60%",
    textAlign: "right",
  },

  // Form modal overlay
  formOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.50)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 20,
  },

  keyboardContainer: {
    width: "100%",
    flex: 1,
    justifyContent: "center",
  },

  userFormModal: {
    width: "100%",
    maxWidth: 460,
    maxHeight: "100%",
    alignSelf: "center",
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: "hidden",
    paddingTop: 20,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },

  modalSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 5,
  },

  closeButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },

  closeIcon: {
    fontSize: 20,
    color: COLORS.muted,
  },

  formScroll: {
    flexGrow: 0,
  },

  formScrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },

  // Profile picture section
  profileUploadSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F7FF",
    borderWidth: 1,
    borderColor: "#DDE3F5",
    borderRadius: 12,
    padding: 13,
    marginBottom: 20,
    gap: 14,
  },

  profilePreview: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: "#E8E4FF",
    borderWidth: 2,
    borderColor: "#E7A83E",
    justifyContent: "center",
    alignItems: "center",
    overflow: "visible",
  },

  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 39,
  },

  profileInitial: {
    fontSize: 29,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  cameraBadge: {
    position: "absolute",
    bottom: -3,
    right: -3,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },

  cameraText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "bold",
  },

  profileUploadInfo: {
    flex: 1,
  },

  profileTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.text,
  },

  profileSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 5,
    lineHeight: 16,
  },

  photoButtons: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 9,
    gap: 8,
  },

  chooseImageButton: {
    backgroundColor: COLORS.lightPurple,
    borderWidth: 1,
    borderColor: "#D9D2FF",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
  },

  chooseImageText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "bold",
  },

  removeImageButton: {
    paddingHorizontal: 7,
    paddingVertical: 7,
  },

  removeImageText: {
    color: COLORS.red,
    fontSize: 11,
    fontWeight: "600",
  },

  // Form fields
  fieldContainer: {
    marginBottom: 15,
  },

  fieldLabel: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "bold",
    marginBottom: 8,
  },

  input: {
    height: 46,
    borderWidth: 1,
    borderColor: "#D8DEE9",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },

  formGroup: {
    marginBottom: 14,
  },

  // Form buttons
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 12,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "bold",
  },

  cancelButton: {
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 5,
  },

  cancelText: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: "600",
  },
});
