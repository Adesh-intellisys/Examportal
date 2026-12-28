import "../../../styles/profile.css";
import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck, CalendarClock, Camera, CheckCircle2, ClipboardList, Copy, Eye, EyeOff,
  FileText, GraduationCap, IdCard, Layers, ListChecks, LockKeyhole, Mail,
  MessageCircle, Pencil, Phone, ShieldCheck, Target, User, UserRound, X,
} from "lucide-react";

const PHOTO_KEY = "examhub-profile-photo";
const PROFILE_KEY = "examhub-profile-info";

const initialStudent = {
  name: "Gayatri Gadbail",
  email: "gayatri.gadbail@gmail.com",
  phone: "+91 93591 71730",
  studentId: "STU10024",
  status: "Active",
};

const examRows = [
  ["Exam Name", "Full Stack Development", FileText],
  ["Category", "Technical", Layers],
  ["Exam Type", "Free Exam", BadgeCheck],
  ["Validity", "30 Days", CalendarClock],
  ["Attempt Limit", "3", Target],
  ["Questions per Exam", "30", ListChecks],
];

const readStored = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStored = (key, value) => {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
};

// Crop to a 400x400 square so the photo is small enough to store
function toSquare(source, width, height, mirror = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 400;
  const ctx = canvas.getContext("2d");
  const side = Math.min(width, height);
  if (mirror) {
    ctx.translate(400, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, (width - side) / 2, (height - side) / 2, side, side, 0, 0, 400, 400);
  return canvas.toDataURL("image/jpeg", 0.85);
}

function Modal({ title, onClose, children }) {
  return (
    <div className="sp-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="sp-modal" role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <button type="button" className="sp-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

function CameraModal({ hasPhoto, onPhoto, onClose }) {
  const videoRef = useRef(null);
  const fileRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let stream;
    let closed = false;

    async function start() {
      try {
        const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        if (closed) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        videoRef.current.srcObject = media;
      } catch {
        if (!closed) setError("Camera not available. Allow camera access or upload a photo.");
      }
    }
    start();

    // Turn the camera off when the popup closes
    return () => {
      closed = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const capture = () => {
    const video = videoRef.current;
    onPhoto(toSquare(video, video.videoWidth, video.videoHeight, true));
  };

  const upload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      onPhoto(toSquare(img, img.width, img.height));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setError("This file could not be opened. Choose a JPG or PNG image.");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <Modal title="Profile photo" onClose={onClose}>
      {error ? (
        <p className="sp-error">{error}</p>
      ) : (
        <video ref={videoRef} className="sp-video" autoPlay playsInline muted
          onLoadedMetadata={() => setReady(true)} />
      )}
      <div className="sp-modal-actions">
        {hasPhoto && (
          <button type="button" className="sp-btn light" onClick={() => onPhoto("")}>Remove</button>
        )}
        <button type="button" className="sp-btn light" onClick={() => fileRef.current.click()}>
          Upload photo
        </button>
        <button type="button" className="sp-btn" onClick={capture} disabled={!ready || !!error}>
          Capture
        </button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={upload} />
    </Modal>
  );
}

function FormModal({ type, student, onSave, onClose }) {
  const isPassword = type === "password";
  const fields = isPassword
    ? [
        ["currentPassword", "Current password", "password"],
        ["newPassword", "New password", "password"],
        ["confirmPassword", "Confirm new password", "password"],
      ]
    : [
        ["name", "Full name", "text"],
        ["email", "Email address", "email"],
        ["phone", "Mobile number", "tel"],
      ];

  const [form, setForm] = useState(() =>
    Object.fromEntries(fields.map(([key]) => [key, isPassword ? "" : student[key]]))
  );
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (Object.values(form).some((v) => !v.trim())) return setError("Please fill in all fields.");
    if (isPassword && form.newPassword.length < 8)
      return setError("New password needs at least 8 characters.");
    if (isPassword && form.newPassword !== form.confirmPassword)
      return setError("New password and confirmation do not match.");
    onSave(form);
  };

  return (
    <Modal title={isPassword ? "Change password" : "Update information"} onClose={onClose}>
      <form onSubmit={submit}>
        {fields.map(([key, label, inputType]) => (
          <label key={key}>
            {label}
            <input
              type={isPassword && show ? "text" : inputType}
              value={form[key]}
              onChange={(e) => {
                setForm({ ...form, [key]: e.target.value });
                setError("");
              }}
              required
            />
          </label>
        ))}
        {isPassword && (
          <button type="button" className="sp-show" onClick={() => setShow(!show)}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
            {show ? "Hide passwords" : "Show passwords"}
          </button>
        )}
        {error && <p className="sp-error">{error}</p>}
        <div className="sp-modal-actions">
          <button type="button" className="sp-btn light" onClick={onClose}>Cancel</button>
          <button type="submit" className="sp-btn">
            {isPassword ? "Update password" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Profile() {
  // Read saved data on first render, so it stays after refresh
  const [photo, setPhoto] = useState(() => readStored(PHOTO_KEY) || "");
  const [student, setStudent] = useState(() => {
    try {
      return { ...initialStudent, ...JSON.parse(readStored(PROFILE_KEY)) };
    } catch {
      return initialStudent;
    }
  });
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const savePhoto = (data) => {
    setPhoto(data);
    setModal(null);
    if (!writeStored(PHOTO_KEY, data)) setNotice("Photo could not be saved in this browser.");
    else setNotice(data ? "Photo saved." : "Photo removed.");
  };

  const saveForm = (form) => {
    setModal(null);
    if ("newPassword" in form) {
      // Call your backend password API here. Never store passwords.
      setNotice("Password not changed yet. Connect the password API.");
      return;
    }
    setStudent({ ...student, ...form });
    const saved = writeStored(PROFILE_KEY, JSON.stringify(form));
    setNotice(saved ? "Profile updated." : "Profile could not be saved in this browser.");
  };

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`${label} copied.`);
    } catch {
      setNotice("Could not copy. Please select and copy it.");
    }
  };

  const initials = student.name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  const digits = student.phone.replace(/\D/g, "");
  // Opens Gmail compose in a new tab
  const mailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(student.email)}`;

  const accountRows = [
    ["Full Name", student.name, User],
    ["Email", student.email, Mail],
    ["Mobile Number", student.phone, Phone],
    ["Student ID", student.studentId, IdCard],
    ["Role", "Student", GraduationCap],
    ["Account Status", student.status, ShieldCheck],
  ];

  return (
    <div className="sp-app">
      {notice && (
        <div className="sp-notice" role="status">
          <CheckCircle2 size={18} />
          {notice}
        </div>
      )}

      <section className="sp-hero">
        <div className="sp-avatar">
          {photo ? <img src={photo} alt="Profile" /> : <span>{initials}</span>}
          <button type="button" onClick={() => setModal("camera")} aria-label="Change photo">
            <Camera size={18} strokeWidth={1.8} />
          </button>
        </div>

        <div className="sp-identity">
          <h1>{student.name}</h1>
          <span className="sp-role"><GraduationCap size={18} strokeWidth={1.8} /> Student</span>
          <div className="sp-contacts">
            <a className="sp-chip" href={mailLink} target="_blank" rel="noopener noreferrer" title="Send email">
              <Mail size={18} strokeWidth={1.8} /> {student.email}
            </a>
            <a className="sp-chip" href={`tel:+${digits}`} title="Call this number">
              <Phone size={18} strokeWidth={1.8} /> {student.phone}
            </a>
            <a className="sp-chip whatsapp" href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} strokeWidth={1.8} /> WhatsApp
            </a>
          </div>
        </div>

        <div className="sp-meta">
          <span className="sp-status">{student.status}</span>
          <button type="button" className="sp-id" onClick={() => copy(student.studentId, "Student ID")}>
            <span>Student ID</span>
            <strong>{student.studentId} <Copy size={18} strokeWidth={1.8} /></strong>
          </button>
        </div>
      </section>

      <div className="sp-grid">
        <section className="sp-card sp-exam">
          <h2>
            <span className="sp-tile"><ClipboardList size={20} strokeWidth={1.8} /></span>
            Selected Exam Information
          </h2>
          <dl className="sp-list">
            {examRows.map(([label, value, Icon]) => (
              <div key={label}>
                <dt><span className="sp-icon"><Icon size={18} strokeWidth={1.8} /></span>{label}</dt>
                <dd><span className="sp-colon" aria-hidden="true">:</span><strong>{value}</strong></dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="sp-card sp-account">
          <h2>
            <span className="sp-tile"><UserRound size={20} strokeWidth={1.8} /></span>
            Account Information
          </h2>
          <dl className="sp-list">
            {accountRows.map(([label, value, Icon]) => (
              <div key={label}>
                <dt><span className="sp-icon"><Icon size={18} strokeWidth={1.8} /></span>{label}</dt>
                <dd><span className="sp-colon" aria-hidden="true">:</span><strong>{value}</strong></dd>
              </div>
            ))}
          </dl>
          <div className="sp-buttons">
            <button type="button" className="sp-action" onClick={() => setModal("update")}>
              <Pencil size={18} strokeWidth={1.8} /> Update Information
            </button>
            <button type="button" className="sp-action dark" onClick={() => setModal("password")}>
              <LockKeyhole size={18} strokeWidth={1.8} /> Change Password
            </button>
          </div>
        </section>
      </div>

      {modal === "camera" && (
        <CameraModal hasPhoto={!!photo} onPhoto={savePhoto} onClose={() => setModal(null)} />
      )}
      {(modal === "update" || modal === "password") && (
        <FormModal type={modal} student={student} onSave={saveForm} onClose={() => setModal(null)} />
      )}
    </div>
  );
}