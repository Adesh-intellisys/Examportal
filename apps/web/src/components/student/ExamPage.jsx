
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap, LayoutDashboard, FileText, CalendarDays,
  ChartNoAxesColumnIncreasing, Crown, UserRound, Settings,
  Bell, Headset, Search, ChevronDown, Star, Target, Zap,
  Trophy, ArrowRight, X, Stethoscope, Landmark, Play,
  CheckCircle2, ClipboardList, Lock, Clock, CircleHelp,
  Ban
} from "lucide-react";

import "../../styles/ExamPage.css";

/* =====================================
   EXAM DATA
===================================== */

const exams = [
  {
    id: "jee",
    name: "JEE",
    full: "Joint Entrance Examination",
    status: "Active",
    tests: 24,
    taken: 12,
    score: "87/300",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    date: "30 Nov 2026",
    color: "purple",
    icon: Landmark
  },
  {
    id: "neet",
    name: "NEET",
    full: "National Eligibility cum Entrance Test",
    status: "Active",
    tests: 30,
    taken: 8,
    score: "580/720",
    subjects: ["Physics", "Chemistry", "Biology"],
    date: "30 Nov 2026",
    color: "blue",
    icon: Stethoscope
  },
  {
    id: "cet",
    name: "CET",
    full: "Common Entrance Test",
    status: "Deactive",
    tests: 18,
    taken: 0,
    score: "—",
    subjects: ["Logical Reasoning", "Mathematics", "English"],
    date: "Subscription Required",
    color: "orange",
    icon: GraduationCap
  },
  {
    id: "fmge",
    name: "FMGE",
    full: "Foreign Medical Graduate Examination",
    status: "Active",
    tests: 20,
    taken: 6,
    score: "650/800",
    subjects: ["Anatomy", "Physiology", "Pathology"],
    date: "30 Nov 2026",
    color: "teal",
    icon: Stethoscope
  }
];

const navItems = [
  ["Dashboard", LayoutDashboard],
  ["Exams", FileText],
  ["My Schedule", CalendarDays],
  ["Results", ChartNoAxesColumnIncreasing],
  ["Subscription", Crown],
  ["Profile", UserRound],
  ["Settings", Settings],
  ["Notifications", Bell],
  ["Support", Headset]
];

/* =====================================
   EXAM CARD
===================================== */

function ExamCard({
  exam,
  onDetails,
  onExplore,
  onSubscribe,
  onNotify
}) {
  const Icon = exam.icon;

  const isComing = exam.status === "Coming Soon";
  const isDeactive = exam.status === "Deactive";
  const isUnavailable = exam.status === "Unavailable";

  return (
    <article
      id={`exam-${exam.id}`}
      className={`exam-card ${exam.color} ${
        isUnavailable ? "unavailable-card" : ""
      }`}
    >
      <div className="exam-card-banner">

        <div className="banner-circle circle-one" />
        <div className="banner-circle circle-two" />

        <span
          className={`exam-status ${
            isComing ? "soon" : ""
          } ${
            isDeactive ? "deactive-status" : ""
          } ${
            isUnavailable ? "unavailable-status" : ""
          }`}
        >
          <i />
          {exam.status}
        </span>

        <div className="exam-banner-text">
          <h2>{exam.name}</h2>
          <p>{exam.full}</p>
        </div>

        <div className="exam-art">
          <Icon size={105} strokeWidth={1.15} />
          <GraduationCap
            className="exam-art-cap"
            size={43}
          />
        </div>

        <div className="banner-wave" />
      </div>

      <div className="exam-card-body">

        <div className="exam-stats">

          <button
            onClick={() => onDetails(exam, "tests")}
            disabled={isUnavailable}
          >
            <FileText />
            <span>Tests</span>
            <strong>{isUnavailable ? "—" : exam.tests}</strong>
          </button>

          <button
            onClick={() => onDetails(exam, "taken")}
            disabled={isUnavailable}
          >
            <Play fill="currentColor" />
            <span>Taken</span>
            <strong>{isUnavailable ? "—" : exam.taken}</strong>
          </button>

          <button
            onClick={() => onDetails(exam, "score")}
            disabled={isUnavailable}
          >
            <Star />
            <span>Avg. Score</span>
            <strong>{isUnavailable ? "—" : exam.score}</strong>
          </button>

        </div>

        <div className="exam-subjects">
          <h4>Key Subjects</h4>

          <div>
            {exam.subjects.map(subject => (
              <span key={subject}>{subject}</span>
            ))}
          </div>
        </div>

        <div className="exam-availability">
          <CalendarDays size={21} />

          <div>
            <span>
              {isUnavailable
                ? "Exam Availability"
                : isComing
                ? "Expected Launch"
                : "Available Till"}
            </span>

            <strong>
              {isUnavailable
                ? "Currently Unavailable"
                : exam.date}
            </strong>
          </div>
        </div>

        {/* ACTION BUTTON */}

        <button
          className={`exam-action ${
            isDeactive ? "cet-subscribe-button" : ""
          } ${
            isUnavailable ? "unavailable-button" : ""
          }`}
          disabled={isUnavailable}
          onClick={() => {
            if (isUnavailable) return;

            if (isDeactive) {
              onSubscribe(exam);
            } else if (isComing) {
              onNotify(exam);
            } else {
              onExplore(exam);
            }
          }}
        >
          {isUnavailable ? (
            <>
              <Ban size={18} />
              Currently Unavailable
            </>
          ) : isDeactive ? (
            <>
              Subscribe Now – ₹300
              <ArrowRight size={18} />
            </>
          ) : isComing ? (
            <>
              <Bell size={17} />
              Notify Me
            </>
          ) : (
            <>
              Explore &amp; Start
              <ArrowRight size={18} />
            </>
          )}
        </button>

      </div>
    </article>
  );
}

/* =====================================
   AVAILABLE TEST DATA
===================================== */

const getAvailableTests = (exam) => {
  const testTypes = [
    "Full Syllabus Mock Test",
    "Chapter Wise Test",
    "Level Based Test",
    "Previous Year Pattern",
    "Practice Test"
  ];
  

  if (exam.status === "Unavailable") {
    return [];
  }

  return Array.from(
    { length: exam.tests },
    (_, index) => ({
      id: index + 1,
      name: `${exam.name} Mock Test ${String(
        index + 1
      ).padStart(2, "0")}`,
      type: testTypes[index % testTypes.length],
      duration: "60 mins",
      questions: "100 MCQs",
      status: "Available"
    })
  );
};

/* =====================================
   EXAM MODAL
===================================== */

function ExamModal({ modal, close, onProceed }) {
  if (!modal) return null;

  const { exam, type } = modal;

  /* UNAVAILABLE EXAM MODAL */

  if (type === "unavailable") {
    return (
      <div
        className="exam-modal-overlay"
        onClick={close}
      >
        <div
          className="exam-modal"
          onClick={e => e.stopPropagation()}
        >
          <div className="exam-modal-heading">
            <div>
              <span>{exam.name} EXAMINATION</span>
              <h2>Exam Currently Unavailable</h2>
              <p>
                This examination is temporarily unavailable.
              </p>
            </div>

            <button className="modal-close" onClick={close}>
              <X size={21} />
            </button>
          </div>

          <div className="exam-empty">
            <Ban size={40} />
            <strong>{exam.name} is not available right now</strong>
            <span>
              Please check again later for updates.
            </span>
          </div>

          <button className="modal-done" onClick={close}>
            Okay
          </button>
        </div>
      </div>
    );
  }

  /* CET SUBSCRIPTION MODAL */

  if (type === "subscription") {
    return (
      <div
        className="exam-modal-overlay"
        onClick={close}
      >
        <div
          className="exam-modal subscription-modal"
          onClick={e => e.stopPropagation()}
        >
          <div className="exam-modal-heading">
            <div>
              <span>CET EXAMINATION</span>
              <h2>CET Subscription Plan</h2>
              <p>Choose your examination access plan.</p>
            </div>

            <button className="modal-close" onClick={close}>
              <X size={21} />
            </button>
          </div>

          <div className="subscription-modal-content">

            <div className="subscription-plan free-plan">
              <div className="subscription-plan-icon">
                <CheckCircle2 size={22} />
              </div>

              <div className="subscription-plan-info">
                <span>FIRST EXAM</span>
                <h3>Free Exam</h3>
                <p>
                  Attempt your first CET examination without payment.
                </p>
              </div>

              <strong>FREE</strong>
            </div>

            <div className="subscription-plan paid-plan">
              <div className="subscription-plan-icon">
                <Crown size={22} />
              </div>

              <div className="subscription-plan-info">
                <span>SECOND EXAM</span>
                <h3>Premium Exam</h3>
                <p>
                  Unlock your second CET examination with a subscription.
                </p>
              </div>

              <strong>₹300</strong>
            </div>

            <div className="subscription-includes">
              <h4>Subscription Details</h4>

              <p><CheckCircle2 size={16} /> Access to your second CET exam</p>
              <p><CheckCircle2 size={16} /> Practice and examination access</p>
              <p><CheckCircle2 size={16} /> Secure online examination</p>
            </div>

            <div className="subscription-total">
              <span>Amount to Pay</span>
              <strong>₹300</strong>
            </div>

            <button
              className="subscription-pay-button"
              onClick={() => onProceed(exam)}
            >
              Proceed to Pay ₹300
              <ArrowRight size={19} />
            </button>

            <p className="subscription-secure-note">
              <Lock size={14} />
              Secure payment • CET subscription
            </p>

          </div>
        </div>
      </div>
    );
  }

  /* OTHER MODALS */

  const testRows =
    type === "tests" ? getAvailableTests(exam) : [];

  const data = {
    taken: {
      title: `${exam.name} Tests Taken`,
      subtitle: "Your completed examination history.",
      rows: exam.taken
        ? Array.from(
            { length: exam.taken },
            (_, i) => `Mock Test ${i + 1} — Completed`
          )
        : []
    },

    score: {
      title: `${exam.name} Average Score`,
      subtitle: "Your examination performance overview.",
      rows: [
        `Average Score: ${exam.score}`,
        `Tests Attempted: ${exam.taken}`,
        `Total Available Tests: ${exam.tests}`
      ]
    },

    explore: {
      title: `Start ${exam.name} Preparation`,
      subtitle: `Prepare for ${exam.full}.`,
      rows: [
        `Available Tests: ${exam.tests}`,
        `Subjects: ${exam.subjects.join(", ")}`,
        `Availability: ${exam.date}`
      ]
    }
  }[type];

  /* AVAILABLE TESTS POPUP */

  if (type === "tests") {
    return (
      <div
        className="exam-modal-overlay"
        onClick={close}
      >
        <div
          className="exam-modal available-tests-modal"
          onClick={e => e.stopPropagation()}
        >
          <div className="exam-modal-heading available-heading">
            <div>
              <span className="available-exam-label">
                {exam.name} EXAMINATION
              </span>

              <h2>Available Tests</h2>

              <p>
                All available {exam.name} mock tests and practice examinations.
              </p>
            </div>

            <div className="available-header-right">
              <div className="total-tests-badge">
                <ClipboardList size={19} />
                {testRows.length} Tests
              </div>

              <button
                className="modal-close"
                onClick={close}
              >
                <X size={21} />
              </button>
            </div>
          </div>

          <div className="available-tests-content">
            <div className="jee-test-list">

              {testRows.length > 0 ? (
                testRows.map(test => (
                  <div className="jee-test-row" key={test.id}>
                    <div className="jee-test-icon">
                      {test.id === 1
                        ? <Trophy size={24} />
                        : <ClipboardList size={23} />}
                    </div>

                    <div className="jee-test-info">
                      <h4>{test.name}</h4>
                      <p>{test.type}</p>
                    </div>

                    <div className="jee-test-meta">
                      <Clock size={18} />
                      <div>
                        <span>Duration</span>
                        <strong>{test.duration}</strong>
                      </div>
                    </div>

                    <div className="jee-test-meta">
                      <CircleHelp size={19} />
                      <div>
                        <span>Questions</span>
                        <strong>{test.questions}</strong>
                      </div>
                    </div>

                    <div className="jee-test-status">
                      <i />
                      {test.status}
                    </div>
                  </div>
                ))
              ) : (
                <div className="exam-empty">
                  <ClipboardList size={40} />
                  <strong>No Tests Available Yet</strong>
                  <span>
                    New {exam.name} tests will be available soon.
                  </span>
                </div>
              )}

            </div>

            <div className="jee-tests-footer">
              <Trophy size={32} />

              <div>
                <strong>Prepare Smart. Score High!</strong>
                <p>
                  Take mock tests and track your performance.
                </p>
              </div>

              <div className="footer-performance-icon">
                <ChartNoAxesColumnIncreasing size={38} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* TAKEN / SCORE / EXPLORE */

  return (
    <div
      className="exam-modal-overlay"
      onClick={close}
    >
      <div
        className="exam-modal"
        onClick={e => e.stopPropagation()}
      >
        <div className="exam-modal-heading">
          <div>
            <span>{exam.name} EXAMINATION</span>
            <h2>{data.title}</h2>
            <p>{data.subtitle}</p>
          </div>

          <button className="modal-close" onClick={close}>
            <X size={21} />
          </button>
        </div>

        <div className="exam-modal-content">
          {data.rows.length ? (
            data.rows.map((item, index) => (
              <div className="exam-modal-row" key={index}>
                <span className="modal-row-icon">
                  {type === "taken"
                    ? <CheckCircle2 />
                    : <ClipboardList />}
                </span>

                <span>{item}</span>
              </div>
            ))
          ) : (
            <div className="exam-empty">
              <ClipboardList size={35} />
              <strong>No completed tests yet</strong>
              <span>
                Start preparing to see your test history.
              </span>
            </div>
          )}
        </div>

        <button className="modal-done" onClick={close}>
          Close
        </button>
      </div>
    </div>
  );
}

/* =====================================
   MAIN EXAM PAGE
===================================== */

export default function ExamPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeNav, setActiveNav] = useState("Exams");
  const [modal, setModal] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState("");

  const filtered = exams.filter(exam =>
    `${exam.name} ${exam.full} ${exam.subjects.join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const notify = () => {
    setToast("You will be notified when this exam becomes available.");
  };

  /* SCROLL TO EXAM */

  const scrollToExam = examId => {
    const card = document.getElementById(`exam-${examId}`);

    if (card) {
      card.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    } else {
      setSearch("");

      setTimeout(() => {
        document
          .getElementById(`exam-${examId}`)
          ?.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });
      }, 100);
    }
  };

  /* SUBSCRIPTION */

  const subscribe = exam => {
    setModal({ exam, type: "subscription" });
  };

  /* PAYMENT */

  const proceedToPayment = () => {
    setModal(null);
    setToast(
      "Payment gateway is not connected yet. Please integrate Razorpay to accept payments."
    );
  };

  return (
    <div className="exam-dashboard">

      {/* SIDEBAR */}

      <aside className="exam-sidebar">
        <div className="exam-logo">
          <GraduationCap size={43} />
          <span>Exam<span>Prep</span></span>
        </div>

        <div className="sidebar-caption">MAIN MENU</div>

        <nav>
          {navItems.map(([label, Icon]) => (
            <button
              key={label}
              className={activeNav === label ? "active" : ""}
              onClick={() => {
                if (label === "Profile") {
                  navigate("/student/profile");
                  return;
                }

                if (label === "Exams") {
                  navigate("/student/exams");
                }

                setActiveNav(label);
              }}
            >
              <Icon size={21} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-upgrade">
          <Crown size={29} />
          <h3>Upgrade to Premium Plan</h3>
          <p>
            Get unlimited mock tests, advanced analytics and more!
          </p>

          <button
            onClick={() => setToast("Premium plans coming soon!")}
          >
            View Plans
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="sidebar-bottom">
          <CheckCircle2 size={15} />
          Secure Examination Portal
        </div>
      </aside>

      {/* MAIN */}

      <main className="exam-main">

        {/* TOPBAR */}

        <header
          className="exam-topbar"
          style={{
            backgroundColor: "#101D42",
            backgroundImage:
              "linear-gradient(100deg, #101D42 0%, #25205E 100%)",
            borderBottom: "1px solid #383078"
          }}
        >
          <div className="exam-search">
            <Search size={20} />

            <input
              placeholder="Search exams..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={16} />
              </button>
            )}
          </div>

          <div className="topbar-right">
            <button
              className="topbar-bell"
              onClick={() => setToast("You have 3 notifications.")}
            >
              <Bell size={23} />
              <i>3</i>
            </button>

            <div className="topbar-separator" />

            <div className="profile-area">
              <button
                className="student-profile"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <span className="student-avatar">
                  <UserRound size={22} />
                </span>

                <span>
                  <strong>Gayatri Gadbail</strong>
                  <small>Student Account</small>
                </span>

                <ChevronDown size={17} />
              </button>

              {profileOpen && (
                <div className="profile-menu">
                  <button
                    onClick={() => {
                      navigate("/student/profile");
                      setProfileOpen(false);
                    }}
                  >
                    My Profile
                  </button>

                  <button
                    onClick={() => {
                      setActiveNav("Settings");
                      setProfileOpen(false);
                    }}
                  >
                    Settings
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <div className="exam-page-content">

          {/* HERO */}

          <section className="exam-hero">
            <div className="hero-glow" />
            <div className="hero-dots" />
            <div className="hero-orbit" />

            <div className="hero-copy">
              <div className="hero-badge">
                <GraduationCap size={20} />
                Your Dream, Our Mission
              </div>

              <h1
                style={{
                  fontSize: "35px",
                  lineHeight: "1.15",
                  letterSpacing: "-1.5px"
                }}
              >
                Select Your <span>Exam</span>
              </h1>

              <p>
                Choose from JEE, NEET, CET and FMGE and start your
                journey towards success.
              </p>

              <button
                className="hero-start"
                onClick={() =>
                  document
                    .getElementById("exam-cards")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Start Preparation
                <span><ArrowRight size={20} /></span>
              </button>

              <div className="hero-features">
                <div>
                  <Target className="goal" size={34} />
                  <span>
                    <strong>Crack Your Goals</strong>
                    <small>With Expert Guidance</small>
                  </span>
                </div>

                <div>
                  <Zap className="smart" size={34} />
                  <span>
                    <strong>Smart Preparation</strong>
                    <small>Study Smart, Score High</small>
                  </span>
                </div>

                <div>
                  <Trophy className="future" size={34} />
                  <span>
                    <strong>Bright Future</strong>
                    <small>Build a Successful Career</small>
                  </span>
                </div>
              </div>
            </div>

            {/* EXAM PILLS */}

            <div className="hero-exam-pills">
              <span
                onClick={() => scrollToExam("jee")}
                role="button"
                tabIndex={0}
                onKeyDown={e =>
                  (e.key === "Enter" || e.key === " ") &&
                  scrollToExam("jee")
                }
              >
                <Landmark /> JEE
              </span>

              <span
                onClick={() => scrollToExam("neet")}
                role="button"
                tabIndex={0}
                onKeyDown={e =>
                  (e.key === "Enter" || e.key === " ") &&
                  scrollToExam("neet")
                }
              >
                <Stethoscope /> NEET
              </span>

              <span
                onClick={() => scrollToExam("cet")}
                role="button"
                tabIndex={0}
                onKeyDown={e =>
                  (e.key === "Enter" || e.key === " ") &&
                  scrollToExam("cet")
                }
              >
                <FileText /> CET
              </span>

              <span
                onClick={() => scrollToExam("fmge")}
                role="button"
                tabIndex={0}
                onKeyDown={e =>
                  (e.key === "Enter" || e.key === " ") &&
                  scrollToExam("fmge")
                }
              >
                <GraduationCap /> FMGE
              </span>
            </div>

            <div className="hero-student">
              <div className="hero-student-glow" />
              <img
                src="https://images.unsplash.com/photo-1434030216411-0b793f4b4171?auto=format&fit=crop&w=1000&q=90"
                alt="Student studying"
              />
            </div>

            <div className="hero-wave" />
          </section>

          {/* EXAM CARDS */}

          <section
            className="exam-cards-section"
            id="exam-cards"
          >
            <div className="cards-heading">
              <div>
                <span>YOUR LEARNING JOURNEY</span>
                <h2>Select Your Examination</h2>
                <p>
                  Choose your preferred exam and continue your preparation.
                </p>
              </div>

              <div className="available-count">
                {filtered.length} Exams Available
              </div>
            </div>

            <div className="exam-cards-grid">
              {filtered.map(exam => (
                <ExamCard
                  key={exam.id}
                  exam={exam}
                  onDetails={(exam, type) =>
                    setModal({
                      exam,
                      type: exam.status === "Unavailable"
                        ? "unavailable"
                        : type
                    })
                  }
                  onExplore={exam =>
                    setModal({
                      exam,
                      type: exam.status === "Unavailable"
                        ? "unavailable"
                        : "explore"
                    })
                  }
                  onSubscribe={subscribe}
                  onNotify={notify}
                />
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="no-exams">
                <Search size={35} />
                <h3>No exams found</h3>
                <p>
                  Try searching for JEE, NEET, CET or FMGE.
                </p>
                <button onClick={() => setSearch("")}>
                  Clear Search
                </button>
              </div>
            )}
          </section>
        </div>

        {/* MODAL */}

        <ExamModal
          modal={modal}
          close={() => setModal(null)}
          onProceed={proceedToPayment}
        />

        {/* TOAST */}

        {toast && (
          <div className="exam-toast">
            <CheckCircle2 size={19} />
            {toast}

            <button onClick={() => setToast("")}>
              <X size={16} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
