import React, { useContext, useState } from "react";
import { AuthContext } from "../../../context/AuthContext";
import { avatarUrl } from "../../../services/dashboardimages";
import "../../../styles/profile.css";

export default function Profile() {
  const { user } = useContext(AuthContext) || {};
  const name = user?.name || "Vedika Sapkal";
  const [failed, setFailed] = useState(false);
  const photo = !failed ? (user?.avatar || `${import.meta.env.BASE_URL}vedika.jpg`) : avatarUrl(name);

  return (
    <section className="profile-page">
      <header className="profile-hero">
        <div className="profile-photo-wrap"><img src={photo} alt={`${name} profile`} onError={() => setFailed(true)} /></div>
        <div><span className="profile-kicker">STUDENT PROFILE</span><h1>{name}</h1><p>Your learning profile and exam preferences</p></div>
      </header>
      <div className="profile-grid">
        <article className="profile-card"><span className="profile-card-icon">🎓</span><div><small>Student name</small><strong>{name}</strong></div></article>
        <article className="profile-card"><span className="profile-card-icon">📚</span><div><small>Learning track</small><strong>JEE · NEET · CET</strong></div></article>
        <article className="profile-card"><span className="profile-card-icon">✨</span><div><small>Account status</small><strong>Active student</strong></div></article>
      </div>
    </section>
  );
}
