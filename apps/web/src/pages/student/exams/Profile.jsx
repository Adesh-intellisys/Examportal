import "../../styles/Profile.css";
import { useRef, useState } from "react";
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
} from "lucide-react";
import { useNavigate } from "react-router-dom";


const initialStudent = {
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
  { label: "Home", icon: House, path: "/student/dashboard" },
  { label: "Exam", icon: ClipboardList, path: "/student/exams" },
  { label: "Practice", icon: BookOpen, path: "/student/practice" },
  { label: "Results", icon: ChartNoAxesColumn, path: "/student/results" },
  { label: "Profile", icon: UserRound, path: "/student/profile" },
  { label: "Settings", icon: Settings, path: "/student/settings" },
];

function InfoRow({ label, value, status }) {
  return (
    <div className="sp-info-row">
      <span className="sp-info-label">{label}</span>
      <span className="sp-info-colon">:</span>
      <span className="sp-info-value">
        {status ? (
          <span className="sp-status">
            <span className="sp-status-dot" />
            {value}
          </span>
        ) : (
          value
        )}
      </span>
    </div>
  );
}

function ProfileModal({ type, student, onClose, onSave }) {
  const isPassword = type === "password";

  const [form, setForm] = useState(
    isPassword
      ? { currentPassword: "", newPassword: "", confirmPassword: "" }
      : { name: student.name, email: student.email, phone: student.phone }
  );

  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (isPassword) {
      if (
        !form.currentPassword ||
        !form.newPassword ||
        !form.confirmPassword
      ) {
        setError("Please complete all password fields.");
        return;
      }

      if (form.newPassword.length < 8) {
        setError("Your new password must contain at least 8 characters.");
        return;
      }

      if (form.newPassword !== form.confirmPassword) {
        setError("New password and confirmation do not match.");
        return;
      }

      onSave({ ...form, action: "password" });
      return;
    }

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError("Please complete all profile fields.");
      return;
    }

    onSave({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      action: "profile",
    });
  };

  const title = isPassword
    ? "Change Password"
    : type === "edit"
      ? "Edit Profile"
      : "Update Information";

  return (
    <div
      className="sp-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="sp-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sp-modal-title"
      >
        <div className="sp-modal-heading">
          <div>
            <h2 id="sp-modal-title">{title}</h2>
            <p>
              {isPassword
                ? "Choose a strong password to protect your account."
                : "Review and update your student information."}
            </p>
          </div>

          <button
            type="button"
            className="sp-close-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>

        <form className="sp-form" onSubmit={handleSubmit}>
          {isPassword ? (
            <>
              {[
                ["currentPassword", "Current Password"],
                ["newPassword", "New Password"],
                ["confirmPassword", "Confirm New Password"],
              ].map(([name, label]) => (
                <label className="sp-field" key={name}>
                  <span>{label}</span>
                  <div className="sp-password-input">
                    <input
                      name={name}
                      type={showPasswords ? "text" : "password"}
                      value={form[name]}
                      onChange={updateField}
                      autoComplete={
                        name === "currentPassword"
                          ? "current-password"
                          : "new-password"
                      }
                      required
                    />
                    {name !== "currentPassword" && (
                      <button
                        type="button"
                        className="sp-password-toggle"
                        onClick={() => setShowPasswords(!showPasswords)}
                        aria-label={
                          showPasswords ? "Hide passwords" : "Show passwords"
                        }
                      >
                        {showPasswords ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    )}
                  </div>
                </label>
              ))}
            </>
          ) : (
            <>
              <label className="sp-field">
                <span>Full Name</span>
                <input
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  autoComplete="name"
                  required
                />
              </label>

              <label className="sp-field">
                <span>Email Address</span>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  autoComplete="email"
                  required
                />
              </label>

              <label className="sp-field">
                <span>Mobile Number</span>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  autoComplete="tel"
                  required
                />
              </label>
            </>
          )}

          {error && <p className="sp-form-error">{error}</p>}

          <div className="sp-modal-actions">
            <button
              type="button"
              className="sp-secondary-button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="sp-primary-button">
              {isPassword ? "Update Password" : "Save Changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const photoInputRef = useRef(null);

  const [student, setStudent] = useState(initialStudent);
  const [photo, setPhoto] = useState("");
  const [modalType, setModalType] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4000);
  };

  const handleSave = (data) => {
    if (data.action === "password") {
      // Connect to your authenticated backend password API here.
      // Never save a password in localStorage or frontend profile state.
      setModalType(null);
      showNotice(
        "Connect the password API to securely complete this change."
      );
      return;
    }

    const { action, ...profileFields } = data;
    setStudent((current) => ({ ...current, ...profileFields }));
    setModalType(null);
    showNotice("Profile information updated in this session.");
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showNotice("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showNotice("Please choose an image smaller than 5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const goTo = (path) => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <div className="sp-app">
      <header className="sp-topbar">
        <div className="sp-brand">
          <GraduationCap className="sp-brand-icon" size={36} />
          <span className="sp-brand-name">ExamPrep</span>
          <span className="sp-brand-divider" />
          <span className="sp-brand-tagline">Learn · Practice · Succeed</span>
        </div>

        <div className="sp-topbar-right">
          <button
            type="button"
            className="sp-notification-button"
            aria-label="Notifications"
            onClick={() => goTo("/student/notifications")}
          >
            <Bell size={23} />
            <span className="sp-notification-dot" />
          </button>

          <button
            type="button"
            className="sp-account-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
          >
            <span className="sp-header-avatar">
              <UserRound size={27} />
            </span>
            <span className="sp-header-user">
              <strong>{student.name}</strong>
              <small>Student</small>
            </span>
            <ChevronDown size={17} />
          </button>

          {menuOpen && (
            <div className="sp-account-menu">
              <button type="button" onClick={() => goTo("/student/profile")}>
                <UserRound size={16} /> My Profile
              </button>
              <button type="button" onClick={() => goTo("/student/settings")}>
                <Settings size={16} /> Settings
              </button>
              <button type="button" onClick={() => goTo("/login")}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="sp-layout">
        <aside className="sp-sidebar">
          <nav className="sp-navigation" aria-label="Student navigation">
            {navigation.map(({ label, icon: Icon, path }) => (
              <button
                type="button"
                key={label}
                className={`sp-nav-link ${label === "Profile" ? "active" : ""}`}
                onClick={() => goTo(path)}
              >
                <Icon size={24} strokeWidth={1.9} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="sp-support-card"
            onClick={() => goTo("/student/support")}
          >
            <Headset size={27} />
            <span>
              <strong>Need help?</strong>
              <small>Contact support</small>
            </span>
            <ChevronRight size={18} />
          </button>
        </aside>

        <main className="sp-main">
          <div className="sp-page-heading">
            <div>
              <h1>Profile</h1>
              <p>View and manage your personal information and exam details.</p>
            </div>

            <button
              type="button"
              className="sp-primary-button sp-edit-profile"
              onClick={() => setModalType("edit")}
            >
              <Pencil size={17} />
              Edit Profile
            </button>
          </div>

          {notice && (
            <div className="sp-notice" role="status">
              <CheckCircle2 size={19} />
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss notification"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <div className="sp-content-grid">
            <div className="sp-left-column">
              <section className="sp-card sp-identity-card">
                <div className="sp-photo-wrap">
                  {photo ? (
                    <img
                      src={photo}
                      className="sp-profile-photo"
                      alt="Student profile"
                    />
                  ) : (
                    <div className="sp-photo-placeholder">
                      {student.name
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                  )}

                  <button
                    type="button"
                    className="sp-camera-button"
                    onClick={() => photoInputRef.current?.click()}
                    aria-label="Upload profile photo"
                  >
                    <Camera size={19} />
                  </button>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handlePhotoChange}
                  />
                </div>

                <div className="sp-identity-details">
                  <h2>{student.name}</h2>
                  <p className="sp-role">{student.role}</p>
                  <div className="sp-contact-line">
                    <Mail size={19} />
                    <span>{student.email}</span>
                  </div>
                  <div className="sp-contact-line">
                    <Phone size={19} />
                    <span>{student.phone}</span>
                  </div>
                </div>
              </section>

              <section className="sp-card sp-exam-card">
                <div className="sp-section-heading">
                  <FileText size={25} />
                  <h2>Selected Exam Information</h2>
                </div>

                <div className="sp-exam-panel">
                  <InfoRow label="Exam Name" value={student.examName} />
                  <InfoRow label="Category" value={student.category} />
                  <InfoRow label="Exam Type" value={student.examType} />
                  <InfoRow label="Validity" value={student.validity} />
                  <InfoRow label="Attempt Limit" value={student.attemptLimit} />
                  <InfoRow label="Questions per Exam" value={student.questions} />

                  <button
                    type="button"
                    className="sp-certificate-row"
                    onClick={() => goTo("/student/results")}
                  >
                    <span className="sp-certificate-icon">
                      <FileText size={24} />
                    </span>
                    <span className="sp-certificate-copy">
                      <strong>Certificate</strong>
                      <small>Available after passing the exam</small>
                    </span>
                    <ChevronRight size={20} />
                  </button>
                </div>
              </section>
            </div>

            <div className="sp-right-column">
              <section className="sp-card sp-account-card">
                <div className="sp-section-heading sp-tinted-heading">
                  <UserRound size={25} />
                  <h2>Account Information</h2>
                </div>

                <div className="sp-account-information">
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
                </div>
              </section>

              <section className="sp-card sp-actions-card">
                <div className="sp-section-heading">
                  <Zap size={25} />
                  <h2>Actions</h2>
                </div>

                <div className="sp-action-buttons">
                  <button
                    type="button"
                    className="sp-action-button"
                    onClick={() => setModalType("update")}
                  >
                    <Pencil size={19} />
                    <span>Update Information</span>
                    <ChevronRight size={19} />
                  </button>

                  <button
                    type="button"
                    className="sp-action-button"
                    onClick={() => setModalType("password")}
                  >
                    <LockKeyhole size={19} />
                    <span>Change Password</span>
                    <ChevronRight size={19} />
                  </button>
                </div>

                <div className="sp-security-hint">
                  <ShieldCheck size={16} />
                  Keep your profile information up to date.
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      {modalType && (
        <ProfileModal
          type={modalType}
          student={student}
          onClose={() => setModalType(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
