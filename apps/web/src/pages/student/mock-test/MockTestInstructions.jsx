import React, { useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import AuthContext from "../../../context/AuthContext.jsx";
import {
  getScheduledExamStartState,
  getScheduledExamTimestamp,
  loadScheduledExams,
  startScheduledExam,
} from "../../../services/scheduleService.js";
import { getStudentVerification } from "../../../services/studentVerificationService.js";
import "../../../styles/ExamInstructions.css";

const STEPS = ["Student Identification", "Terms & Conditions", "Examination Warnings", "Final Confirmation"];
const TERMS = [
  "The student must complete the examination independently.",
  "Sharing answers or using unauthorized assistance is prohibited.",
  "Do not refresh or close the examination window.",
  "Do not switch tabs or leave the examination screen.",
  "Submit all answers before the timer expires.",
  "The examination is automatically submitted when the timer reaches zero.",
  "After submission, answers cannot be changed.",
];

function readStoredStudent() {
  const stored = {};
  // Settings stores the profile fields the student actually saved under this key.
  // The Settings page's unsaved/demo defaults are never read here.
  for (const key of ["examportal.user", "user", "currentUser", "student-profile"]) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "null");
      if (parsed && typeof parsed === "object") {
        Object.assign(stored, parsed.profile || parsed.student || parsed.user || parsed);
      }
    } catch {
      // Ignore malformed optional browser profile data and try the next source.
    }
  }
  return stored;
}

function formatScheduledDate(booking) {
  const timestamp = getScheduledExamTimestamp(booking);
  if (!Number.isFinite(timestamp)) return booking.date || "Not available";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Kolkata",
  }).format(timestamp);
}

function formatScheduledTime(booking) {
  const timestamp = getScheduledExamTimestamp(booking);
  if (!Number.isFinite(timestamp)) return booking.time || "Not available";
  return `${new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata",
  }).format(timestamp)} IST`;
}

function getCountdownParts(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return [
    Math.floor(totalSeconds / 86400),
    Math.floor((totalSeconds % 86400) / 3600),
    Math.floor((totalSeconds % 3600) / 60),
    totalSeconds % 60,
  ];
}

export default function MockTestInstructions() {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext) || {};
  const [now, setNow] = useState(Date.now());
  const [step, setStep] = useState(0);
  const [identityConfirmed, setIdentityConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [declarationConfirmed, setDeclarationConfirmed] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [sectionError, setSectionError] = useState("");
  const [verification, setVerification] = useState({ status: "checking", studentId: "" });

  const booking = useMemo(() => location.state?.booking ||
    loadScheduledExams().find((item) => String(item.id) === bookingId),
  [location.state?.booking, bookingId]);
  const profile = useMemo(() => readStoredStudent(), []);
  const userProfile = user?.profile || user?.student || {};
  const explicitStudentId = (() => {
    try { return localStorage.getItem("examportal.studentId"); } catch { return null; }
  })();
  const student = useMemo(() => ({
    name: user?.fullName || user?.name || userProfile.fullName || userProfile.name || profile.fullName || profile.name || "",
    id: verification.studentId || user?.studentId || userProfile.studentId || profile.studentId || explicitStudentId || booking?.studentId || user?.id || profile.id || "",
    email: user?.email || userProfile.email || profile.email || "",
  }), [user, userProfile, profile, explicitStudentId, booking?.studentId, verification.studentId]);
  const bookingOwnerMismatch = Boolean(booking?.studentId && verification.studentId &&
    String(booking.studentId).trim().toLowerCase() !== String(verification.studentId).trim().toLowerCase());
  const identityComplete = Boolean(verification.studentId) && !bookingOwnerMismatch;
  const eligibility = getScheduledExamStartState(booking, now);
  const scheduledAt = getScheduledExamTimestamp(booking);
  const opensInMs = scheduledAt - now;
  const countdown = getCountdownParts(opensInMs);
  const questionCount = Number(booking?.totalQuestions) || 0;
  const duration = Number(booking?.durationMinutes) || 0;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!booking) navigate("/student/my-schedule", { replace: true });
  }, [booking, navigate]);

  useEffect(() => {
    if (!booking || !bookingId) return undefined;
    let active = true;
    getStudentVerification(bookingId, booking.examId || booking.exam).then((session) => {
      if (!active) return;
      setVerification({ status: "verified", studentId: session.studentId });
    }).catch((verificationError) => {
      if (!active) return;
      setVerification({ status: "denied", studentId: "" });
      navigate(`/student/mock-tests/${encodeURIComponent(bookingId)}/verify`, {
        replace: true,
        state: { booking, bookingId: booking.id, examId: booking.examId || booking.exam, error: verificationError.message },
      });
    });
    return () => { active = false; };
  }, [booking, bookingId, navigate]);

  if (!booking) return null;
  if (verification.status !== "verified") return null;

  const startExamination = () => {
    setError("");
    if (!identityComplete || !identityConfirmed || !termsAccepted || !declarationConfirmed) {
      setError("Complete student identity, terms, and final declaration confirmations before starting.");
      return;
    }
    if (!eligibility.canStart && !eligibility.canResume) {
      setError(eligibility.reason || "This examination is not available yet.");
      return;
    }
    const confirmed = window.confirm("Your exam timer will start when you enter the examination. Start now?");
    if (!confirmed) return;

    setStarting(true);
    const started = startScheduledExam(booking.id, Date.now());
    if (started.error) {
      setError(started.error);
      setStarting(false);
      setNow(Date.now());
      return;
    }
    navigate(`/student/mock-tests/${encodeURIComponent(booking.id)}`, {
      replace: true,
      state: {
        booking: started.booking,
        bookingId: started.booking.id,
        examId: started.booking.examId,
        studentId: started.booking.studentId,
      },
    });
  };

  const goNext = () => {
    if (step === 0 && !identityComplete) {
      setSectionError("Student name, registered email, and student ID must be available before you can continue.");
      return;
    }
    if (step === 0 && !identityConfirmed) {
      setSectionError("Confirm your student identity before continuing.");
      return;
    }
    if (step === 1 && !termsAccepted) {
      setSectionError("Select the Terms and Conditions checkbox before continuing.");
      return;
    }
    setSectionError("");
    setStep((current) => Math.min(STEPS.length - 1, current + 1));
  };
  const goPrevious = () => {
    setSectionError("");
    setStep((current) => Math.max(0, current - 1));
  };

  return (
    <main className="exam-instructions-page">
      <header className="ei-header">
        <div className="ei-brand"><span>EX</span><div><strong>EXAM HUB</strong><small>ONLINE EXAMINATION</small></div></div>
        <div className="ei-heading"><span>{booking.exam || "Scheduled Exam"}</span><h1>Examination Instructions & Verification</h1></div>
        <button type="button" className="ei-exit" onClick={() => navigate("/student/my-schedule")}>Exit</button>
      </header>

      <section className="ei-exam-summary" aria-label="Selected exam summary">
        <div><small>SELECTED EXAM</small><strong>{booking.exam || "Not available"}</strong></div>
        <div><small>BOOKING ID</small><strong>{booking.id}</strong></div>
        <div><small>EXAM DATE & TIME</small><strong>{formatScheduledDate(booking)} · {formatScheduledTime(booking)}</strong></div>
        <div><small>DURATION</small><strong>{duration ? `${duration} minutes` : "Not available"}</strong></div>
        <div><small>TOTAL QUESTIONS</small><strong>{questionCount || "Not available"}</strong></div>
      </section>

      <div className="ei-content-layout">
        <nav className="ei-step-list" aria-label="Instruction sections">
          {STEPS.map((label, index) => (
            <div key={label} className={`ei-step ${step === index ? "active" : ""} ${step > index ? "complete" : ""}`} aria-current={step === index ? "step" : undefined}>
              <span>{step > index ? "✓" : index + 1}</span><div><small>SECTION {index + 1}</small><strong>{label}</strong></div>
            </div>
          ))}
        </nav>

        <section className="ei-card">
          <div className="ei-card-heading"><span>SECTION {step + 1} OF {STEPS.length}</span><h2>{STEPS[step]}</h2><p>Complete each section before starting your scheduled examination.</p></div>
          {sectionError && <div className="ei-eligibility-message" role="alert">{sectionError}</div>}

          {step === 0 && (
            <div className="ei-section-body">
              <div className="ei-student-grid">
                <div><small>STUDENT FULL NAME</small><strong>{student.name || "Profile information unavailable"}</strong></div>
                <div><small>STUDENT ID</small><strong>{student.id || "Not available"}</strong></div>
                <div><small>REGISTERED EMAIL</small><strong>{student.email || "Not available"}</strong></div>
                <div><small>SELECTED EXAM</small><strong>{booking.exam || "Not available"}</strong></div>
                <div><small>EXAM BOOKING ID</small><strong>{booking.id}</strong></div>
                <div><small>EXAM DATE</small><strong>{formatScheduledDate(booking)}</strong></div>
                <div><small>EXAM TIME</small><strong>{formatScheduledTime(booking)}</strong></div>
                <div><small>EXAM DURATION</small><strong>{duration ? `${duration} minutes` : "Not available"}</strong></div>
              </div>
              {!identityComplete && <div className="ei-profile-missing" role="status">{bookingOwnerMismatch ? "This booking belongs to a different student account. Switch to the account that created this booking." : "Authenticated student details are incomplete or unavailable. Sign in with the registered student account before identity verification."}</div>}
              <label className="ei-checkbox-row"><input type="checkbox" checked={identityConfirmed} disabled={!identityComplete} onChange={(event) => { setIdentityConfirmed(event.target.checked); setSectionError(""); }} /><span>I confirm that the above student details belong to me and I am the registered candidate appearing for this examination.</span></label>
            </div>
          )}

          {step === 1 && (
            <div className="ei-section-body">
              <div className="ei-terms-panel"><h3>Terms and Conditions</h3><ol>{TERMS.map((term) => <li key={term}>{term}</li>)}</ol></div>
              <label className="ei-checkbox-row"><input type="checkbox" checked={termsAccepted} onChange={(event) => { setTermsAccepted(event.target.checked); setSectionError(""); }} /><span>I have read and agree to all Terms and Conditions.</span></label>
            </div>
          )}

          {step === 2 && (
            <div className="ei-section-body">
              <div className="ei-warning-panel"><h3>Important Examination Warnings</h3><p>Warnings are counted only during the active examination. Reading instructions and using the section navigation will not generate an examination warning.</p><ol><li><strong>Warning 1:</strong> First supported violation — a warning message is shown.</li><li><strong>Warning 2:</strong> Second supported violation — a second warning message is shown.</li><li><strong>Warning 3:</strong> Third supported violation — a final warning message is shown.</li><li><strong>Warning 4:</strong> Fourth supported violation — the examination is terminated and the attempt is automatically submitted.</li></ol><small>Browser visibility events and configured proctoring checks are supported. Browser monitoring cannot reliably detect every form of switching or assistance.</small></div>
            </div>
          )}

          {step === 3 && (
            <div className="ei-section-body">
              <div className="ei-final-summary"><div><small>STUDENT NAME</small><strong>{student.name || "Not available"}</strong></div><div><small>SELECTED EXAM</small><strong>{booking.exam || "Not available"}</strong></div><div><small>EXAM DATE & TIME</small><strong>{formatScheduledDate(booking)} · {formatScheduledTime(booking)}</strong></div><div><small>DURATION</small><strong>{duration ? `${duration} minutes` : "Not available"}</strong></div><div><small>TOTAL QUESTIONS</small><strong>{questionCount || "Not available"}</strong></div></div>
              <label className="ei-checkbox-row ei-final-declaration"><input type="checkbox" checked={declarationConfirmed} onChange={(event) => { setDeclarationConfirmed(event.target.checked); setError(""); }} /><span>I confirm that I have verified my identity, read all instructions and agree to follow the examination rules.</span></label>
              {!eligibility.canStart && !eligibility.canResume && <div className="ei-eligibility-message" role="status">{eligibility.reason}</div>}
              {!eligibility.canStart && !eligibility.canResume && eligibility.reason.includes("not open yet") && Number.isFinite(opensInMs) && opensInMs > 0 && <div className="ei-countdown" role="timer" aria-live="polite"><strong>Examination becomes available in</strong><span>{countdown[0]}d {String(countdown[1]).padStart(2, "0")}h {String(countdown[2]).padStart(2, "0")}m {String(countdown[3]).padStart(2, "0")}s</span><small>Scheduled time: {formatScheduledDate(booking)} · {formatScheduledTime(booking)}</small></div>}
              {eligibility.canResume && <div className="ei-eligibility-message resume" role="status">An attempt is already in progress. Start Examination will resume it.</div>}
              {error && <div className="ei-eligibility-message" role="alert">{error}</div>}
            </div>
          )}

          <footer className="ei-actions">
            <button type="button" className="ei-previous" onClick={goPrevious} disabled={step === 0}>← Previous</button>
            {step < STEPS.length - 1
              ? <button type="button" className="ei-next" onClick={goNext}>Next →</button>
              : <button type="button" className="ei-start" onClick={startExamination} disabled={!identityComplete || !identityConfirmed || !termsAccepted || !declarationConfirmed || starting || (!eligibility.canStart && !eligibility.canResume)}>{starting ? "Starting Examination…" : eligibility.canResume ? "Resume Examination →" : "Start Examination →"}</button>}
          </footer>
        </section>
      </div>
      <p className="ei-footnote">The exam attempt and timer start only after the scheduled time and your final confirmation.</p>
    </main>
  );
}
