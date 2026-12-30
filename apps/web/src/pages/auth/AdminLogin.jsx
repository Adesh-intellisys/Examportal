
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowLeft,
} from "lucide-react";
import "../../styles/AdminLogin.css";

const ADMIN_EMAIL = "admin@examportal.com";
const DEFAULT_PASSWORD = "Admin@123";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [forgotMode, setForgotMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getSavedPassword = () => {
    return localStorage.getItem("examportal_admin_password")
      || DEFAULT_PASSWORD;
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    if (
      email.trim().toLowerCase() !== ADMIN_EMAIL ||
      password !== getSavedPassword()
    ) {
      setError("Invalid email or password. Please try again.");
      return;
    }

    localStorage.setItem("examportal_admin_logged_in", "true");
    navigate("/admin/dashboard", { replace: true });
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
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

    localStorage.setItem(
      "examportal_admin_password",
      newPassword
    );

    setMessage("Password reset successfully! Please login.");

    setNewPassword("");
    setConfirmPassword("");
    setPassword("");
    setForgotMode(false);
  };

  return (
    <div className="adminLoginPage">

      <div className="loginBackgroundShape shapeOne"></div>
      <div className="loginBackgroundShape shapeTwo"></div>

      <div className="adminLoginCard">

        <div className="adminUserIcon">
          <UserRound size={34} strokeWidth={1.8} />
        </div>

        <h2>{forgotMode ? "Reset Password" : "Admin Login"}</h2>

        <p className="loginSubtitle">
          {forgotMode
            ? "Create a new password for your admin account."
            : "Welcome back! Please login to your account."}
        </p>

        {error && (
          <div className="loginError">{error}</div>
        )}

        {message && (
          <div className="loginSuccess">{message}</div>
        )}

        {!forgotMode ? (

          <form onSubmit={handleLogin}>

            <div className="loginInputGroup">
              <label>Email or Username</label>

              <div className="loginInputBox">
                <Mail size={19} />

                <input
                  type="text"
                  placeholder="Enter admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="loginInputGroup">
              <label>Password</label>

              <div className="loginInputBox">
                <LockKeyhole size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="passwordEyeButton"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="loginOptions">
              <button
                type="button"
                className="forgotPasswordButton"
                onClick={() => {
                  setError("");
                  setMessage("");
                  setForgotMode(true);
                }}
              >
                Forgot Password?
              </button>
            </div>

            <button type="submit" className="adminLoginButton">
              Log In
            </button>

          </form>

        ) : (

          <form onSubmit={handleResetPassword}>

            <div className="loginInputGroup">
              <label>Admin Email</label>

              <div className="loginInputBox">
                <Mail size={19} />

                <input
                  type="email"
                  placeholder="Enter admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="loginInputGroup">
              <label>New Password</label>

              <div className="loginInputBox">
                <LockKeyhole size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="passwordEyeButton"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="loginInputGroup">
              <label>Confirm Password</label>

              <div className="loginInputBox">
                <LockKeyhole size={19} />

                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="adminLoginButton">
              Reset Password
            </button>

            <button
              type="button"
              className="backToLoginButton"
              onClick={() => {
                setForgotMode(false);
                setError("");
                setMessage("");
              }}
            >
              <ArrowLeft size={16} /> Back to Login
            </button>

          </form>

        )}

        <div className="loginFooter">
          <span>Secure Admin Access</span>
        </div>

      </div>
    </div>
  );
}
