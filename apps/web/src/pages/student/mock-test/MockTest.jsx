import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { loadScheduledExams, updateScheduledExam } from "../../../services/scheduleService.js";
import { getStudentVerification } from "../../../services/studentVerificationService.js";
import "../../../styles/Student-MockTest.css";
import "../../../styles/MockTest.css";

/* =========================================================
   EXAMPREP MOCK TEST - DEMO QUESTIONS
========================================================= */

const TEST_CONFIG = {
  id: "jee-main-demo",
  title: "JEE Main - Full Length Practice Test",
  exam: "JEE Main",
  durationMinutes: 60,
  candidateName: "Aditya Ghogare",
  candidateId: "EXM202600184",
};  

const DEMO_SECTIONS = [
  {
    id: "physics",
    name: "Physics",
    shortName: "PHY",
    questions: [
      {
        id: "PHY-01",
        type: "single",
        marks: 4,
        negativeMarks: 1,
        question: "A body starts from rest and moves with a constant acceleration of 2 m/s². What will be its velocity after 5 seconds?",
        options: ["5 m/s", "10 m/s", "15 m/s", "20 m/s"],
        correctOption: 1,
        explanation: "Using v = u + at = 0 + (2 × 5) = 10 m/s.",
      },
      {
        id: "PHY-02",
        type: "single",
        marks: 4,
        negativeMarks: 1,
        question: "Which of the following quantities is a scalar quantity?",
        options: ["Displacement", "Velocity", "Work", "Acceleration"],
        correctOption: 2,
      },
      {
        id: "PHY-03",
        type: "single",
        marks: 4,
        negativeMarks: 1,
        question: "The dimensional formula of Planck's constant is:",
        options: ["ML²T⁻¹", "MLT⁻²", "ML²T⁻²", "M⁰L⁰T⁰"],
        correctOption: 0,
      },
    ],
  },
  {
    id: "chemistry",
    name: "Chemistry",
    shortName: "CHE",
    questions: [
      {
        id: "CHE-01",
        type: "single",
        marks: 4,
        negativeMarks: 1,
        question: "The atomic number of an element represents the number of:",
        options: ["Neutrons", "Protons", "Nucleons", "Isotopes"],
        correctOption: 1,
      },
      {
        id: "CHE-02",
        type: "single",
        marks: 4,
        negativeMarks: 1,
        question: "At 25°C, the pH of pure water is approximately:",
        options: ["0", "5", "7", "14"],
        correctOption: 2,
      },
      {
        id: "CHE-03",
        type: "single",
        marks: 4,
        negativeMarks: 1,
        question: "Which bond is formed by sharing of electron pairs?",
        options: ["Ionic bond", "Metallic bond", "Covalent bond", "Hydrogen bond"],
        correctOption: 2,
      },
    ],
  },
  {
    id: "mathematics",
    name: "Mathematics",
    shortName: "MATH",
    questions: [
      {
        id: "MAT-01",
        type: "single",
        marks: 4,
        negativeMarks: 1,
        question: "The derivative of x² with respect to x is:",
        options: ["x", "2x", "x²", "2"],
        correctOption: 1,
      },
      {
        id: "MAT-02",
        type: "single",
        marks: 4,
        negativeMarks: 1,
        question: "The value of sin 30° is:",
        options: ["0", "1/2", "√3/2", "1"],
        correctOption: 1,
      },
      {
        id: "MAT-03",
        type: "single",
        marks: 4,
        negativeMarks: 1,
        question: "If x² - 5x + 6 = 0, the sum of its roots is:",
        options: ["6", "-6", "5", "-5"],
        correctOption: 2,
      },
    ],
  },
];

const sampleSections = (subjects, items) => subjects.map((name, group) => ({
  id: `section-${group}`, name, shortName: name.slice(0, 3).toUpperCase(),
  questions: items.slice(group * 3, group * 3 + 3).map((item, index) => ({
    id: `${group}-${index + 1}`, type: "single", marks: 4, negativeMarks: 1,
    question: item[0], options: item[1], correctOption: item[2],
  })),
}));

const SAMPLE_BANKS = {
  NEET: sampleSections(["Physics", "Chemistry", "Biology"], [
    ["A 2 kg object accelerates at 3 m/s². What is the net force?", ["2 N", "5 N", "6 N", "9 N"], 2],
    ["The SI unit of electric charge is:", ["Ampere", "Coulomb", "Volt", "Ohm"], 1],
    ["A convex lens has focal length 20 cm. Its power is:", ["+2 D", "+5 D", "−2 D", "−5 D"], 1],
    ["The pH of a neutral aqueous solution at 25°C is approximately:", ["1", "5", "7", "14"], 2],
    ["A bond formed by sharing electron pairs is:", ["Ionic", "Covalent", "Metallic", "Hydrogen"], 1],
    ["The number of moles in 18 g of water (M = 18 g/mol) is:", ["0.5", "1", "2", "18"], 1],
    ["The organelle primarily responsible for ATP production is:", ["Ribosome", "Golgi body", "Mitochondrion", "Lysosome"], 2],
    ["The functional unit of the kidney is the:", ["Neuron", "Nephron", "Alveolus", "Osteon"], 1],
    ["Which blood cells transport oxygen using haemoglobin?", ["Platelets", "Lymphocytes", "Erythrocytes", "Monocytes"], 2],
  ]),
  CET: sampleSections(["Physics", "Chemistry", "Mathematics"], [
    ["A car travels 60 km in 1.5 hours. Its average speed is:", ["30 km/h", "40 km/h", "45 km/h", "90 km/h"], 1],
    ["The SI unit of work is:", ["Newton", "Joule", "Watt", "Pascal"], 1],
    ["Ohm's law is written as:", ["V = IR", "P = VI", "F = ma", "E = mc²"], 0],
    ["The chemical symbol for sodium is:", ["So", "S", "Na", "N"], 2],
    ["A solution with pH 3 is:", ["Acidic", "Neutral", "Basic", "Saturated"], 0],
    ["The atomic number equals the number of:", ["Neutrons", "Protons", "Nucleons", "Shells"], 1],
    ["If 2x + 5 = 13, x equals:", ["3", "4", "5", "9"], 1],
    ["The area of a circle with radius r is:", ["πr", "2πr", "πr²", "2πr²"], 2],
    ["The mean of 2, 4, and 6 is:", ["3", "4", "5", "6"], 1],
  ]),
  FMGE: sampleSections(["Medicine", "Pathology", "Pharmacology"], [
    ["Immediate first-line treatment for severe anaphylaxis is:", ["Oral antihistamine", "IM epinephrine", "IV antibiotic", "Inhaled steroid"], 1],
    ["A common cause of community-acquired pneumonia is:", ["S. pneumoniae", "P. aeruginosa", "C. difficile", "Candida albicans"], 0],
    ["A classic feature of left ventricular failure is:", ["Ascites", "Pulmonary oedema", "Splenomegaly", "Jaundice"], 1],
    ["Caseous necrosis is classically associated with:", ["Tuberculosis", "Hypertension", "Osteoarthritis", "Asthma"], 0],
    ["A malignant tumour of epithelial origin is a:", ["Sarcoma", "Carcinoma", "Lymphoma", "Myoma"], 1],
    ["The Philadelphia chromosome is associated with:", ["CML", "AML M3", "ALL", "Multiple myeloma"], 0],
    ["The antidote for paracetamol overdose is:", ["Atropine", "N-acetylcysteine", "Naloxone", "Flumazenil"], 1],
    ["A common adverse effect of ACE inhibitors is:", ["Dry cough", "Ototoxicity", "Gingival hyperplasia", "Tendon rupture"], 0],
    ["Warfarin inhibits:", ["Thrombin directly", "Vitamin K epoxide reductase", "Platelet COX-1", "Factor Xa directly"], 1],
  ]),
};

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

const getAllQuestions = (sections) =>
  sections.flatMap((section) =>
    section.questions.map((question, index) => ({
      ...question,
      sectionId: section.id,
      sectionName: section.name,
      sectionQuestionNumber: index + 1,
    }))
  );

const createInitialAttempt = (sections, durationMinutes) => {
  const firstSection = sections[0];
  const firstQuestion = firstSection?.questions[0];

  return {
    answers: {},
    visited: firstQuestion ? [firstQuestion.id] : [],
    review: [],
    currentQuestionId: firstQuestion?.id || null,
    currentSectionId: firstSection?.id || null,
    timeLeft: durationMinutes * 60,
  };
};

const formatTime = (seconds) => {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  return [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

const isAnswered = (answer) => {
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "string") return answer.trim() !== "";
  return answer !== undefined && answer !== null;
};

const getQuestionStatus = (questionId, attempt) => {
  const answered = isAnswered(attempt.answers[questionId]);
  const marked = attempt.review.includes(questionId);
  const visited = attempt.visited.includes(questionId);

  if (answered && marked) return "answered-review";
  if (marked) return "review";
  if (answered) return "answered";
  if (visited) return "not-answered";

  return "not-visited";
};

const getSavedAttempt = (storageKey, initialAttempt) => {
  try {
    const saved = localStorage.getItem(storageKey);

    if (!saved) return initialAttempt;

    const parsed = JSON.parse(saved);

    if (!parsed || parsed.submitted) {
      return initialAttempt;
    }

    return { ...initialAttempt, ...parsed };
  } catch {
    return initialAttempt;
  }
};

const calculateResult = (questions, answers) => {
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  let score = 0;

  questions.forEach((question) => {
    const answer = answers[question.id];

    if (!isAnswered(answer)) {
      unanswered++;
      return;
    }

    let isCorrect = false;

    if (question.type === "multiple") {
      isCorrect =
        Array.isArray(answer) &&
        Array.isArray(question.correctOptions) &&
        answer.length === question.correctOptions.length &&
        answer.every((value) => question.correctOptions.includes(value));
    } else if (question.type === "numerical") {
      isCorrect =
        Math.abs(Number(answer) - Number(question.correctAnswer)) <=
        (question.tolerance || 0.01);
    } else {
      isCorrect = answer === question.correctOption;
    }

    if (isCorrect) {
      correct++;
      score += question.marks;
    } else {
      incorrect++;
      score -= question.negativeMarks || 0;
    }
  });

  const totalMarks = questions.reduce(
    (total, question) => total + question.marks,
    0
  );

  return {
    correct,
    incorrect,
    unanswered,
    score,
    totalMarks,
    accuracy:
      correct + incorrect > 0
        ? Math.round((correct / (correct + incorrect)) * 100)
        : 0,
  };
};

/* =========================================================
   MAIN MOCK TEST COMPONENT
========================================================= */

export default function MockTest({
  testConfig = TEST_CONFIG,
  sections = DEMO_SECTIONS,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { bookingId } = useParams();
  const booking = useMemo(() => location.state?.booking || (bookingId
    ? loadScheduledExams().find((item) => String(item.id) === bookingId)
    : null), [location.state?.booking, bookingId]);
  const [verificationStatus, setVerificationStatus] = useState("checking");
  const examKey = booking?.exam?.toUpperCase().includes("NEET") ? "NEET"
    : booking?.exam?.toUpperCase().includes("FMGE") ? "FMGE"
      : booking?.exam?.toUpperCase().includes("CET") ? "CET" : "JEE";
  const testSections = sections === DEMO_SECTIONS
    ? SAMPLE_BANKS[examKey] || DEMO_SECTIONS
    : sections;
  const activeConfig = booking ? {
    ...testConfig,
    id: booking.id,
    bookingId: booking.id,
    examId: booking.examId,
    exam: booking.exam,
    title: `${booking.exam} Scheduled Mock Test`,
    durationMinutes: booking.durationMinutes || testConfig.durationMinutes,
    candidateName: booking.studentName || "Student",
    candidateId: booking.studentId || "Student account",
  } : testConfig;
  testConfig = activeConfig;
  const storageKey = `examprep-attempt-${testConfig.id}`;

  sections = testSections;
  const questions = useMemo(() => getAllQuestions(testSections), [testSections]);

  const initialAttempt = useMemo(
    () => createInitialAttempt(testSections, testConfig.durationMinutes),
    [testSections, testConfig.durationMinutes]
  );

  const [attempt, setAttempt] = useState(() =>
    getSavedAttempt(storageKey, initialAttempt)
  );

  const [paletteOpen, setPaletteOpen] = useState(true);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  // Proctoring references
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);
  const cameraRequestIdRef = useRef(0);
  const violationRef = useRef(0);
  const lastViolationAtRef = useRef(0);
  const awaySinceRef = useRef(null);
  const noFaceSinceRef = useRef(null);
  const terminatingRef = useRef(false);

  const latestAttemptRef = useRef({
    questions,
    answers: attempt.answers,
    review: attempt.review,
  });

  latestAttemptRef.current = {
    questions,
    answers: attempt.answers,
    review: attempt.review,
  };

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraStatus, setCameraStatus] = useState("requesting");
  const [warningCount, setWarningCount] = useState(0);
  const [proctorNotice, setProctorNotice] = useState("");
  const [terminationReason, setTerminationReason] = useState("");

  useEffect(() => {
  if (!bookingId) {
    setVerificationStatus("verified");
    return undefined;
  }

  let active = true;

  getStudentVerification(bookingId, booking?.examId || booking?.exam)
    .then(() => {
      if (active) setVerificationStatus("verified");
    })
    .catch((error) => {
      if (!active) return;

      setVerificationStatus("denied");

      navigate(`/student/mock-tests/${encodeURIComponent(bookingId)}/verify`, {
        replace: true,
        state: {
          booking,
          bookingId: booking?.id || bookingId,
          examId: booking?.examId || booking?.exam,
          error: error.message,
        },
      });
    });

  return () => {
    active = false;
  };
}, [bookingId, booking, navigate]);
  useEffect(() => {
    if (!bookingId || verificationStatus !== "verified") return;
    if (booking?.status === "Completed") {
      navigate("/student/results", { replace: true });
    } else if (!booking || booking.status !== "In Progress") {
      navigate("/student/my-schedule", { replace: true });
    }
  }, [bookingId, booking?.id, booking?.status, navigate, verificationStatus]);

  const currentQuestion =
    questions.find((question) => question.id === attempt.currentQuestionId) ||
    questions[0];

  const currentSection =
    sections.find((section) => section.id === attempt.currentSectionId) ||
    sections[0];

  const currentSectionQuestions = questions.filter(
    (question) => question.sectionId === currentSection?.id
  );

  const currentIndex = questions.findIndex(
    (question) => question.id === currentQuestion?.id
  );

  const questionCount = questions.length;

  const answeredCount = questions.filter((question) =>
    isAnswered(attempt.answers[question.id])
  ).length;

  const visitedCount = attempt.visited.length;
  const notVisitedCount = questionCount - visitedCount;

  const answeredReviewCount = questions.filter(
    (question) =>
      isAnswered(attempt.answers[question.id]) &&
      attempt.review.includes(question.id)
  ).length;

  const reviewOnlyCount = questions.filter(
    (question) =>
      !isAnswered(attempt.answers[question.id]) &&
      attempt.review.includes(question.id)
  ).length;

  const notAnsweredCount = questions.filter(
    (question) =>
      attempt.visited.includes(question.id) &&
      !isAnswered(attempt.answers[question.id]) &&
      !attempt.review.includes(question.id)
  ).length;

  const progress = questionCount
    ? Math.round((answeredCount / questionCount) * 100)
    : 0;

  const timerWarning = attempt.timeLeft <= 600;

  /* =====================================================
     NAVIGATION
  ===================================================== */

  const navigateToQuestion = useCallback((question) => {
    if (!question) return;

    setAttempt((previous) => ({
      ...previous,
      currentQuestionId: question.id,
      currentSectionId: question.sectionId,
      visited: previous.visited.includes(question.id)
        ? previous.visited
        : [...previous.visited, question.id],
    }));
  }, []);

  const navigateByOffset = (offset) => {
    const nextIndex = Math.min(
      questions.length - 1,
      Math.max(0, currentIndex + offset)
    );

    navigateToQuestion(questions[nextIndex]);
  };

  const selectSection = (sectionId) => {
    const section = sections.find((item) => item.id === sectionId);

    if (!section || !section.questions.length) return;

    const visitedQuestion = section.questions.find((question) =>
      attempt.visited.includes(question.id)
    );

    const targetQuestion = visitedQuestion || section.questions[0];

    navigateToQuestion({
      ...targetQuestion,
      sectionId: section.id,
    });
  };

  /* =====================================================
     ANSWER HANDLING
  ===================================================== */

  const updateAnswer = (value) => {
    setAttempt((previous) => ({
      ...previous,
      answers: {
        ...previous.answers,
        [currentQuestion.id]: value,
      },
    }));
  };

  const selectOption = (optionIndex) => {
    if (currentQuestion.type === "multiple") {
      const selected = Array.isArray(attempt.answers[currentQuestion.id])
        ? attempt.answers[currentQuestion.id]
        : [];

      const updated = selected.includes(optionIndex)
        ? selected.filter((item) => item !== optionIndex)
        : [...selected, optionIndex];

      updateAnswer(updated);
    } else {
      updateAnswer(
        attempt.answers[currentQuestion.id] === optionIndex
          ? null
          : optionIndex
      );
    }
  };

  const clearResponse = () => {
    setAttempt((previous) => {
      const answers = { ...previous.answers };
      delete answers[currentQuestion.id];

      return { ...previous, answers };
    });
  };

  const toggleReview = () => {
    setAttempt((previous) => ({
      ...previous,
      review: previous.review.includes(currentQuestion.id)
        ? previous.review.filter((id) => id !== currentQuestion.id)
        : [...previous.review, currentQuestion.id],
    }));
  };

  const saveAndNext = () => navigateByOffset(1);

  const markReviewAndNext = () => {
    setAttempt((previous) => ({
      ...previous,
      review: previous.review.includes(currentQuestion.id)
        ? previous.review
        : [...previous.review, currentQuestion.id],
    }));

    navigateByOffset(1);
  };

  /* =====================================================
     SUBMISSION + PROCTORING
  ===================================================== */

  const submitTest = useCallback(
    (reason = "") => {
      if (terminatingRef.current) return;
      terminatingRef.current = true;

      const finalResult = calculateResult(
        latestAttemptRef.current.questions,
        latestAttemptRef.current.answers
      );

      setResult(finalResult);
      setTerminationReason(reason);
      setIsSubmitted(true);
      setSubmitDialogOpen(false);
      localStorage.removeItem(storageKey);
      if (booking?.id) {
        const savedBooking = loadScheduledExams().find((item) => item.id === booking.id);
        const attempt = {
          attemptId: savedBooking?.attemptId || `${booking.id}-attempt`,
          attemptStartTime: savedBooking?.attemptStartTime || new Date().toISOString(),
          attemptEndTime: new Date().toISOString(),
          answers: latestAttemptRef.current.answers,
          markedForReview: latestAttemptRef.current.review,
          score: finalResult.score,
          totalMarks: finalResult.totalMarks,
          correct: finalResult.correct,
          incorrect: finalResult.incorrect,
          unanswered: finalResult.unanswered,
          accuracy: finalResult.accuracy,
          attemptStatus: "Completed",
        };
        const saved = updateScheduledExam(booking.id, { ...attempt, status: "Completed" });
        if (saved) navigate("/student/results", { replace: true });
      }
    },
    [storageKey, booking, navigate]
  );

  const registerViolation = useCallback(
    (message) => {
      if (terminatingRef.current) return;

      const now = Date.now();

      // Avoid counting every video frame as a separate violation. A new
      // warning can appear at most once every five seconds.
      if (now - lastViolationAtRef.current < 5000) return;

      lastViolationAtRef.current = now;

      const nextCount = violationRef.current + 1;
      violationRef.current = nextCount;

      setWarningCount(nextCount);
      setProctorNotice(message);

      if (nextCount >= 4) {
        submitTest(`Exam ended after 4 proctoring warnings: ${message}`);
      }
    },
    [submitTest]
  );

  const startCamera = useCallback(async () => {
    const requestId = ++cameraRequestIdRef.current;
    const isCurrentRequest = () => requestId === cameraRequestIdRef.current;
    let cameraStream = null;
    let landmarker = null;

    setCameraError("");
    setCameraReady(false);
    setCameraStatus("requesting");
    let setupStage = "camera permission";

    const previousStream = streamRef.current;
    streamRef.current = null;
    previousStream?.getTracks().forEach((track) => track.stop());
    if (videoRef.current?.srcObject === previousStream) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    landmarkerRef.current?.close?.();
    landmarkerRef.current = null;

    if (
      !window.isSecureContext ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraStatus("error");
      setCameraError(
        "Camera access requires HTTPS (or localhost) and a supported browser."
      );
      return;
    }

    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 15, max: 24 },
        },
      });

      if (!isCurrentRequest()) {
        cameraStream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = cameraStream;
      setupStage = "camera preview";

      if (videoRef.current) {
        const preview = videoRef.current;
        preview.muted = true;
        preview.playsInline = true;
        preview.srcObject = cameraStream;
        if (preview.readyState < 1) {
          await new Promise((resolve, reject) => {
            const cleanup = () => {
              clearTimeout(timeoutId);
              preview.removeEventListener("loadedmetadata", handleReady);
              preview.removeEventListener("error", handleError);
            };
            const handleReady = () => {
              cleanup();
              resolve();
            };
            const handleError = () => {
              cleanup();
              reject(new Error("The camera preview could not be loaded."));
            };
            const timeoutId = setTimeout(() => {
              cleanup();
              reject(new Error("Timed out waiting for the camera preview."));
            }, 10000);
            preview.addEventListener("loadedmetadata", handleReady, {
              once: true,
            });
            preview.addEventListener("error", handleError, { once: true });
          });
        }
        if (!isCurrentRequest()) return;
        await preview.play();
      } else {
        throw new Error("The camera preview element is not available.");
      }
      if (!isCurrentRequest()) return;

      setupStage = "face-detection WebAssembly";
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm"
      );

      setupStage = "face-detection model download";
      landmarker = await FaceLandmarker.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numFaces: 2,
          minFaceDetectionConfidence: 0.6,
          minFacePresenceConfidence: 0.6,
          minTrackingConfidence: 0.6,
        }
      );

      if (!isCurrentRequest()) {
        landmarker.close?.();
        cameraStream.getTracks().forEach((track) => track.stop());
        return;
      }
      landmarkerRef.current = landmarker;

      cameraStream.getVideoTracks()[0]?.addEventListener("ended", () => {
        registerViolation(
          "Camera was disconnected. Reconnect it and keep the camera active."
        );
      });

      setCameraStatus("ready");
      setCameraReady(true);
    } catch (error) {
      if (!isCurrentRequest()) {
        cameraStream?.getTracks().forEach((track) => track.stop());
        landmarker?.close?.();
        return;
      }
      console.error("Proctoring camera setup failed:", error);

      cameraStream?.getTracks().forEach((track) => track.stop());
      if (streamRef.current === cameraStream) streamRef.current = null;
      if (videoRef.current?.srcObject === cameraStream) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }
      landmarker?.close?.();
      if (landmarkerRef.current === landmarker) landmarkerRef.current = null;

      setCameraStatus("error");

      const reason =
        error?.name === "NotAllowedError"
          ? "Camera permission was denied. Allow camera access in your browser settings, then retry."
          : error?.name === "NotFoundError"
            ? "No camera was found. Connect a working camera, then retry."
            : `Setup failed during ${setupStage}: ${error instanceof Error ? error.message : String(error)}`;
      setCameraError(reason);
    }
  }, [registerViolation]);

  // Do not request camera access automatically. If the browser already granted
  // it, proctoring starts; otherwise the student can opt in from the test UI.
  useEffect(() => {
    let active = true;
    if (bookingId && verificationStatus !== "verified") return () => { active = false; };
    if (!isSubmitted && navigator.permissions?.query) {
      navigator.permissions.query({ name: "camera" }).then((permission) => {
        if (active && permission.state === "granted") startCamera();
        else if (active) setCameraStatus("optional");
      }).catch(() => {
        if (active) setCameraStatus("optional");
      });
    } else {
      setCameraStatus("optional");
    }

    return () => {
      active = false;
      cameraRequestIdRef.current++;
      const stream = streamRef.current;
      streamRef.current = null;
      stream?.getTracks().forEach((track) => track.stop());
      if (videoRef.current?.srcObject === stream) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }
      landmarkerRef.current?.close?.();
      landmarkerRef.current = null;
    };
  }, [startCamera, isSubmitted, bookingId, verificationStatus]);

  // Face count, face visibility, and approximate head-turn detection.
  useEffect(() => {
    if (!cameraReady || isSubmitted || (bookingId && verificationStatus !== "verified")) return;

    const detect = () => {
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (!video || !landmarker || video.readyState < 2) return;

      try {
        const detection = landmarker.detectForVideo(
          video,
          performance.now()
        );
        const faces = detection.faceLandmarks || [];
        if (faces.length > 1) {
          registerViolation(
            "More than one person was detected in the camera. This counts as a proctoring warning."
          );
          return;
        }

        if (faces.length === 0) {
          if (!noFaceSinceRef.current) {
            noFaceSinceRef.current = Date.now();
          }

          if (Date.now() - noFaceSinceRef.current > 8000) {
            registerViolation(
              "Your face is not visible. Please remain in the camera frame."
            );

            noFaceSinceRef.current = Date.now();
          }

          return;
        }

        noFaceSinceRef.current = null;

        const landmarks = faces[0];

        // Approximate head yaw using nose position relative to eye corners.
        // This is not precise eye-gaze tracking.
        const leftEye = landmarks[33];
        const rightEye = landmarks[263];
        const nose = landmarks[1];

        const eyeWidth = Math.abs(rightEye.x - leftEye.x);

        const noseRatio =
          eyeWidth > 0
            ? (nose.x - Math.min(leftEye.x, rightEye.x)) / eyeWidth
            : 0.5;

        const headTurnedAway =
          noseRatio < 0.29 || noseRatio > 0.71;

        if (headTurnedAway) {
          if (!awaySinceRef.current) {
            awaySinceRef.current = Date.now();
          }

          if (Date.now() - awaySinceRef.current > 1800) {
            registerViolation(
              "Please keep your face directed toward the screen."
            );

            awaySinceRef.current = Date.now();
          }
        } else {
          awaySinceRef.current = null;
        }
      } catch (error) {
        console.warn("Face detection frame skipped:", error);
      }
    };

    const detectorId = window.setInterval(detect, 500);

    return () => window.clearInterval(detectorId);
  }, [cameraReady, isSubmitted, registerViolation, bookingId, verificationStatus]);

  // Warn when candidate changes to another browser tab/window.
  useEffect(() => {
    if (bookingId && verificationStatus !== "verified") return undefined;
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        registerViolation(
          "You switched away from the exam tab. Please stay on the exam screen."
        );
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () =>
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
  }, [registerViolation, bookingId, verificationStatus]);

  /* =====================================================
     TIMER
  ===================================================== */

  useEffect(() => {
    if (isSubmitted || (bookingId && verificationStatus !== "verified")) return;

    const timer = window.setInterval(() => {
      setAttempt((previous) => ({
        ...previous,
        timeLeft: Math.max(0, previous.timeLeft - 1),
      }));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isSubmitted, bookingId, verificationStatus]);

  useEffect(() => {
    if (attempt.timeLeft === 600 && !isSubmitted && (!bookingId || verificationStatus === "verified")) {
      window.alert(
        "10 minutes remaining in your exam. Please manage your time."
      );
    }
  }, [attempt.timeLeft, isSubmitted, bookingId, verificationStatus]);

  useEffect(() => {
    if (attempt.timeLeft === 0 && !isSubmitted && (!bookingId || verificationStatus === "verified")) {
      submitTest();
    }
  }, [attempt.timeLeft, isSubmitted, submitTest, bookingId, verificationStatus]);

  /* =====================================================
     SAVE ATTEMPT IN BROWSER
  ===================================================== */

  useEffect(() => {
    if (!isSubmitted && (!bookingId || verificationStatus === "verified")) {
      localStorage.setItem(storageKey, JSON.stringify(attempt));
    }
  }, [attempt, isSubmitted, storageKey, bookingId, verificationStatus]);

  /* =====================================================
     KEYBOARD SHORTCUTS
  ===================================================== */

  useEffect(() => {
    if (bookingId && verificationStatus !== "verified") return undefined;
    const handleKeyDown = (event) => {
      if (
        isSubmitted ||
        submitDialogOpen ||
        instructionsOpen ||
        !currentQuestion
      ) {
        return;
      }

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }

      if (
        /^[1-4]$/.test(event.key) &&
        currentQuestion.type === "single"
      ) {
        selectOption(Number(event.key) - 1);
      }

      if (event.key === "ArrowRight") navigateByOffset(1);
      if (event.key === "ArrowLeft") navigateByOffset(-1);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  /* =====================================================
     FULL SCREEN
  ===================================================== */

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch (error) {
      console.warn("Fullscreen is not available.", error);
    }
  };
if (bookingId && verificationStatus !== "verified") return null;

  if (!currentQuestion) {
    return (
      <div className="mock-empty">
        No questions are available for this test.
      </div>
    );
  }

  /* =====================================================
     RESULT PAGE
  ===================================================== */

  if (isSubmitted && result) {
    return (
      <main className="mock-result-page">
        <section className="mock-result-card">
          <div className="mock-result-icon">✓</div>

          <p className="mock-eyebrow">EXAMPREP · TEST COMPLETED</p>

          <h1>Your test has been submitted</h1>

          <p className="mock-result-subtitle">
            {terminationReason ||
              "Your demo result is calculated from the sample questions."}
          </p>

          <div className="mock-score-block">
            <span>Your score</span>
            <strong>
              {result.score}
              <small> / {result.totalMarks}</small>
            </strong>
          </div>

          <div className="mock-result-grid">
            <div>
              <strong>{result.correct}</strong>
              <span>Correct</span>
            </div>
            <div>
              <strong>{result.incorrect}</strong>
              <span>Incorrect</span>
            </div>
            <div>
              <strong>{result.unanswered}</strong>
              <span>Unanswered</span>
            </div>
            <div>
              <strong>{result.accuracy}%</strong>
              <span>Accuracy</span>
            </div>
          </div>

          <button
            className="mock-primary-button"
            onClick={() => navigate("/student/results", { replace: true })}
          >
            View Results →
          </button>
        </section>
      </main>
    );
  }

  /* =====================================================
     MOCK TEST PAGE
  ===================================================== */

  return (
    <main className="mock-test-app">
      {/* HEADER */}
      <header className="mock-topbar">
        <div className="mock-brand">
          <div className="mock-brand-mark">E</div>
          <div>
            <strong>
              EXAM<span>PREP</span>
            </strong>
            <small>SMARTER PREPARATION</small>
          </div>
        </div>

        <div className="mock-test-heading">
          <span>{testConfig.exam} MOCK TEST</span>
          <strong>{testConfig.title}</strong>
        </div>

        <div className="mock-candidate">
          <div className="mock-avatar">
            {testConfig.candidateName
              .split(" ")
              .map((part) => part[0])
              .join("")}
          </div>
          <div>
            <strong>{testConfig.candidateName}</strong>
            <small>{testConfig.candidateId}</small>
          </div>
        </div>
      </header>

      {/* SUBJECTS AND TIMER */}
      <section className="mock-controlbar">
        <div className="mock-section-tabs">
          {sections.map((section) => {
            const count = section.questions.filter((question) =>
              isAnswered(attempt.answers[question.id])
            ).length;

            return (
              <button
                type="button"
                key={section.id}
                className={`mock-section-tab ${
                  attempt.currentSectionId === section.id ? "active" : ""
                }`}
                onClick={() => selectSection(section.id)}
              >
                <span>{section.shortName}</span>
                {section.name}
                <small>
                  {count}/{section.questions.length}
                </small>
              </button>
            );
          })}
        </div>

        <div className="mock-control-actions">
          <button
            className="mock-utility-button"
            type="button"
            onClick={() => setInstructionsOpen(true)}
          >
            ⓘ <span>Instructions</span>
          </button>

          <button
            className="mock-utility-button mock-fullscreen"
            type="button"
            onClick={toggleFullscreen}
          >
            ⛶ <span>Full screen</span>
          </button>

          <div className={`mock-timer ${timerWarning ? "warning" : ""}`}>
            <span className="mock-timer-dot" />
            <small>TIME LEFT</small>
            <strong>{formatTime(attempt.timeLeft)}</strong>
          </div>

          <button
            className="mock-submit-top"
            type="button"
            onClick={() => setSubmitDialogOpen(true)}
          >
            Submit test →
          </button>
        </div>
      </section>

      {/* PROGRESS */}
      <div className="mock-progress-row">
        <div>
          <span>Test progress</span>
          <strong>
            {answeredCount} of {questionCount} answered
          </strong>
        </div>

        <div className="mock-progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>

        <strong className="mock-progress-percent">{progress}%</strong>
      </div>

      {/* MAIN WORKSPACE */}
      <div
        className={`mock-workspace ${
          paletteOpen ? "palette-visible" : "palette-hidden"
        }`}
      >
        {/* QUESTION AREA */}
        <section className="mock-question-column">
          <div className="mock-question-toolbar">
            <div>
              <span className="mock-question-kicker">
                {currentQuestion.sectionName.toUpperCase()} · QUESTION{" "}
                {currentIndex + 1} OF {questionCount}
              </span>
              <h1>Question {currentQuestion.sectionQuestionNumber}</h1>
            </div>

            <div className="mock-question-meta">
              <span className="mock-type-pill">
                {currentQuestion.type === "multiple"
                  ? "Multiple correct"
                  : currentQuestion.type === "numerical"
                  ? "Numerical"
                  : "Single correct"}
              </span>
              <span className="mock-marks-positive">
                +{currentQuestion.marks}
              </span>
              <span className="mock-marks-negative">
                −{currentQuestion.negativeMarks || 0}
              </span>
            </div>
          </div>

          <article className="mock-question-card">
            <div className="mock-question-card-top">
              <span>Choose the correct answer</span>
              <span className="mock-live-save">
                <i />
                Answer saves automatically
              </span>
            </div>

            <div className="mock-question-content">
              <p className="mock-question-text">
                {currentQuestion.question}
              </p>

              {currentQuestion.image && (
                <img
                  className="mock-question-image"
                  src={currentQuestion.image}
                  alt="Question diagram"
                />
              )}

              {currentQuestion.type === "numerical" ? (
                <label className="mock-numerical-field">
                  <span>Enter your numerical answer</span>
                  <input
                    type="number"
                    value={attempt.answers[currentQuestion.id] ?? ""}
                    onChange={(event) => updateAnswer(event.target.value)}
                    placeholder="Enter answer"
                  />
                </label>
              ) : (
                <div className="mock-options-list">
                  {currentQuestion.options.map((option, index) => {
                    const answer = attempt.answers[currentQuestion.id];

                    const selected =
                      currentQuestion.type === "multiple"
                        ? Array.isArray(answer) && answer.includes(index)
                        : answer === index;

                    return (
                      <button
                        type="button"
                        key={`${currentQuestion.id}-${index}`}
                        className={`mock-option ${
                          selected ? "selected" : ""
                        }`}
                        onClick={() => selectOption(index)}
                        aria-pressed={selected}
                      >
                        <span className="mock-option-letter">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="mock-option-text">{option}</span>
                        <span className="mock-option-check">
                          {selected ? "✓" : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mock-question-footer">
              <span>Question ID: {currentQuestion.id}</span>
              <span>
                {currentQuestion.type === "multiple"
                  ? "Select all correct options"
                  : "Select one option"}
              </span>
            </div>
          </article>

          {/* QUESTION ACTIONS */}
          <div className="mock-action-panel">
            <div className="mock-action-left">
              <button
                type="button"
                className="mock-outline-button"
                onClick={clearResponse}
              >
                Clear response
              </button>

              <button
                type="button"
                className={`mock-review-button ${
                  attempt.review.includes(currentQuestion.id) ? "marked" : ""
                }`}
                onClick={toggleReview}
              >
                ⚑{" "}
                {attempt.review.includes(currentQuestion.id)
                  ? "Remove review mark"
                  : "Mark for review"}
              </button>
            </div>

            <div className="mock-action-right">
              <button
                type="button"
                className="mock-secondary-button"
                onClick={() => navigateByOffset(-1)}
                disabled={currentIndex === 0}
              >
                ← Previous
              </button>

              <button
                type="button"
                className="mock-primary-button"
                onClick={saveAndNext}
                disabled={currentIndex === questionCount - 1}
              >
                Save &amp; Next →
              </button>
            </div>
          </div>

          <div className="mock-review-next-row">
            <button type="button" onClick={markReviewAndNext}>
              Mark for Review &amp; Next ↗
            </button>
            <span>
              Keyboard shortcuts: 1–4 select options · ← → navigate
            </span>
          </div>
        </section>

        {/* RIGHT SIDEBAR */}
        <aside
          className={`mock-palette-column ${
            paletteOpen ? "open" : "closed"
          }`}
        >
          {/* LIVE CAMERA / PROCTORING CARD */}
          <div className="mock-palette-card mock-proctor-card">
            <div className="mock-panel-heading">
              <h2>Live proctoring</h2>
              <span
                className={
                  cameraReady ? "mock-camera-live" : "mock-camera-pending"
                }
              >
                {cameraReady ? "● LIVE" : cameraStatus.toUpperCase()}
              </span>
            </div>

            <video
              ref={videoRef}
              className="mock-camera-preview"
              muted
              playsInline
            />

            <div className="mock-proctor-status">
              <span>Warnings</span>
              <strong>{warningCount}/4</strong>
            </div>

            <p className="mock-proctor-hint">
              Keep one face visible and look toward the screen. The exam is
              submitted automatically after the fourth warning.
            </p>
          </div>

          {!cameraReady && (
            <button type="button" className="mock-outline-button" onClick={startCamera}>
              Enable camera proctoring
            </button>
          )}

          {/* QUICK OVERVIEW */}
          <div className="mock-palette-card">
            <div className="mock-panel-heading">
              <h2>Quick overview</h2>
              <span>{questionCount} questions</span>
            </div>

            <div className="mock-overview-visual">
              <div
                className="mock-overview-donut"
                style={{ "--answered-progress": `${progress}%` }}
              >
                <div>
                  <strong>{answeredCount}</strong>
                  <span>Answered</span>
                </div>
              </div>

              <div className="mock-overview-legend">
                <div className="mock-stat-item">
                  <i className="stat-dot stat-answered" />
                  <span>Answered</span>
                  <strong>{answeredCount - answeredReviewCount}</strong>
                </div>
                <div className="mock-stat-item">
                  <i className="stat-dot stat-not-answered" />
                  <span>Not answered</span>
                  <strong>{notAnsweredCount}</strong>
                </div>
                <div className="mock-stat-item">
                  <i className="stat-dot stat-review" />
                  <span>Marked for review</span>
                  <strong>{reviewOnlyCount}</strong>
                </div>
                <div className="mock-stat-item">
                  <i className="stat-dot stat-not-visited" />
                  <span>Not visited</span>
                  <strong>{notVisitedCount}</strong>
                </div>
              </div>
            </div>

            <div className="mock-stats-foot">
              <span>Answered &amp; marked for review</span>
              <strong>{answeredReviewCount}</strong>
            </div>
          </div>

          {/* QUESTION PALETTE */}
          <div className="mock-palette-card">
            <div className="mock-panel-heading">
              <h2>Question palette</h2>
              <span>All subjects</span>
            </div>

            <div className="mock-palette-legend">
              <span><i className="legend-answered" /> Answered</span>
              <span><i className="legend-not-answered" /> Not answered</span>
              <span><i className="legend-review" /> Review</span>
              <span><i className="legend-not-visited" /> Not visited</span>
            </div>

            <div className="mock-palette-grid">
              {questions.map((question, questionIndex) => {
                const status = getQuestionStatus(question.id, attempt);

                return (
                  <button
                    type="button"
                    key={question.id}
                    className={`mock-palette-number status-${status} ${
                      currentQuestion.id === question.id ? "current" : ""
                    }`}
                    onClick={() => navigateToQuestion(question)}
                    title={`${question.sectionName} · Question ${questionIndex + 1}`}
                    aria-label={`${question.sectionName}, question ${
                      questionIndex + 1
                    }: ${status}`}
                  >
                    {questionIndex + 1}
                    {status === "answered-review" && (
                      <i className="mock-palette-dot" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mock-palette-bottom">
              <span>{questionCount} questions in this test</span>
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
              >
                Hide panel ↑
              </button>
            </div>
          </div>
        </aside>

        {!paletteOpen && (
          <button
            type="button"
            className="mock-show-palette"
            onClick={() => setPaletteOpen(true)}
          >
            Show question palette ←
          </button>
        )}
      </div>

      {/* PROCTORING WARNING */}
      {proctorNotice && !isSubmitted && (
        <div className="mock-proctor-toast" role="alert">
          <strong>Proctoring warning {warningCount}/4</strong>
          <span>{proctorNotice}</span>
          <button
            type="button"
            onClick={() => setProctorNotice("")}
            aria-label="Dismiss warning"
          >
            ×
          </button>
        </div>
      )}

      {/* BOTTOM BAR */}
      <footer className="mock-bottom-bar">
        <div>
          <span className="mock-footer-status-dot" />
          Answers saved on this device
        </div>

        <div>
          <span>{answeredCount}/{questionCount} answered</span>
          <button
            type="button"
            onClick={() => setSubmitDialogOpen(true)}
          >
            Review &amp; submit test
          </button>
        </div>
      </footer>

      {/* SUBMIT CONFIRMATION */}
      {submitDialogOpen && (
        <div className="mock-modal-backdrop">
          <section className="mock-dialog">
            <button
              className="mock-dialog-close"
              type="button"
              onClick={() => setSubmitDialogOpen(false)}
            >
              ×
            </button>

            <div className="mock-dialog-icon">✓</div>
            <p className="mock-eyebrow">FINAL CHECK</p>
            <h2>Submit your test?</h2>
            <p className="mock-dialog-description">
              Please review your attempt summary before submitting.
              You cannot change answers after submission.
            </p>

            <div className="mock-submit-summary">
              <div>
                <strong>{answeredCount}</strong>
                <span>Answered</span>
              </div>
              <div>
                <strong>{notAnsweredCount}</strong>
                <span>Not answered</span>
              </div>
              <div>
                <strong>{notVisitedCount}</strong>
                <span>Not visited</span>
              </div>
              <div>
                <strong>{reviewOnlyCount}</strong>
                <span>Marked for review</span>
              </div>
            </div>

            <div className="mock-dialog-actions">
              <button
                type="button"
                className="mock-outline-button"
                onClick={() => setSubmitDialogOpen(false)}
              >
                Continue test
              </button>
              <button
                type="button"
                className="mock-primary-button mock-confirm-submit"
                onClick={() => submitTest()}
              >
                Confirm submission →
              </button>
            </div>
          </section>
        </div>
      )}

      {/* INSTRUCTIONS */}
      {instructionsOpen && (
        <div className="mock-modal-backdrop">
          <section className="mock-dialog mock-instructions-dialog">
            <button
              className="mock-dialog-close"
              type="button"
              onClick={() => setInstructionsOpen(false)}
            >
              ×
            </button>

            <p className="mock-eyebrow">BEFORE YOU START</p>
            <h2>Test instructions</h2>

            <ol>
              <li>Select a subject tab to move between sections.</li>
              <li>Select an option to record your answer.</li>
              <li>Use Mark for Review to flag questions.</li>
              <li>
                Green means answered, orange means visited but unanswered,
                purple means review, and grey means not visited.
              </li>
              <li>
                Correct answers receive positive marks. Incorrect answers
                receive negative marks as configured for each question.
              </li>
              <li>
                The test is automatically submitted when the timer reaches zero.
              </li>
              <li>
                Keep your face visible and look toward the screen. Sustained
                head turns generate warnings; the fourth proctoring warning submits the exam.
              </li>
              <li>
                Only one person may appear in the camera. Detecting more than
                four total proctoring warnings submit the exam.
              </li>
              <li>
                Camera permission must remain enabled. Switching away from the
                exam tab is recorded as a warning.
              </li>
            </ol>

            <button
              type="button"
              className="mock-primary-button"
              onClick={() => setInstructionsOpen(false)}
            >
              I understand →
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
