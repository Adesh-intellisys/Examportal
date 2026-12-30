import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "../../theme/Register";

type Props = {
  onBackToLogin: () => void;
};

type FormData = {
  name: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
};

const initialFormData: FormData = {
  name: "",
  email: "",
  mobile: "",
  password: "",
  confirmPassword: "",
};

export default function AdminRegisterScreen({
  onBackToLogin,
}: Props) {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;

    const timeout = setTimeout(onBackToLogin, 1500);

    return () => clearTimeout(timeout);
  }, [message, onBackToLogin]);

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleRegister = async () => {
    setError("");
    setMessage("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const mobile = formData.mobile.trim();
    const { password, confirmPassword } = formData;

    if (!name || !email || !mobile || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await AsyncStorage.multiSet([
        ["examportal_admin_email", email],
        ["examportal_admin_password", password],
      ]);

      setFormData(initialFormData);
      setMessage("Registration successful! Please login.");
    } catch (registrationError) {
      console.error("Admin registration error:", registrationError);
      setError("Unable to create your account. Please try again.");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#101D42" barStyle="light-content" />

      <View style={styles.backgroundCircleOne} />
      <View style={styles.backgroundCircleTwo} />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            {/* Registration Icon */}
            <View style={styles.registerIcon}>
              <Ionicons
                name="person-add-outline"
                size={30}
                color="#FFFFFF"
              />
            </View>

            {/* Heading */}
            <Text style={styles.heading}>
              Create Student Account
            </Text>

            <Text style={styles.subtitle}>
              Register to access your student dashboard.
            </Text>

            {/* Error Message */}
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={19}
                  color="#DC2626"
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Success Message */}
            {message ? (
              <View style={styles.successBox}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={19}
                  color="#15803D"
                />
                <Text style={styles.successText}>{message}</Text>
              </View>
            ) : null}

            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name="person-outline"
                  size={19}
                  color="#718096"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor="#9AA7B8"
                  value={formData.name}
                  onChangeText={(value) => updateField("name", value)}
                  autoCapitalize="words"
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color="#718096"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#9AA7B8"
                  value={formData.email}
                  onChangeText={(value) => updateField("email", value)}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Mobile */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Mobile Number</Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name="call-outline"
                  size={19}
                  color="#718096"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter 10-digit mobile number"
                  placeholderTextColor="#9AA7B8"
                  value={formData.mobile}
                  onChangeText={(value) => updateField("mobile", value)}
                  keyboardType="phone-pad"
                  maxLength={10}
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color="#718096"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Create password"
                  placeholderTextColor="#9AA7B8"
                  value={formData.password}
                  onChangeText={(value) => updateField("password", value)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="next"
                />

                <TouchableOpacity
                  onPress={() => setShowPassword((visible) => !visible)}
                  accessibilityLabel={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={21}
                    color="#718096"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color="#718096"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Confirm your password"
                  placeholderTextColor="#9AA7B8"
                  value={formData.confirmPassword}
                  onChangeText={(value) =>
                    updateField("confirmPassword", value)
                  }
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  returnKeyType="done"
                />

                <TouchableOpacity
                  onPress={() =>
                    setShowConfirmPassword((visible) => !visible)
                  }
                  accessibilityLabel={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  <Ionicons
                    name={
                      showConfirmPassword
                        ? "eye-off-outline"
                        : "eye-outline"
                    }
                    size={21}
                    color="#718096"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Create Account Button */}
            <TouchableOpacity
              style={styles.registerButton}
              onPress={handleRegister}
              activeOpacity={0.85}
            >
              <Text style={styles.registerButtonText}>
                Create Account
              </Text>

              <Ionicons
                name="arrow-forward"
                size={18}
                color="#FFFFFF"
              />
            </TouchableOpacity>

            {/* Back to Login */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBackToLogin}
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

            {/* Footer */}
            <View style={styles.footer}>
              <Ionicons
                name="shield-checkmark-outline"
                size={16}
                color="#718096"
              />

              <Text style={styles.footerText}>
                Secure Admin Registration
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}