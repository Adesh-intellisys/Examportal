import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Phone,
  ArrowLeft,
  UserPlus,
} from "lucide-react";
import "../../styles/Register.css";

export default function AdminRegister() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const { name, email, mobile, password, confirmPassword } = formData;

    if (!name.trim() || !email.trim() || !mobile.trim() ||
        !password || !confirmPassword) {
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

    // Demo-only registration using browser storage.
    const admins = JSON.parse(
      localStorage.getItem("examportal_admins") || "[]"
    );

    if (admins.some(
      (admin) => admin.email.toLowerCase() === email.trim().toLowerCase()
    )) {
      setError("This email is already registered.");
      return;
    }

    admins.push({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      mobile,
      password,
    });

    localStorage.setItem("examportal_admins", JSON.stringify(admins));

    setMessage("Registration successful! Please login.");

    setFormData({
      name: "",
      email: "",
      mobile: "",
      password: "",
      confirmPassword: "",
    });

    setTimeout(() => navigate("/admin/login"), 1500);
  };

  return (
    <div className="adminRegisterPage">

      <div className="registerBackgroundShape registerShapeOne"></div>
      <div className="registerBackgroundShape registerShapeTwo"></div>

      <div className="adminRegisterCard">

        <div className="adminRegisterIcon">
          <UserPlus size={34} strokeWidth={1.8} />
        </div>

        <h2>Create Student Account</h2>

        <p className="registerSubtitle">
          Register to access your student dashboard.
        </p>

        {error && <div className="registerError">{error}</div>}

        {message && <div className="registerSuccess">{message}</div>}

        <form onSubmit={handleRegister}>

          <div className="registerInputGroup">
            <label>Full Name</label>
            <div className="registerInputBox">
              <UserRound size={19} />
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="registerInputGroup">
            <label>Email Address</label>
            <div className="registerInputBox">
              <Mail size={19} />
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="registerInputGroup">
            <label>Mobile Number</label>
            <div className="registerInputBox">
              <Phone size={19} />
              <input
                type="tel"
                name="mobile"
                placeholder="Enter 10-digit mobile number"
                value={formData.mobile}
                onChange={handleChange}
                maxLength={10}
              />
            </div>
          </div>

          <div className="registerInputGroup">
            <label>Password</label>
            <div className="registerInputBox">
              <LockKeyhole size={19} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create password"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="registerEyeButton"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="registerInputGroup">
            <label>Confirm Password</label>
            <div className="registerInputBox">
              <LockKeyhole size={19} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              <button
                type="button"
                className="registerEyeButton"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword
                  ? <EyeOff size={20} />
                  : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button type="submit" className="adminRegisterButton">
            Create Account
          </button>

          <button
            type="button"
            className="registerBackButton"
            onClick={() => navigate("/admin/login")}
          >
            <ArrowLeft size={16} />
            Back to Login
          </button>

        </form>

        <div className="registerFooter">
          <span>Secure Admin Registration</span>
        </div>

      </div>
    </div>
  );
}