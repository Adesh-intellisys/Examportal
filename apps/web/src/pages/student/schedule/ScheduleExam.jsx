import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext.jsx";
import {
  loadScheduledExams,
  saveScheduledExam,
} from "../../../services/scheduleService.js";
import "../../../styles/ScheduleExam.css";

const EXAMS = [
  { name: "JEE Main", icon: "🏆", tone: "gold" },
  { name: "JEE Advanced", icon: "🏆", tone: "silver" },
  { name: "NEET", icon: "🩺", tone: "blue" },
  { name: "MHT CET", icon: "📊", tone: "green" },
  { name: "FMGE", icon: "📄", tone: "purple" },
];

const STEPS = ["Select Exam", "Select Date", "Select Time", "Confirm"];

const STEP_META = [
  { icon: "📅", title: "Select Exam", text: "Choose the exam you want to schedule for." },
  { icon: "📅", title: "Select Date", text: "Pick the day you want to take your exam." },
  { icon: "⏰", title: "Select Time", text: "Choose a time slot that works for you." },
  { icon: "✅", title: "Confirm Your Exam", text: "Review your details before confirming." },
];

const TIME_SLOTS = [
  { value: "09:00", remaining: 18 },
  { value: "10:00", remaining: 4 },
  { value: "11:00", remaining: 0 },
  { value: "12:00", remaining: 12 },
  { value: "14:00", remaining: 5 },
  { value: "16:00", remaining: 2 },
];

const SLOT_CAPACITY = 30;
const LIMITED_SEATS_THRESHOLD = 5;

const getSchedulerName = (user) => {
  const authenticatedName = user?.fullName || user?.name || user?.profile?.fullName || user?.profile?.name;
  if (authenticatedName) return authenticatedName;
  try {
    const savedProfile = JSON.parse(localStorage.getItem("student-profile") || "null");
    return savedProfile?.fullName || savedProfile?.name || null;
  } catch {
    return null;
  }
};

const FEATURES = [
  { icon: "🛡️", title: "Secure & Trusted", text: "Your data is safe with us" },
  { icon: "🎧", title: "24/7 Support", text: "We are here to help" },
  { icon: "⚡", title: "Easy & Fast Booking", text: "Schedule in a few clicks" },
];

const pad = (value) => String(value).padStart(2, "0");

const toDateInput = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const getToday = () => toDateInput(new Date());

const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const formatDate = (value) => {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "";
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return "";
  const period = hours >= 12 ? "pm" : "am";
  const displayHours = hours % 12 || 12;
  return `${pad(displayHours)}:${pad(minutes)} ${period}`;
};

const getSlotStatus = (remaining) => {
  if (remaining === 0) return "full";
  if (remaining <= LIMITED_SEATS_THRESHOLD) return "limited";
  return "available";
};

const statusIsInactive = (status) =>
  status === "Canceled" || status === "Completed";

function Reveal({ children, delay = 0, className = "" }) {
  return (
    <div
      className={`schedule-reveal ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function HeroArt() {
  return (
    <svg className="schedule-hero-art" viewBox="0 0 140 130" aria-hidden="true">
      <rect x="14" y="24" width="90" height="84" rx="12" fill="#ffffff" />
      <rect x="14" y="24" width="90" height="24" rx="12" fill="#2f7bff" />
      <rect x="14" y="38" width="90" height="10" fill="#2f7bff" />
      <rect x="34" y="10" width="8" height="22" rx="4" fill="#bcd6ff" />
      <rect x="76" y="10" width="8" height="22" rx="4" fill="#bcd6ff" />
      {[0, 1, 2, 3].map((c) =>
        [0, 1, 2].map((r) => (
          <rect
            key={`${c}-${r}`}
            x={26 + c * 19}
            y={58 + r * 15}
            width="12"
            height="9"
            rx="2.5"
            fill="#bcd3ff"
          />
        ))
      )}
      <circle cx="104" cy="92" r="26" fill="#ffffff" stroke="#2f7bff" strokeWidth="5" />
      <path
        d="M104 75v18l11 7"
        fill="none"
        stroke="#0b2a6f"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Calendar({ value, onSelect }) {
  const initialDate = isValidDate(value)
    ? new Date(`${value}T00:00:00`)
    : new Date();

  const [month, setMonth] = useState(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
  );

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const leadingDays = month.getDay();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const today = getToday();

  const cells = Array.from(
    { length: Math.ceil((leadingDays + totalDays) / 7) * 7 },
    (_, index) => {
      const day = index - leadingDays + 1;
      return day >= 1 && day <= totalDays ? day : null;
    }
  );

  const canGoBack = `${year}-${pad(monthIndex + 1)}` > today.slice(0, 7);

  return (
    <div className="schedule-calendar">
      <div className="calendar-header">
        <button
          type="button"
          className="calendar-nav"
          disabled={!canGoBack}
          onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
          aria-label="Previous month"
        >
          ‹
        </button>

        <strong>
          {month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </strong>

        <button
          type="button"
          className="calendar-nav"
          onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div className="calendar-weekday" key={day}>
            {day}
          </div>
        ))}

        {cells.map((day, index) => {
          if (!day) {
            return <div className="calendar-cell" key={`empty-${index}`} />;
          }

          const dateValue = toDateInput(new Date(year, monthIndex, day));
          const disabled = dateValue < today;
          const selected = dateValue === value;

          return (
            <div className="calendar-cell" key={dateValue}>
              <button
                type="button"
                disabled={disabled}
                aria-label={formatDate(dateValue)}
                aria-pressed={selected}
                className={[
                  "calendar-day",
                  dateValue === today ? "calendar-today" : "",
                  selected ? "calendar-selected" : "",
                ].join(" ")}
                onClick={() => onSelect(dateValue)}
              >
                {day}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ExamCard({ exam, selected, onClick }) {
  return (
    <button
      type="button"
      className={`exam-card ${selected ? "exam-card-selected" : ""}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      {selected && <span className="exam-card-check">✓</span>}
      <span className={`exam-card-icon tone-${exam.tone}`}>{exam.icon}</span>
      <span className="exam-card-name">{exam.name}</span>
    </button>
  );
}

function TimeSlotOption({ value, remaining, selected, onClick }) {
  const status = getSlotStatus(remaining);
  const full = status === "full";

  return (
    <button
      type="button"
      disabled={full}
      onClick={onClick}
      className={[
        "time-slot-option",
        selected ? "selected-slot" : "",
        full ? "slot-full" : "",
      ].join(" ")}
      aria-pressed={selected}
    >
      <span className="slot-time">{formatTime(value)}</span>
      <span className={`slot-availability ${status}`}>
        {full
          ? "Full"
          : status === "limited"
            ? `Limited · ${remaining} left`
            : `Available · ${remaining} left`}
      </span>
    </button>
  );
}

function SummaryItem({ label, value }) {
  return (
    <div className="schedule-summary-item">
      <span className="summary-label">{label}</span>
      <strong className="summary-value">{value}</strong>
    </div>
  );
}

function SuccessView({ exam, mode, date, time, onReset, onViewSchedule }) {
  return (
    <div className="schedule-success">
      <div className="success-icon">✓</div>

      <div className="success-heading">
        <h2>Exam Scheduled Successfully!</h2>
        <p>Your {exam} exam has been scheduled.</p>
      </div>

      <div className="schedule-summary success-summary">
        <SummaryItem label="Exam" value={exam} />
        <SummaryItem label="Mode" value={mode} />
        <SummaryItem label="Date" value={formatDate(date)} />
        <SummaryItem label="Time" value={formatTime(time)} />
      </div>

      <div className="schedule-actions success-actions">
        <button type="button" className="schedule-secondary-button" onClick={onReset}>
          + Schedule Another
        </button>
        <button type="button" className="schedule-primary-button" onClick={onViewSchedule}>
          View My Schedule →
        </button>
      </div>
    </div>
  );
}

export default function ScheduleExam({ bookings, onSchedule, onViewSchedule }) {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext) || {};
  const [exam, setExam] = useState("JEE Main");
  const [mode] = useState("Online");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState("forward");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [scheduled, setScheduled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [shake, setShake] = useState(false);

  const meta = STEP_META[step - 1];
  const examData = EXAMS.find((item) => item.name === exam);

  useEffect(() => {
    if (!message) return;
    setShake(true);
    const timer = window.setTimeout(() => setShake(false), 450);
    return () => window.clearTimeout(timer);
  }, [message]);

  const showError = (text) => setMessage(text);

  const validateStep = () => {
    if (step === 1 && !exam) return "Please select an exam.";
    if (step === 2 && !isValidDate(date)) return "Please select an exam date.";
    if (step === 2 && date < getToday()) return "Please select today or a future date.";
    if (step === 3 && !time) return "Please select an exam time.";

    if (step >= 3 && new Date(`${date}T${time}:00`).getTime() <= Date.now()) {
      return "This time has already passed. Please select a later time or date.";
    }

    if (
      step === 4 &&
      (!exam || !mode || !isValidDate(date) || date < getToday() || !time)
    ) {
      return "Review and complete all exam details before confirming.";
    }

    if (
      (step === 3 || step === 4) &&
      TIME_SLOTS.find((slot) => slot.value === time)?.remaining === 0
    ) {
      return "This time slot is full. Please select another time.";
    }

    return "";
  };

  const continueFlow = () => {
    const error = validateStep();
    if (error) return showError(error);

    setMessage("");
    setCalendarOpen(false);
    setDirection("forward");
    setStep((current) => Math.min(current + 1, 4));
  };

  const goBack = () => {
    setMessage("");
    setCalendarOpen(false);
    setDirection("back");
    setStep((current) => Math.max(current - 1, 1));
  };

  const selectDate = (value) => {
    setDate(value);
    setCalendarOpen(false);
    setMessage("");
  };

  const confirmSchedule = async () => {
    const error = validateStep();
    if (error) return showError(error);

    const candidate = new Date(`${date}T${time}:00`);

    let existingBookings;
    try {
      existingBookings = Array.isArray(bookings) ? bookings : loadScheduledExams();
    } catch (storageError) {
      return showError(
        storageError?.message || "Unable to load your saved exam schedule."
      );
    }

    const conflict = existingBookings.some((booking) => {
      if (
        statusIsInactive(booking.status) ||
        !isValidDate(booking.date) ||
        !booking.time
      ) {
        return false;
      }
      const existing = new Date(`${booking.date}T${booking.time}:00`);
      return (
        !Number.isNaN(existing.getTime()) &&
        Math.abs(existing.getTime() - candidate.getTime()) < 60 * 60 * 1000
      );
    });

    if (conflict) {
      return showError("Another exam is scheduled within one hour of this time.");
    }

    setSaving(true);
    setMessage("");

    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    try {
      const booking = {
        id,
        exam,
        mode,
        date,
        time,
        status: "Scheduled",
        createdAt: new Date().toISOString(),
        scheduledBy: getSchedulerName(user),
        scheduledByRole: user?.role || "Student",
      };
      const saveError =
        typeof onSchedule === "function"
          ? await onSchedule(booking)
          : await saveScheduledExam(booking);

      if (saveError) {
        showError(saveError);
        return;
      }
      setScheduled(true);
    } catch (err) {
      showError(err?.message || "Unable to schedule your exam.");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setExam("JEE Main");
    setDate("");
    setTime("");
    setStep(1);
    setDirection("forward");
    setCalendarOpen(false);
    setMessage("");
    setScheduled(false);
  };

  const viewSchedule = () => {
    if (typeof onViewSchedule === "function") {
      onViewSchedule();
      return;
    }
    navigate("/student/my-schedule");
  };

  const narrow = scheduled || step > 1;

  return (
    <div className="schedule-page">
      <Reveal className="schedule-hero">
        <div className="schedule-hero-text">
          <h1>
            Schedule <span>Exam</span>
          </h1>
          <p>Book your exam in a few simple steps.</p>
        </div>
        <HeroArt />
      </Reveal>

      <div className="schedule-progress">
        {STEPS.map((label, index) => {
          const number = index + 1;
          const complete = scheduled || number < step;
          const current = !scheduled && number === step;
          const filled = complete || current;

          return (
            <div className="progress-item" key={label}>
              {index < STEPS.length - 1 && (
                <div className="progress-connector">
                  <div
                    className="progress-connector-fill"
                    style={{ width: complete ? "100%" : "0%" }}
                  />
                </div>
              )}

              <div
                className={[
                  "progress-circle",
                  filled ? "progress-circle-active" : "",
                  current ? "progress-circle-current" : "",
                ].join(" ")}
              >
                {complete ? "✓" : number}
              </div>

              <span className={current ? "progress-label-current" : ""}>{label}</span>
            </div>
          );
        })}
      </div>

      <Reveal className={`schedule-card ${narrow ? "schedule-card-narrow" : ""}`}>
        {scheduled ? (
          <SuccessView
            exam={exam}
            mode={mode}
            date={date}
            time={time}
            onReset={reset}
            onViewSchedule={viewSchedule}
          />
        ) : (
          <>
            <div
              key={step}
              className={`schedule-step-panel ${
                direction === "forward" ? "slide-forward" : "slide-back"
              }`}
            >
              <div
                className={`schedule-card-head ${
                  step > 1 ? "schedule-card-head-center" : ""
                }`}
              >
                <div className="schedule-card-head-icon">{meta.icon}</div>
                <div>
                  <h2>{meta.title}</h2>
                  <p>{meta.text}</p>
                </div>
              </div>

              {step > 1 && step < 4 && (
                <div className="schedule-chips">
                  <span className="schedule-chip">
                    {examData?.icon ?? "🏆"} {exam}
                  </span>
                  {step > 2 && date && (
                    <span className="schedule-chip">📅 {formatDate(date)}</span>
                  )}
                </div>
              )}

              {step === 1 && (
                <div className="schedule-exam-grid">
                  {EXAMS.map((item, index) => (
                    <Reveal key={item.name} delay={index * 70}>
                      <ExamCard
                        exam={item}
                        selected={exam === item.name}
                        onClick={() => {
                          setExam(item.name);
                          setMessage("");
                        }}
                      />
                    </Reveal>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="schedule-step-content">
                  <label className="schedule-label">Exam date</label>

                  <button
                    type="button"
                    className="schedule-date-button"
                    onClick={() => setCalendarOpen((open) => !open)}
                  >
                    <span className="date-button-icon">📅</span>
                    <span>{date ? formatDate(date) : "Choose a date"}</span>
                    <strong>Select</strong>
                  </button>

                  {calendarOpen && <Calendar value={date} onSelect={selectDate} />}
                </div>
              )}

              {step === 3 && (
                <div className="schedule-step-content">
                  <div className="schedule-slot-grid">
                    {TIME_SLOTS.map((slot, index) => (
                      <Reveal key={slot.value} delay={index * 60}>
                        <TimeSlotOption
                          value={slot.value}
                          remaining={slot.remaining}
                          selected={time === slot.value}
                          onClick={() => {
                            setTime(slot.value);
                            setMessage("");
                          }}
                        />
                      </Reveal>
                    ))}
                  </div>

                  <p className="schedule-availability-note">
                    Demo availability only; seat counts are sample data, not live
                    reservations.
                  </p>
                </div>
              )}

              {step === 4 && (
                <div className="schedule-summary">
                  <SummaryItem label="Selected Exam" value={exam} />
                  <SummaryItem label="Exam Mode" value={mode} />
                  <SummaryItem label="Exam Date" value={formatDate(date)} />
                  <SummaryItem label="Exam Time" value={formatTime(time)} />
                  <SummaryItem
                    label="Slot Availability"
                    value={`${
                      TIME_SLOTS.find((slot) => slot.value === time)?.remaining ?? 0
                    } of ${SLOT_CAPACITY} seats remaining`}
                  />
                </div>
              )}
            </div>

            {message && (
              <div
                className={`schedule-message ${shake ? "schedule-message-shake" : ""}`}
                role="alert"
              >
                {message}
              </div>
            )}

            <div className="schedule-actions">
              {step > 1 && (
                <button
                  type="button"
                  className="schedule-secondary-button previous-button"
                  onClick={goBack}
                >
                  ← Previous
                </button>
              )}

              <button
                type="button"
                className="schedule-primary-button"
                disabled={saving}
                onClick={step < 4 ? continueFlow : confirmSchedule}
              >
                {saving
                  ? "Saving..."
                  : step < 4
                    ? "Continue →"
                    : "Confirm & Schedule →"}
              </button>
            </div>
          </>
        )}
      </Reveal>

      <Reveal className="schedule-features" delay={200}>
        {FEATURES.map((feature, index) => (
          <div
            className={`schedule-feature ${index > 0 ? "schedule-feature-divider" : ""}`}
            key={feature.title}
          >
            <span className="schedule-feature-icon">{feature.icon}</span>
            <div>
              <strong>{feature.title}</strong>
              <p>{feature.text}</p>
            </div>
          </div>
        ))}
      </Reveal>
    </div>
  );
}
