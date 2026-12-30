
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

const ADMIN_EMAIL = "admin@examportal.com";
const DEFAULT_PASSWORD = "Admin@123";

type Props = {
  onLoginSuccess: () => void;
};

export default function AdminLoginScreen({ onLoginSuccess }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [savedPassword, setSavedPassword] = useState(DEFAULT_PASSWORD);

  useEffect(() => {
    loadPassword();
  }, []);

  const loadPassword = async () => {
    try {
      const storedPassword = await AsyncStorage.getItem(
        "examportal_admin_password"
      );

      if (storedPassword) {
        setSavedPassword(storedPassword);
      }
    } catch (err) {
      console.log("Password loading error:", err);
    }
  };

  // ADMIN LOGIN
  const handleLogin = async () => {
    setError("");
    setMessage("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    if (
      email.trim().toLowerCase() !== ADMIN_EMAIL ||
      password !== savedPassword
    ) {
      setError("Invalid email or password. Please try again.");
      return;
    }

    try {
      await AsyncStorage.setItem(
        "examportal_admin_logged_in",
        "true"
      );

      onLoginSuccess();
    } catch (err) {
      setError("Unable to login. Please try again.");
    }
  };

  // RESET PASSWORD
  const handleResetPassword = async () => {
    setError("");
    setMessage("");

    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setError("Admin email not found.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await AsyncStorage.setItem(
        "examportal_admin_password",
        newPassword
      );

      setSavedPassword(newPassword);

      setNewPassword("");
      setConfirmPassword("");
      setPassword("");

      setForgotMode(false);

      setMessage("Password reset successfully! Please login.");
    } catch (err) {
      setError("Unable to reset password.");
    }
  };

  const openForgotPassword = () => {
    setError("");
    setMessage("");
    setForgotMode(true);
  };

  const backToLogin = () => {
    setError("");
    setMessage("");
    setForgotMode(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
      />

      <View style={styles.backgroundCircleOne} />
      <View style={styles.backgroundCircleTwo} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.loginCard}>

            {/* ADMIN ICON */}
            <View style={styles.adminIcon}>
              <Ionicons
                name="person-outline"
                size={36}
                color="#FFFFFF"
              />
            </View>

            {/* HEADING */}
            <Text style={styles.heading}>
              {forgotMode ? "Reset Password" : "Admin Login"}
            </Text>

            <Text style={styles.subtitle}>
              {forgotMode
                ? "Create a new password for your admin account."
                : "Welcome back! Please login to your account."}
            </Text>

            {/* ERROR */}
            {error !== "" && (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={19}
                  color="#DC2626"
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* SUCCESS */}
            {message !== "" && (
              <View style={styles.successBox}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={19}
                  color="#15803D"
                />
                <Text style={styles.successText}>{message}</Text>
              </View>
            )}

            {/* EMAIL */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {forgotMode ? "Admin Email" : "Email or Username"}
              </Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color="#718096"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter admin email"
                  placeholderTextColor="#9AA7B8"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            {!forgotMode ? (
              <>
                {/* LOGIN PASSWORD */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Password</Text>

                  <View style={styles.inputBox}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color="#718096"
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Enter your password"
                      placeholderTextColor="#9AA7B8"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                    />

                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <Ionicons
                        name={
                          showPassword
                            ? "eye-off-outline"
                            : "eye-outline"
                        }
                        size={21}
                        color="#718096"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* FORGOT PASSWORD */}
                <TouchableOpacity
                  style={styles.forgotButton}
                  onPress={openForgotPassword}
                >
                  <Text style={styles.forgotText}>
                    Forgot Password?
                  </Text>
                </TouchableOpacity>

                {/* LOGIN BUTTON */}
                <TouchableOpacity
                  style={styles.loginButton}
                  onPress={handleLogin}
                  activeOpacity={0.85}
                >
                  <Text style={styles.loginButtonText}>
                    Log In
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={19}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>
              </>
            ) : (
              <>
                {/* NEW PASSWORD */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>New Password</Text>

                  <View style={styles.inputBox}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color="#718096"
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Enter new password"
                      placeholderTextColor="#9AA7B8"
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry={!showPassword}
                    />

                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <Ionicons
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        size={21}
                        color="#718096"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* CONFIRM PASSWORD */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Confirm Password</Text>

                  <View style={styles.inputBox}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color="#718096"
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Confirm new password"
                      placeholderTextColor="#9AA7B8"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.loginButton}
                  onPress={handleResetPassword}
                  activeOpacity={0.85}
                >
                  <Text style={styles.loginButtonText}>
                    Reset Password
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.backButton}
                  onPress={backToLogin}
                >
                  <Ionicons
                    name="arrow-back"
                    size={18}
                    color="#0755AE"
                  />

                  <Text style={styles.backButtonText}>
                    Back to Login
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* FOOTER */}
            <View style={styles.footer}>
              <Ionicons
                name="shield-checkmark-outline"
                size={16}
                color="#718096"
              />

              <Text style={styles.footerText}>
                Secure Admin Access
              </Text>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101D42",
    overflow: "hidden",
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
    minHeight: "100%",
  },

  backgroundCircleOne: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(255,255,255,0.045)",
    top: -130,
    right: -120,
  },

  backgroundCircleTwo: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(255,255,255,0.04)",
    bottom: -130,
    left: -120,
  },

  loginCard: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 25,
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },

  adminIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#0755AE",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 18,
    elevation: 5,
  },

  heading: {
    fontSize: 27,
    fontWeight: "700",
    color: "#101D42",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 13,
    color: "#718096",
    textAlign: "center",
    marginTop: 9,
    marginBottom: 28,
    lineHeight: 20,
  },

  inputGroup: {
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#14243B",
    marginBottom: 9,
  },

  inputBox: {
    height: 53,
    borderWidth: 1,
    borderColor: "#DCE4EF",
    backgroundColor: "#F8FAFF",
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    gap: 10,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: "#14243B",
    paddingVertical: 8,
  },

  forgotButton: {
    alignSelf: "flex-end",
    marginTop: -5,
    marginBottom: 24,
  },

  forgotText: {
    color: "#0755AE",
    fontSize: 13,
    fontWeight: "600",
  },

  loginButton: {
    height: 53,
    backgroundColor: "#0755AE",
    borderRadius: 9,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    elevation: 3,
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF0F0",
    borderColor: "#FECACA",
    borderWidth: 1,
    padding: 11,
    borderRadius: 8,
    marginBottom: 18,
    gap: 8,
  },

  errorText: {
    flex: 1,
    color: "#DC2626",
    fontSize: 12,
  },

  successBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF3",
    borderColor: "#BBF7D0",
    borderWidth: 1,
    padding: 11,
    borderRadius: 8,
    marginBottom: 18,
    gap: 8,
  },

  successText: {
    flex: 1,
    color: "#15803D",
    fontSize: 12,
  },

  backButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginTop: 18,
  },

  backButtonText: {
    color: "#0755AE",
    fontSize: 14,
    fontWeight: "600",
  },

  footer: {
    borderTopWidth: 1,
    borderTopColor: "#E8EDF5",
    marginTop: 26,
    paddingTop: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  footerText: {
    fontSize: 12,
    color: "#718096",
  },
});
