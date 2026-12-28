import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { loadScheduledExams } from "../../../services/scheduleService.js";
import { saveStudentVerification, verifyStudentCredentials } from "../../../services/studentVerificationService.js";
import "../../../styles/StudentVerification.css";

export default function StudentVerification() {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const booking = useMemo(() => location.state?.booking ||
    loadScheduledExams().find((item) => String(item.id) === String(bookingId)),
  [location.state?.booking, bookingId]);
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(location.state?.error || "");

  useEffect(() => {
    if (!booking) navigate("/student/my-schedule", { replace: true });
  }, [booking, navigate]);

  if (!booking) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!studentId.trim() || !password) {
      setError("Enter your Student ID and password to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const verified = await verifyStudentCredentials({
        bookingId: String(booking.id),
        examId: booking.examId || location.state?.examId || booking.exam || "",
        studentId: studentId.trim(),
        password,
      });
      const verification = {
        token: verified.verificationToken,
        studentId: verified.studentId,
        expiresAt: verified.expiresAt,
      };
      saveStudentVerification(booking.id, verification);
      setPassword("");
      navigate(`/student/mock-tests/${encodeURIComponent(booking.id)}/instructions`, {
        replace: true,
        state: { booking, bookingId: booking.id, examId: booking.examId || booking.exam, studentId: verified.studentId },
      });
    } catch (verificationError) {
      setError(verificationError.message || "We could not verify your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="student-verification-page">
      <button type="button" className="sv-back" onClick={() => navigate("/student/my-schedule")}>
        <ArrowLeft size={16} aria-hidden="true" /> Back to My Schedule
      </button>

      <section className="sv-card" aria-labelledby="sv-title">
        <div className="sv-icon"><ShieldCheck size={27} aria-hidden="true" /></div>
        <p className="sv-eyebrow">SECURE EXAM ACCESS</p>
        <h1 id="sv-title">Verify your identity</h1>
        <p className="sv-description">Confirm your student account before viewing the examination instructions.</p>

        <div className="sv-exam-summary">
          <span><KeyRound size={15} aria-hidden="true" /> {booking.exam || "Scheduled examination"}</span>
          <small>Booking ID: {booking.id}</small>
        </div>

        <form className="sv-form" onSubmit={handleSubmit}>
          <label htmlFor="sv-student-id">Student ID</label>
          <div className="sv-input-wrap">
            <UserRound size={17} aria-hidden="true" />
            <input id="sv-student-id" name="studentId" autoComplete="username" value={studentId} onChange={(event) => { setStudentId(event.target.value); setError(""); }} required />
          </div>

          <label htmlFor="sv-password">Password</label>
          <div className="sv-input-wrap">
            <LockKeyhole size={17} aria-hidden="true" />
            <input id="sv-password" name="password" type={passwordVisible ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} required />
            <button type="button" className="sv-toggle-password" aria-label={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible((visible) => !visible)}>
              {passwordVisible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
            </button>
          </div>

          {error && <p className="sv-error" role="alert">{error}</p>}
          <button type="submit" className="sv-submit" disabled={submitting}>
            {submitting ? "Verifying…" : "Verify & Continue"}
          </button>
        </form>
        <p className="sv-secure-note"><ShieldCheck size={14} aria-hidden="true" /> Your credentials are verified securely by ExamHub.</p>
      </section>
    </main>
  );
}

