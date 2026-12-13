import React, { useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { allNavigationItems, sampleNotifications } from "../../utils/studentNavigation";
import "../../styles/topbar.css";

export default function Topbar({ onMenuClick, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext) || {};

  const userName = user?.name || "Student";
  const initial = userName.charAt(0).toUpperCase();

  // user avatar first, then /vedika.jpg, then the first letter
  const [photoFailed, setPhotoFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const avatarSrc =
    !photoFailed && user?.avatar
      ? user.avatar
      : `${import.meta.env.BASE_URL}vedika.jpg`;

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const currentItem =
    allNavigationItems.find((item) => location.pathname.startsWith(item.path)) ||
    allNavigationItems[0];

  useEffect(() => {
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleImgError = () => {
    if (!photoFailed && user?.avatar) setPhotoFailed(true);
    else setAvatarFailed(true);
  };

  return (
    <header className="student-topbar">
      <button
        type="button"
        className="student-icon-btn student-menu-button"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <span className="student-burger">
          <i />
          <i />
          <i />
        </span>
      </button>

      <div className="student-topbar-title">
        <h2>{currentItem.label}</h2>
      </div>

      <div className="student-search">
        <span className="student-search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
        </span>
        <input type="search" placeholder="Search exams, tests, topics..." aria-label="Search" />
      </div>

      <div className="student-topbar-actions">
        {/* Notifications */}
        <div className="student-dropdown-wrap" ref={notifRef}>
          <button
            type="button"
            className="student-icon-btn"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
          >
            <svg className="student-bell-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>
            <span className="student-badge">{sampleNotifications.length}</span>
          </button>

          {notifOpen && (
            <div className="student-dropdown student-notifications">
              <div className="student-dropdown-head">Notifications</div>
              {sampleNotifications.map((note) => (
                <div className="student-notification" key={note.id}>
                  <span className="student-notification-icon">{note.icon}</span>
                  <div>
                    <strong>{note.title}</strong>
                    <p>{note.text}</p>
                    <small>{note.time}</small>
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="student-dropdown-footer"
                onClick={() => navigate("/student/notifications")}
              >
                View all notifications →
              </button>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="student-dropdown-wrap" ref={profileRef}>
          <button
            type="button"
            className="student-profile-button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-label="Profile menu"
          >
            <span className="student-avatar">
              {avatarFailed ? (
                initial
              ) : (
                <img
                  src={avatarSrc}
                  alt=""
                  onError={handleImgError}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              )}
            </span>
            <span className="student-profile-name">{userName}</span>
            <span className="student-caret">▾</span>
          </button>

          {profileOpen && (
            <div className="student-dropdown student-profile-menu">
              <button type="button" onClick={() => navigate("/student/profile")}>👤 My Profile</button>
              <button type="button" onClick={() => navigate("/student/settings")}>⚙️ Settings</button>
              <button type="button" className="danger" onClick={onLogout}>🚪 Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}