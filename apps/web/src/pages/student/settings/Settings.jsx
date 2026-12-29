import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import "../../../styles/settings.css";

const START_EXAM_PATH = "/exams";

const DEFAULT_PROFILE = {
  name: "Vedika Sapkal",
  email: "vedikasapkal@gmail.com",
  phone: "+91 98765 43210",
  role: "Student",
  status: "Active",
  avatar: `${import.meta.env.BASE_URL}vedika.jpg`,
};

const INFO_TILES = [
  {
    icon: "🎓",
    title: "Academic Details",
    value: "B.Tech – Information Technology",
    sub: "(2023 – 2026)",
  },
  {
    icon: "calendar",
    title: "Joined On",
    value: "15 Jan 2025",
  },
];

const ACTIVITIES = [
  {
    id: 1,
    activity: "Logged In",
    description: "Successfully logged into your account.",
    time: "03 Nov 2026, 10:45 AM",
    status: "Success",
    tone: "success",
    icon: "check",
    statusIcon: "check",
  },
  {
    id: 2,
    activity: "Attempted Mock Test",
    description: "Completed a mock test.",
    time: "02 Nov 2026, 07:20 PM",
    status: "Completed",
    tone: "info",
    icon: "check",
    statusIcon: "check",
  },
  {
    id: 3,
    activity: "Viewed Result",
    description: "Reviewed your latest examination result.",
    time: "01 Nov 2026, 06:15 PM",
    status: "Viewed",
    tone: "view",
    icon: "eye",
    statusIcon: "chevron-down",
  },
];

const INITIAL_DEVICES = [
  {
    id: "current",
    name: "This device",
    details: "Windows · Chrome · Pune, India · Active now",
    icon: "💻",
  },
  {
    id: "phone",
    name: "Redmi Note 12",
    details: "Android · App · Pune, India · 02 Nov 2026",
    icon: "📱",
  },
  {
    id: "tablet",
    name: "iPad Air",
    details: "iPadOS · Safari · Mumbai, India · 24 Oct 2026",
    icon: "📲",
  },
];

const SECTIONS = [
  {
    id: "account",
    label: "Account Settings",
    icon: "user",
    tone: "purple",
    desc: "View and manage your account details",
  },
  {
    id: "privacy",
    label: "Privacy Settings",
    icon: "shield",
    tone: "blue",
    desc: "Control profile visibility and data sharing",
  },
  {
    id: "password",
    label: "Password Settings",
    icon: "key",
    tone: "orange",
    desc: "Change your password",
  },
  {
    id: "notifications",
    label: "Notification Settings",
    icon: "bell",
    tone: "orange",
    desc: "Choose how you want to be notified",
  },
  {
    id: "security",
    label: "Security Settings",
    icon: "lock",
    tone: "violet",
    desc: "Two-factor authentication and trusted devices",
  },
  {
    id: "logout",
    label: "Logout",
    icon: "logout",
    tone: "red",
    desc: "Sign out of your account",
  },
];

/* ================= ICONS ================= */

const ICON_PATHS = {
  user: (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  shield: (
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  ),
  key: (
    <>
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
  lock: (
    <>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
  pencil: (
    <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" />
  ),
  camera: (
    <>
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </>
  ),
  check: <path d="M20 6 9 17l-5-5" />,
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  eye: (
    <>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c7 0 11 7 11 7a15 15 0 0 1-3.2 4.2" />
      <path d="M6.2 6.2C3.4 8.1 1 12 1 12s4 8 11 8a10.7 10.7 0 0 0 4.2-.9" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  arrow: (
    <>
      <path d="M5 12h14M12 5l7 7-7 7" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

/* ================= SMALL COMPONENTS ================= */

function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="settings-toggle-row">
      <span className="settings-toggle-copy">
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />

      <span className="settings-switch" aria-hidden="true" />
    </label>
  );
}

function LogoutModal({ open, onCancel, onConfirm }) {
  useEffect(() => {
    if (!open) return undefined;

    const onKey = (e) => e.key === "Escape" && onCancel();

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="settings-modal-backdrop" onClick={onCancel}>
      <div
        className="settings-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="settings-modal-icon" aria-hidden="true">
          <Icon name="logout" size={30} />
        </span>

        <h3 id="logout-title">Log out?</h3>

        <p>Are you sure you want to log out of your student account?</p>

        <div className="settings-modal-actions">
          <button
            type="button"
            className="settings-cancel-button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="button"
            className="settings-danger-button"
            onClick={onConfirm}
            autoFocus
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

function RecentActivityModal({ activities, onClose }) {
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(null);

  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 180);
  }, [closing, onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const pageContent = document.querySelector(".xh-content");
    const previousPageOverflow = pageContent?.style.overflowY;
    document.body.style.overflow = "hidden";
    if (pageContent) pageContent.style.overflowY = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      if (pageContent) pageContent.style.overflowY = previousPageOverflow;
      window.clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close]);

  return (
    <div
      className={`settings-activity-backdrop${closing ? " is-closing" : ""}`}
      onClick={close}
    >
      <section
        className={`settings-activity-dialog${closing ? " is-closing" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-activity-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="settings-activity-dialog-header">
          <div>
            <span className="settings-activity-dialog-icon" aria-hidden="true">
              <Icon name="activity" size={21} />
            </span>
            <div>
              <h2 id="settings-activity-dialog-title">All Recent Activities</h2>
              <p>Track your account activity and examination history.</p>
            </div>
          </div>
          <button
            type="button"
            className="settings-activity-dialog-close"
            onClick={close}
            aria-label="Close recent activities"
          >
            <Icon name="close" size={19} />
          </button>
        </header>

        {activities.length ? (
          <ol className="settings-activity-dialog-list">
            {activities.map((activity) => (
              <li className="settings-activity-dialog-item" key={activity.id}>
                <span className={`settings-activity-dialog-marker ${activity.tone}`} aria-hidden="true">
                  <Icon name={activity.icon} size={18} />
                </span>
                <div className="settings-activity-dialog-copy">
                  <div className="settings-activity-dialog-title-row">
                    <h3>{activity.activity}</h3>
                    <em className={`settings-activity-dialog-status ${activity.tone}`}>
                      <Icon name={activity.statusIcon} size={13} />
                      {activity.status}
                    </em>
                  </div>
                  <p>{activity.description}</p>
                  <time>{activity.time}</time>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="settings-activity-dialog-empty">
            <span aria-hidden="true"><Icon name="activity" size={24} /></span>
            <h3>No activity yet</h3>
            <p>Your account activity will appear here as you use ExamHub.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function SectionTitle({ section }) {
  return (
    <header className="settings-section-head">
      <span className="settings-section-icon" aria-hidden="true">
        <Icon name={section.icon} size={24} />
      </span>

      <div>
        <h2>{section.label}</h2>
        <p>{section.desc}</p>
      </div>
    </header>
  );
}

/* ================= SETTINGS PAGE ================= */

export default function Settings() {
  const navigate = useNavigate();
  const { onLogout = () => {} } = useOutletContext() || {};
  const { setUser } = useAuth() || {};

  const [active, setActive] = useState("account");
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [profileDraft, setProfileDraft] = useState(DEFAULT_PROFILE);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState({
    type: "",
    text: "",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
  });

  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    shareProgress: false,
    analytics: true,
  });

  const [twoFactor, setTwoFactor] = useState(false);
  const [devices, setDevices] = useState(INITIAL_DEVICES);

  const [password, setPassword] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [passwordVisibility, setPasswordVisibility] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  /* Load saved profile */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("student-profile");

      if (!saved) return;

      const parsed = JSON.parse(saved);

      if (
        typeof parsed.name !== "string" ||
        typeof parsed.email !== "string" ||
        typeof parsed.phone !== "string"
      ) {
        throw new Error("Saved profile data is invalid.");
      }

      const nextProfile = { ...DEFAULT_PROFILE, ...parsed };

      setProfile(nextProfile);
      setProfileDraft(nextProfile);

      setUser?.((user) => ({ ...user, name: nextProfile.name }));
    } catch (error) {
      console.error("Unable to load saved student profile.", error);

      setProfileMessage({
        type: "error",
        text: "Unable to load saved profile details.",
      });
    }
  }, [setUser]);

  /* Save profile */
  const saveProfile = () => {
    const nextProfile = {
      ...profileDraft,
      name: profileDraft.name.trim(),
      email: profileDraft.email.trim(),
      phone: profileDraft.phone.trim(),
    };

    if (!nextProfile.name) {
      setProfileMessage({
        type: "error",
        text: "Enter your name before saving.",
      });
      return;
    }

    if (
      nextProfile.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextProfile.email)
    ) {
      setProfileMessage({
        type: "error",
        text: "Enter a valid email address.",
      });
      return;
    }

    try {
      window.localStorage.setItem(
        "student-profile",
        JSON.stringify(nextProfile)
      );
    } catch (error) {
      console.error("Unable to save student profile.", error);

      setProfileMessage({
        type: "error",
        text: "Unable to save your profile in this browser.",
      });
      return;
    }

    setProfile(nextProfile);
    setUser?.((user) => ({ ...user, name: nextProfile.name }));
    setEditingProfile(false);

    setProfileMessage({
      type: "ok",
      text: "Profile saved on this device.",
    });
  };

  const startEdit = () => {
    setProfileDraft(profile);
    setEditingProfile(true);
    setProfileMessage({ type: "", text: "" });
  };

  const cancelProfileEdit = () => {
    setProfileDraft(profile);
    setEditingProfile(false);
    setProfileMessage({ type: "", text: "" });
  };

  const update = (setter, key, value) => {
    setter((cur) => ({ ...cur, [key]: value }));
  };

  /* Password form */
  const submitPassword = (event) => {
    event.preventDefault();

    if (!password.current || !password.next || !password.confirm) {
      setPasswordMessage({
        type: "error",
        text: "Complete all password fields before continuing.",
      });
    } else if (password.next.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "Your new password must be at least 8 characters.",
      });
    } else if (password.next !== password.confirm) {
      setPasswordMessage({
        type: "error",
        text: "The new password and confirmation do not match.",
      });
    } else {
      setPasswordMessage({
        type: "ok",
        text: "Password updated successfully (demo).",
      });

      setPassword({ current: "", next: "", confirm: "" });

      setPasswordVisibility({
        current: false,
        next: false,
        confirm: false,
      });
    }
  };

  const handleNav = (id) => {
    if (id === "logout") {
      setLogoutOpen(true);
      return;
    }

    setActive(id);
  };

  const confirmLogout = () => {
    setLogoutOpen(false);
    onLogout();
  };

  const current = SECTIONS.find((s) => s.id === active);
  const closeActivityModal = useCallback(() => setActivityOpen(false), []);

  const initials = profile.name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  /* ================= RENDER ================= */

  return (
    <main className="settings-page">
      <div className="settings-layout">
        {/* ===== LEFT SIDEBAR ===== */}
        <aside className="settings-side">
          <nav className="settings-nav" aria-label="Settings sections">
            {SECTIONS.map((s) => (
              <button
                type="button"
                key={s.id}
                className={`settings-nav-item tone-${s.tone}${
                  active === s.id ? " active" : ""
                }`}
                onClick={() => handleNav(s.id)}
              >
                <span className="settings-nav-icon">
                  <Icon name={s.icon} size={18} />
                </span>

                <span className="settings-nav-label">{s.label}</span>

                {active === s.id && <Icon name="chevron" size={18} />}
              </button>
            ))}
          </nav>

          {/* Achievement card retained */}
          <div className="settings-promo">
            <span className="settings-promo-trophy" aria-hidden="true">
              🏆
            </span>

            <h4>Achieve More</h4>
            <p>Keep learning and reach your goals!</p>

            <button
              type="button"
              className="settings-promo-button"
              onClick={() => navigate(START_EXAM_PATH)}
            >
              Start Exam <Icon name="arrow" size={16} />
            </button>
          </div>
        </aside>

        {/* ===== RIGHT CONTENT ===== */}
        <section className="settings-content" aria-live="polite">
          <div key={active} className="settings-section-body">
            {/* ===== ACCOUNT SETTINGS ===== */}
            {active === "account" && (
              <div className="settings-account">
                <article className="settings-account-information">
                  <header>
                    <span className="settings-header-icon" aria-hidden="true">
                      <Icon name="user" size={24} />
                    </span>

                    <div>
                      <h3>Account Information</h3>
                      <p>{current.desc}</p>
                    </div>

                    {editingProfile ? (
                      <div className="settings-edit-actions">
                        <button
                          type="button"
                          className="settings-edit-button"
                          onClick={saveProfile}
                        >
                          <Icon name="check" size={16} />
                          Save Changes
                        </button>

                        <button
                          type="button"
                          className="settings-cancel-edit-button"
                          onClick={cancelProfileEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="settings-edit-button"
                        onClick={startEdit}
                      >
                        <Icon name="pencil" size={16} />
                        Edit Profile
                      </button>
                    )}
                  </header>

                  <div className="settings-profile-details">
                    <div className="settings-avatar">
                      {avatarFailed ? (
                        <span className="settings-avatar-fallback">
                          {initials}
                        </span>
                      ) : (
                        <img
                          src={profile.avatar}
                          alt={`${profile.name} profile`}
                          onError={() => setAvatarFailed(true)}
                        />
                      )}

                      <span
                        className="settings-avatar-badge"
                        aria-hidden="true"
                      >
                        <Icon name="camera" size={15} />
                      </span>
                    </div>

                    <dl className="settings-fields">
                      <div>
                        <dt>Full Name</dt>
                        <dd>
                          {editingProfile ? (
                            <input
                              aria-label="Full name"
                              className="settings-profile-input"
                              value={profileDraft.name}
                              onChange={(e) =>
                                setProfileDraft({
                                  ...profileDraft,
                                  name: e.target.value,
                                })
                              }
                            />
                          ) : (
                            profile.name
                          )}
                        </dd>
                      </div>

                      <div>
                        <dt>Email Address</dt>
                        <dd>
                          {editingProfile ? (
                            <input
                              aria-label="Email address"
                              type="email"
                              className="settings-profile-input"
                              value={profileDraft.email}
                              onChange={(e) =>
                                setProfileDraft({
                                  ...profileDraft,
                                  email: e.target.value,
                                })
                              }
                            />
                          ) : (
                            profile.email || "Not provided"
                          )}
                        </dd>
                      </div>

                      <div>
                        <dt>Phone Number</dt>
                        <dd>
                          {editingProfile ? (
                            <input
                              aria-label="Phone number"
                              type="tel"
                              className="settings-profile-input"
                              value={profileDraft.phone}
                              onChange={(e) =>
                                setProfileDraft({
                                  ...profileDraft,
                                  phone: e.target.value,
                                })
                              }
                            />
                          ) : (
                            profile.phone || "Not provided"
                          )}
                        </dd>
                      </div>

                      <div>
                        <dt>Role</dt>
                        <dd>{profile.role}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="settings-status-row">
                    <h4>Account Status</h4>

                    <strong className="settings-active-badge">
                      <Icon name="check" size={18} />
                      {profile.status}
                    </strong>
                  </div>

                  {profileMessage.text && (
                    <p
                      className={`settings-form-message ${profileMessage.type}`}
                      role="status"
                    >
                      {profileMessage.text}
                    </p>
                  )}
                </article>

                {/* Academic / Joined cards */}
                <div className="settings-tiles">
                  {INFO_TILES.map((t) => (
                    <article key={t.title} className="settings-tile">
                      <span className="settings-tile-icon" aria-hidden="true">
                        {t.icon.length > 2 ? (
                          <Icon name={t.icon} size={24} />
                        ) : (
                          t.icon
                        )}
                      </span>

                      <div>
                        <strong>{t.title}</strong>
                        <small>{t.value}</small>
                        {t.sub && <small>{t.sub}</small>}
                      </div>

                      <span className="settings-tile-arrow" aria-hidden="true">
                        <Icon name="chevron" size={20} />
                      </span>
                    </article>
                  ))}
                </div>

                {/* Recent Activity */}
                <article className="settings-activity">
                  <header>
                    <span className="settings-activity-icon" aria-hidden="true">
                      <Icon name="activity" size={22} />
                    </span>

                    <div>
                      <h3>Recent Activity</h3>
                      <p>Track your recent activities</p>
                    </div>

                    <button
                      type="button"
                      className="settings-viewall-button"
                      onClick={() => setActivityOpen(true)}
                    >
                      View All <Icon name="arrow" size={15} />
                    </button>
                  </header>

                  <div
                    className="settings-activity-table"
                    role="table"
                    aria-label="Recent account activity"
                  >
                    {ACTIVITIES.map((a) => (
                      <div
                        className="settings-activity-row"
                        role="row"
                        key={a.id}
                      >
                        <span
                          role="cell"
                          className="settings-activity-name"
                        >
                          <i
                            className={`settings-activity-dot ${a.tone}`}
                          >
                            <Icon name={a.icon} size={16} />
                          </i>
                          {a.activity}
                        </span>

                        <span
                          role="cell"
                          className="settings-activity-time"
                        >
                          {a.time}
                        </span>

                        <span
                          role="cell"
                          className="settings-activity-status"
                        >
                          <em className={`settings-pill ${a.tone}`}>
                            <Icon name={a.statusIcon} size={13} />
                            {a.status}
                          </em>
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              </div>
            )}

            {/* ===== NOTIFICATIONS ===== */}
            {active === "notifications" && (
              <>
                <SectionTitle section={current} />

                <div className="settings-options">
                  <Toggle
                    label="Email notifications"
                    description="Exam reminders and important account updates"
                    checked={notifications.email}
                    onChange={(v) => update(setNotifications, "email", v)}
                  />

                  <Toggle
                    label="SMS notifications"
                    description={`Time-sensitive reminders sent to ${
                      profile.phone || "your phone"
                    }`}
                    checked={notifications.sms}
                    onChange={(v) => update(setNotifications, "sms", v)}
                  />

                  <Toggle
                    label="Push notifications"
                    description="Updates from Exam Hub on this device"
                    checked={notifications.push}
                    onChange={(v) => update(setNotifications, "push", v)}
                  />
                </div>
              </>
            )}

            {/* ===== PRIVACY ===== */}
            {active === "privacy" && (
              <>
                <SectionTitle section={current} />

                <div className="settings-options">
                  <Toggle
                    label="Profile visibility"
                    description="Allow other students to see your learning profile"
                    checked={privacy.profileVisible}
                    onChange={(v) => update(setPrivacy, "profileVisible", v)}
                  />

                  <Toggle
                    label="Share learning progress"
                    description="Use your progress to improve recommendations"
                    checked={privacy.shareProgress}
                    onChange={(v) => update(setPrivacy, "shareProgress", v)}
                  />

                  <Toggle
                    label="Usage analytics"
                    description="Share anonymous usage data to help improve Exam Hub"
                    checked={privacy.analytics}
                    onChange={(v) => update(setPrivacy, "analytics", v)}
                  />
                </div>
              </>
            )}

            {/* ===== SECURITY ===== */}
            {active === "security" && (
              <>
                <SectionTitle section={current} />

                <div className="settings-options">
                  <Toggle
                    label="Two-factor authentication"
                    description="Add an extra verification step when signing in"
                    checked={twoFactor}
                    onChange={setTwoFactor}
                  />
                </div>

                <div className="settings-device-heading">
                  <div>
                    <h3>Trusted devices</h3>
                    <p>Devices that have accessed this account</p>
                  </div>

                  <span>
                    {devices.length}{" "}
                    {devices.length === 1 ? "device" : "devices"}
                  </span>
                </div>

                <div className="settings-device-list">
                  {devices.length ? (
                    devices.map((d) => (
                      <article className="settings-device" key={d.id}>
                        <span
                          className="settings-device-icon"
                          aria-hidden="true"
                        >
                          {d.icon}
                        </span>

                        <div>
                          <strong>{d.name}</strong>
                          <small>{d.details}</small>
                        </div>

                        {d.id !== "current" && (
                          <button
                            type="button"
                            onClick={() =>
                              setDevices((items) =>
                                items.filter((i) => i.id !== d.id)
                              )
                            }
                          >
                            Remove
                          </button>
                        )}
                      </article>
                    ))
                  ) : (
                    <p className="settings-empty">No trusted devices.</p>
                  )}
                </div>
              </>
            )}

            {/* ===== PASSWORD ===== */}
            {active === "password" && (
              <>
                <SectionTitle section={current} />

                <form
                  className="settings-password-form"
                  onSubmit={submitPassword}
                >
                  {/* Current password */}
                  <label>
                    Current password

                    <span className="settings-password-input-wrap">
                      <input
                        type={
                          passwordVisibility.current ? "text" : "password"
                        }
                        autoComplete="current-password"
                        value={password.current}
                        onChange={(e) =>
                          setPassword({
                            ...password,
                            current: e.target.value,
                          })
                        }
                      />

                      <button
                        type="button"
                        className="settings-password-eye"
                        aria-label={
                          passwordVisibility.current
                            ? "Hide current password"
                            : "Show current password"
                        }
                        onClick={() =>
                          setPasswordVisibility((v) => ({
                            ...v,
                            current: !v.current,
                          }))
                        }
                      >
                        <Icon
                          name={
                            passwordVisibility.current ? "eyeOff" : "eye"
                          }
                          size={18}
                        />
                      </button>
                    </span>
                  </label>

                  {/* New password */}
                  <label>
                    New password

                    <span className="settings-password-input-wrap">
                      <input
                        type={passwordVisibility.next ? "text" : "password"}
                        autoComplete="new-password"
                        value={password.next}
                        onChange={(e) =>
                          setPassword({
                            ...password,
                            next: e.target.value,
                          })
                        }
                      />

                      <button
                        type="button"
                        className="settings-password-eye"
                        aria-label={
                          passwordVisibility.next
                            ? "Hide new password"
                            : "Show new password"
                        }
                        onClick={() =>
                          setPasswordVisibility((v) => ({
                            ...v,
                            next: !v.next,
                          }))
                        }
                      >
                        <Icon
                          name={passwordVisibility.next ? "eyeOff" : "eye"}
                          size={18}
                        />
                      </button>
                    </span>
                  </label>

                  {/* Confirm password */}
                  <label>
                    Confirm new password

                    <span className="settings-password-input-wrap">
                      <input
                        type={
                          passwordVisibility.confirm ? "text" : "password"
                        }
                        autoComplete="new-password"
                        value={password.confirm}
                        onChange={(e) =>
                          setPassword({
                            ...password,
                            confirm: e.target.value,
                          })
                        }
                      />

                      <button
                        type="button"
                        className="settings-password-eye"
                        aria-label={
                          passwordVisibility.confirm
                            ? "Hide confirmation password"
                            : "Show confirmation password"
                        }
                        onClick={() =>
                          setPasswordVisibility((v) => ({
                            ...v,
                            confirm: !v.confirm,
                          }))
                        }
                      >
                        <Icon
                          name={
                            passwordVisibility.confirm
                              ? "eyeOff"
                              : "eye"
                          }
                          size={18}
                        />
                      </button>
                    </span>
                  </label>

                  {passwordMessage.text && (
                    <p
                      className={`settings-form-message ${passwordMessage.type}`}
                      role="status"
                    >
                      {passwordMessage.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="settings-primary-button"
                  >
                    Update password
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </div>

      {/* ===== LOGOUT MODAL ===== */}
      <LogoutModal
        open={logoutOpen}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={confirmLogout}
      />

      {activityOpen && (
        <RecentActivityModal
          activities={ACTIVITIES}
          onClose={closeActivityModal}
        />
      )}
    </main>
  );
}
