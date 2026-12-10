// src/screens/student/MockTestScreen.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AppState,
  Alert,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import type { ScrollViewInstance } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import QuestionPalette from "../../components/student/QuestionPalette";
import QuickStats from "../../components/student/QuickStats";
import FaceDetectorWebView from "../student/FaceDetectorWebView";
import type { FaceDetectorHandle } from "../student/FaceDetectorWebView";
import { mockQuestions } from "../../data/mockQuestions";
import {
  MockQuestion,
  QuestionState,
  QuestionStatus,
  Subject,
} from "../../types/mockTest";
import {
  Baseline,
  CONFIG as C,
  FaceSample,
  FACE_MODEL_URL,
  FrameQuality,
  IDENTITY_API_URL,
  LightingState,
  OBJECT_LABELS,
  OBJECT_MODEL_URL,
  MP_WASM_URL,
  PositionIssue,
  ProctorEvent,
  compactFaceSample,
  createTracker,
  detectObjects,
  getLightingState,
  getLookDirection,
  getPositionIssue,
  lightingMessage,
  loadImage,
  loadMediaPipe,
  lookAwayMessage,
  measureQuality,
  positionMessage,
  toBaseline,
  verifyIdentity,
  webFaceSample,
} from "../../theme/proctoring";
import { styles } from "../../theme/mockTestStyles";

const INITIAL_TIME = 60 * 60;
const STUDENT_NAME = "Aditya Ghogare";
const STUDENT_ID = "EXM202600184";

type TestResult = {
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number;
  totalMarks: number;
  accuracy: number;
};

type CameraStatus = "idle" | "requesting" | "checking" | "ready" | "error";
// "full"       -> camera + face monitoring
// "cameraOnly" -> camera preview works, face detector could not start
type FaceMode = "full" | "cameraOnly";
type ViolationKind = "multi" | "look" | "general";
type IdentityStatus = "skipped" | "pending" | "checking" | "ok" | "failed";
type PreAnalysis = {
  faces: number;
  lighting: LightingState;
  position: PositionIssue;
  goodStreak: number;
  frameOk: boolean;
};

const EMPTY_PRE: PreAnalysis = {
  faces: 0,
  lighting: "unknown",
  position: "ok",
  goodStreak: 0,
  frameOk: false,
};

const createInitialStates = (): Record<number, QuestionState> => {
  const states: Record<number, QuestionState> = {};
  mockQuestions.forEach((question, index) => {
    states[question.id] = {
      selectedAnswer: null,
      markedForReview: false,
      visited: index === 0,
    };
  });
  return states;
};

const calculateResult = (
  questions: MockQuestion[],
  states: Record<number, QuestionState>
): TestResult => {
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  let score = 0;

  questions.forEach((question) => {
    const answer = states[question.id]?.selectedAnswer;
    if (!answer) {
      unanswered++;
    } else if (answer === question.correctAnswer) {
      correct++;
      score += question.marks;
    } else {
      incorrect++;
      score -= question.negativeMarks;
    }
  });

  const totalMarks = questions.reduce((total, q) => total + q.marks, 0);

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

const formatTime = (seconds: number) => {
  const safeSeconds = Math.max(0, seconds);
  return [
    Math.floor(safeSeconds / 3600),
    Math.floor((safeSeconds % 3600) / 60),
    safeSeconds % 60,
  ]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

const getQuestionStatus = (
  question: MockQuestion,
  states: Record<number, QuestionState>
): QuestionStatus => {
  const state = states[question.id];
  if (!state?.visited) return "notVisited";
  if (state.selectedAnswer && state.markedForReview) return "answeredMarked";
  if (state.markedForReview) return "marked";
  if (state.selectedAnswer) return "answered";
  return "notAnswered";
};

export default function MockTestScreen() {
  const { width } = useWindowDimensions();
  const mainScrollRef = useRef<ScrollViewInstance>(null);
  const cameraRef = useRef<CameraView>(null);
  const webFaceLandmarkerRef = useRef<any>(null);
  const objectDetectorRef = useRef<any>(null);
  // native (iOS / Android): MediaPipe running in a hidden WebView
  const nativeDetectorRef = useRef<FaceDetectorHandle>(null);

  // proctoring refs
  const [tracker] = useState(createTracker);
  const baselineRef = useRef<Baseline>({ yaw: 0, pitch: 0, pitchRatio: 0 });
  const latestSampleRef = useRef<FaceSample | null>(null);
  const goodStreakRef = useRef(0);
  const lookLatchedRef = useRef(false);
  const prevDirRef = useRef<string | null>(null);
  const burstsRef = useRef<number[]>([]);
  const lastBurstFlagRef = useRef(0);
  const eventsRef = useRef<ProctorEvent[]>([]);
  const objectHitsRef = useRef<Record<string, number>>({});
  const objectFlagAtRef = useRef<Record<string, number>>({});
  const frameCounterRef = useRef(0);
  const failFramesRef = useRef(0);
  const initFailRef = useRef(0);
  const recoveringRef = useRef(false);
  const recoveryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warningCountRef = useRef(0);
  const lastViolationAtRef = useRef(0);
  const multiStrikesRef = useRef(0);
  const lookStrikesRef = useRef(0);
  const generalStrikesRef = useRef(0);
  const cameraReadyRef = useRef(false);
  const cameraFrameBusyRef = useRef(false);
  const cameraRequestIdRef = useRef(0);
  const appStateRef = useRef(AppState.currentState);
  const terminatingRef = useRef(false);
  const examStartedRef = useRef(false);

  const isSmallPhone = width < 560;
  const isMobile = width <= 780;
  const [cameraPermission, requestCameraPermission, getCameraPermission] =
    useCameraPermissions();
  const requestCameraPermissionRef = useRef(requestCameraPermission);
  requestCameraPermissionRef.current = requestCameraPermission;
  const getCameraPermissionRef = useRef(getCameraPermission);
  getCameraPermissionRef.current = getCameraPermission;

  const subjects = useMemo(
    () => Array.from(new Set(mockQuestions.map((question) => question.subject))),
    []
  );
  const initialSubject = subjects[0] ?? "Physics";

  const [selectedSubject, setSelectedSubject] = useState<Subject>(initialSubject);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questionStates, setQuestionStates] =
    useState<Record<number, QuestionState>>(createInitialStates);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [paletteOpen, setPaletteOpen] = useState(true);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [cameraMounted, setCameraMounted] = useState(false);
  const [cameraPreviewReady, setCameraPreviewReady] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("idle");
  const [cameraKey, setCameraKey] = useState(0);
  const [faceMode, setFaceMode] = useState<FaceMode>("full");
  const [examStarted, setExamStarted] = useState(false);
  const [preAnalysis, setPreAnalysis] = useState<PreAnalysis>(EMPTY_PRE);
  const [identityStatus, setIdentityStatus] = useState<IdentityStatus>(
    IDENTITY_API_URL ? "pending" : "skipped"
  );
  const [recovering, setRecovering] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [proctorSeverity, setProctorSeverity] = useState<"warning" | "danger">(
    "warning"
  );
  const [warningCount, setWarningCount] = useState(0);
  const [eventCount, setEventCount] = useState(0);
  const [proctorNotice, setProctorNotice] = useState("");
  const [terminationReason, setTerminationReason] = useState("");

  const sectionQuestions = useMemo(
    () => mockQuestions.filter((question) => question.subject === selectedSubject),
    [selectedSubject]
  );
  const currentQuestion = sectionQuestions[currentIndex];
  const globalIndex = currentQuestion
    ? mockQuestions.findIndex((question) => question.id === currentQuestion.id)
    : -1;

  const counts = useMemo(() => {
    return mockQuestions.reduce(
      (summary, question) => {
        const state = questionStates[question.id];
        if (!state?.visited) summary.notVisited++;
        else if (state.selectedAnswer && state.markedForReview) summary.answeredMarked++;
        else if (state.selectedAnswer) summary.answered++;
        else if (state.markedForReview) summary.marked++;
        else summary.notAnswered++;
        return summary;
      },
      { answered: 0, answeredMarked: 0, marked: 0, notAnswered: 0, notVisited: 0 }
    );
  }, [questionStates]);

  const questionStatuses = useMemo(
    () => mockQuestions.map((question) => getQuestionStatus(question, questionStates)),
    [questionStates]
  );
  const answeredCount = counts.answered + counts.answeredMarked;
  const progress = mockQuestions.length
    ? Math.round((answeredCount / mockQuestions.length) * 100)
    : 0;
  const reviewOnlyCount = counts.marked;
  const notAnsweredCount = counts.notAnswered;
  const timerWarning = timeLeft <= 600;
  const questionStatesRef = useRef(questionStates);
  questionStatesRef.current = questionStates;

  /* ---------------------------------------------------------------- */
  /* Submit / events / violations                                      */
  /* ---------------------------------------------------------------- */
  const submitTest = useCallback((reason = "") => {
    if (terminatingRef.current) return;
    terminatingRef.current = true;
    cameraReadyRef.current = false;
    if (recoveryTimerRef.current) clearTimeout(recoveryTimerRef.current);
    recoveringRef.current = false;
    setRecovering(false);
    setCameraReady(false);
    setCameraMounted(false);
    setResult(calculateResult(mockQuestions, questionStatesRef.current));
    setTerminationReason(reason);
    setSubmitted(true);
    setSubmitDialogOpen(false);
  }, []);

  // Every event is recorded (type, time, duration) for later review.
  const logEvent = useCallback(
    (type: string, message: string, extra: Partial<ProctorEvent> = {}) => {
      eventsRef.current.push({
        type,
        message,
        at: Date.now(),
        counted: false,
        ...extra,
      });
      setEventCount(eventsRef.current.length);
    },
    []
  );

  const registerViolation = useCallback(
    (
      message: string,
      options: {
        kind?: ViolationKind;
        type?: string;
        forceTerminate?: boolean;
        durationMs?: number;
      } = {}
    ) => {
      if (terminatingRef.current || !examStartedRef.current) return;

      const {
        kind = "general",
        type = "violation",
        forceTerminate = false,
        durationMs,
      } = options;
      const now = Date.now();
      if (!forceTerminate && now - lastViolationAtRef.current < 1500) return;
      lastViolationAtRef.current = now;

      const limit =
        kind === "multi"
          ? C.MULTI_PERSON_LIMIT
          : kind === "look"
            ? C.LOOK_AWAY_LIMIT
            : C.GENERAL_WARNING_LIMIT;
      const strikesRef =
        kind === "multi"
          ? multiStrikesRef
          : kind === "look"
            ? lookStrikesRef
            : generalStrikesRef;
      strikesRef.current += 1;
      const strikes = strikesRef.current;

      warningCountRef.current += 1;
      setWarningCount(warningCountRef.current);
      setProctorSeverity(kind === "multi" ? "danger" : "warning");

      const text = kind === "look" ? lookAwayMessage(strikes) : message;
      logEvent(type, text, { counted: true, durationMs });

      if (forceTerminate || strikes >= limit) {
        setProctorNotice(text);
        submitTest(
          forceTerminate
            ? `Exam ended: ${message}`
            : kind === "look"
              ? "Your examination has been automatically submitted due to repeated proctoring violations."
              : `Exam ended after ${limit} ${
                  kind === "multi"
                    ? "multiple-person detections"
                    : "proctoring warnings"
                }: ${message}`
        );
        return;
      }

      // look-away: warnings 1-3 are shown, the 4th event submits
      const shown = kind === "look" ? limit - 1 : limit;
      setProctorNotice(
        kind === "look"
          ? text
          : kind === "multi" && strikes === limit - 1
            ? `${text} Warning ${strikes} of ${shown} (FINAL). One more detection will close your exam.`
            : `${text} Warning ${strikes} of ${shown}.`
      );
    },
    [submitTest, logEvent]
  );

  /* ---------------------------------------------------------------- */
  /* Camera recovery                                                   */
  /* ---------------------------------------------------------------- */
  const endRecovery = useCallback(() => {
    if (!recoveringRef.current) return;
    recoveringRef.current = false;
    if (recoveryTimerRef.current) clearTimeout(recoveryTimerRef.current);
    failFramesRef.current = 0;
    setRecovering(false);
    logEvent("camera_recovered", "Camera reconnected");
    setProctorSeverity("warning");
    setProctorNotice(
      "Camera reconnected. Please keep it connected for the rest of the exam."
    );
  }, [logEvent]);

  const startRecovery = useCallback(() => {
    if (recoveringRef.current || terminatingRef.current || !examStartedRef.current)
      return;
    recoveringRef.current = true;
    setRecovering(true);
    logEvent("camera_disconnected", "Camera stream lost", { counted: true });
    recoveryTimerRef.current = setTimeout(() => {
      if (recoveringRef.current) {
        registerViolation(
          "Camera was disconnected and could not be recovered. The exam has been terminated.",
          { forceTerminate: true, type: "camera_disconnected" }
        );
      }
    }, C.RECOVERY_MS);
    setCameraKey((k) => k + 1);
  }, [logEvent, registerViolation]);

  const retryRecovery = () => {
    failFramesRef.current = 0;
    setCameraKey((k) => k + 1);
  };

  /* ---------------------------------------------------------------- */
  /* Camera start                                                      */
  /* ---------------------------------------------------------------- */
  const startCamera = useCallback(async () => {
    const requestId = ++cameraRequestIdRef.current;
    cameraReadyRef.current = false;
    initFailRef.current = 0;
    setCameraMounted(false);
    setCameraPreviewReady(false);
    setCameraReady(false);
    setCameraError("");
    setCameraStatus("requesting");
    setFaceMode("full");
    setPreAnalysis(EMPTY_PRE);
    goodStreakRef.current = 0;
    webFaceLandmarkerRef.current?.close?.();
    webFaceLandmarkerRef.current = null;
    objectDetectorRef.current?.close?.();
    objectDetectorRef.current = null;

    try {
      if (Platform.OS === "web") {
        if (
          typeof window === "undefined" ||
          !window.isSecureContext ||
          typeof navigator === "undefined" ||
          !navigator.mediaDevices?.getUserMedia
        ) {
          throw new Error(
            "Camera access requires HTTPS (or localhost) and a supported browser."
          );
        }
      }

      const permission = await requestCameraPermissionRef.current();
      if (requestId !== cameraRequestIdRef.current) return;
      if (!permission.granted) {
        setCameraStatus("error");
        setCameraError(
          Platform.OS === "web"
            ? "Camera permission was denied. Click the camera icon in the browser address bar, allow camera access, then retry."
            : "Camera permission was denied. Open Settings > Apps > this app > Permissions, enable Camera, then retry."
        );
        return;
      }

      setCameraStatus("checking");

      if (Platform.OS === "web") {
        if (!(await CameraView.isAvailableAsync())) {
          throw new Error("No camera was found. Connect a working camera, then retry.");
        }

        const mp = await loadMediaPipe();
        const vision = await mp.FilesetResolver.forVisionTasks(MP_WASM_URL);
        const landmarker = await mp.FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: "CPU" },
          runningMode: "IMAGE",
          numFaces: 4, // must be > 1 or a second person can never be seen
          outputFacialTransformationMatrixes: true, // head pose
          minFaceDetectionConfidence: 0.4,
          minFacePresenceConfidence: 0.4,
          minTrackingConfidence: 0.5,
        });
        if (requestId !== cameraRequestIdRef.current) {
          landmarker.close();
          return;
        }
        webFaceLandmarkerRef.current = landmarker;

        if (C.ENABLE_OBJECT_DETECTION) {
          try {
            const detector = await mp.ObjectDetector.createFromOptions(vision, {
              baseOptions: { modelAssetPath: OBJECT_MODEL_URL, delegate: "CPU" },
              runningMode: "IMAGE",
              scoreThreshold: 0.5,
              maxResults: 5,
              categoryAllowlist: Object.keys(OBJECT_LABELS),
            });
            if (requestId !== cameraRequestIdRef.current) {
              detector.close();
              return;
            }
            objectDetectorRef.current = detector;
          } catch (objectError) {
            console.warn("Object detection unavailable:", objectError);
          }
        }
      } else {
        // Native: wait for the hidden WebView to finish loading the face model.
        // Works in Expo Go and in development builds (needs internet once).
        const ready = (await nativeDetectorRef.current?.waitReady(45000)) ?? false;
        if (requestId !== cameraRequestIdRef.current) return;
        if (!ready) {
          console.warn("Face model did not load in the WebView. Using camera-only mode.");
        }
        setFaceMode(ready ? "full" : "cameraOnly");
      }

      if (requestId === cameraRequestIdRef.current) setCameraMounted(true);
    } catch (error) {
      if (requestId !== cameraRequestIdRef.current) return;
      const errorMessage =
        error instanceof Error ? error.message : "An unknown camera error occurred.";
      console.error("Proctoring camera setup failed:", error);
      setCameraStatus("error");
      setCameraError(`Camera or face detection failed: ${errorMessage}`);
    }
  }, []);

  /* ---------------------------------------------------------------- */
  /* Object (phone / notes / second device) flags - review only        */
  /* ---------------------------------------------------------------- */
  const handleObjects = useCallback(
    (found: string[]) => {
      if (!examStartedRef.current) return;
      const now = Date.now();
      Object.keys(OBJECT_LABELS).forEach((category) => {
        const hit = found.includes(category);
        objectHitsRef.current[category] = hit
          ? (objectHitsRef.current[category] ?? 0) + 1
          : 0;
        if (
          hit &&
          objectHitsRef.current[category] >= 2 &&
          now - (objectFlagAtRef.current[category] ?? 0) > 30000
        ) {
          objectFlagAtRef.current[category] = now;
          const label = OBJECT_LABELS[category];
          logEvent(`object_${category.replace(" ", "_")}`, `Possible ${label} visible`);
          setProctorSeverity("warning");
          setProctorNotice(
            `A possible ${label} was detected in the camera. This has been flagged for review.`
          );
        }
      });
    },
    [logEvent]
  );

  /* ---------------------------------------------------------------- */
  /* Per-frame evaluation                                              */
  /* ---------------------------------------------------------------- */
  const evaluateFrame = useCallback(
    (faces: FaceSample[], quality: FrameQuality | null) => {
      if (terminatingRef.current) return;
      const lighting: LightingState = quality ? getLightingState(quality) : "unknown";
      const face = faces.length === 1 ? faces[0] : undefined;

      // ---------- Before the exam: report status only ----------
      if (!examStartedRef.current) {
        latestSampleRef.current = face ?? null;
        const position = face?.box ? getPositionIssue(face.box) : "ok";
        const good =
          faces.length === 1 &&
          position === "ok" &&
          (lighting === "ok" || lighting === "unknown");
        goodStreakRef.current = good ? goodStreakRef.current + 1 : 0;
        const next: PreAnalysis = {
          faces: faces.length,
          lighting,
          position,
          goodStreak: Math.min(goodStreakRef.current, 5),
          frameOk: quality ? quality.width >= C.MIN_FRAME_WIDTH : true,
        };
        setPreAnalysis((prev) =>
          prev.faces === next.faces &&
          prev.lighting === next.lighting &&
          prev.position === next.position &&
          prev.goodStreak === next.goodStreak &&
          prev.frameOk === next.frameOk
            ? prev
            : next
        );
        return;
      }

      // ---------- During the exam ----------
      const covered = lighting === "covered";
      const poorLight = lighting === "low" || lighting === "high";

      // Camera covered / blocked
      if (tracker.check("covered", covered, C.COVERED_MS, 1000, 8000)) {
        registerViolation("Your camera appears to be covered or blocked. Please uncover it.", {
          type: "camera_covered",
          durationMs: C.COVERED_MS,
        });
      }
      if (covered) {
        ["multi", "noFace", "outside", "pos", "look", "lookReturn"].forEach((k) =>
          tracker.reset(k)
        );
        return;
      }

      // Poor lighting: warn, and do not punish "no face" caused by darkness
      if (tracker.check("light", poorLight, C.LOW_LIGHT_MS, 1500, 20000)) {
        logEvent("poor_lighting", lightingMessage[lighting]);
        setProctorSeverity("warning");
        setProctorNotice(`${lightingMessage[lighting]}. Please adjust your lighting.`);
      }

      const multiFire = tracker.check(
        "multi",
        faces.length > 1,
        C.MULTI_CONFIRM_MS,
        C.MULTI_GRACE_MS,
        C.MULTI_REARM_MS
      );
      const noFaceFire = tracker.check(
        "noFace",
        faces.length === 0 && !poorLight,
        C.NO_FACE_MS,
        C.NO_FACE_GRACE_MS,
        C.NO_FACE_REARM_MS
      );

      const issue: PositionIssue = face?.box ? getPositionIssue(face.box) : "ok";
      const outsideFire = tracker.check(
        "outside",
        !!face && issue === "outside",
        C.OUT_OF_FRAME_MS,
        800,
        8000
      );
      const posFire = tracker.check(
        "pos",
        !!face && issue !== "ok" && issue !== "outside",
        8000,
        1000,
        20000
      );

      // Head direction (left / right / up / down) - only with exactly one face
      const dir = face ? getLookDirection(face, baselineRef.current) : null;
      let lookFire = false;
      if (lookLatchedRef.current) {
        // after an event the student must look back normally before another counts
        if (tracker.check("lookReturn", !!face && dir === null, C.LOOK_RETURN_MS, 0)) {
          lookLatchedRef.current = false;
        }
        tracker.reset("look");
      } else {
        lookFire = tracker.check("look", !!dir, C.LOOK_AWAY_MS, C.LOOK_AWAY_GRACE_MS);
      }

      // Repeated orientation changes (flag only)
      if (dir && !prevDirRef.current) {
        const now = Date.now();
        burstsRef.current = burstsRef.current.filter((t) => now - t < 60000);
        burstsRef.current.push(now);
        if (burstsRef.current.length >= 6 && now - lastBurstFlagRef.current > 60000) {
          lastBurstFlagRef.current = now;
          logEvent(
            "repeated_head_movement",
            "Face orientation changed repeatedly within one minute"
          );
        }
      }
      prevDirRef.current = dir;

      if (multiFire) {
        registerViolation(
          "Multiple people detected in your examination area. Only the registered candidate is allowed. Please ensure nobody else is visible in the camera.",
          { kind: "multi", type: "multiple_faces", durationMs: C.MULTI_CONFIRM_MS }
        );
      } else if (noFaceFire) {
        registerViolation(
          "Your face is not visible. Please remain in the camera frame.",
          { type: "no_face", durationMs: C.NO_FACE_MS }
        );
      } else if (outsideFire) {
        registerViolation(
          "Part of your face is outside the camera frame or covered. Please uncover your face and move into the centre.",
          { type: "face_partial", durationMs: C.OUT_OF_FRAME_MS }
        );
      } else if (lookFire) {
        lookLatchedRef.current = true;
        registerViolation("Please look at your examination screen.", {
          kind: "look",
          type: `look_${dir ?? "away"}`,
          durationMs: C.LOOK_AWAY_MS,
        });
      } else if (posFire) {
        logEvent("camera_position", positionMessage[issue]);
        setProctorSeverity("warning");
        setProctorNotice(`${positionMessage[issue]}.`);
      }
    },
    [registerViolation, logEvent, tracker]
  );

  const handleCameraReady = useCallback(() => {
    setCameraPreviewReady(true);
    // camera-only mode has no detection loop to flip "ready"
    if (Platform.OS !== "web" && faceMode === "cameraOnly") {
      cameraReadyRef.current = true;
      setCameraReady(true);
      setCameraStatus("ready");
    }
  }, [faceMode]);

  const handleCameraMountError = useCallback(
    ({ message }: { message: string }) => {
      if (examStartedRef.current && cameraReadyRef.current) {
        startRecovery();
        return;
      }
      setCameraError(`Unable to start the camera: ${message}`);
      setCameraStatus("error");
      setCameraMounted(false);
    },
    [startRecovery]
  );

  /* ---------------------------------------------------------------- */
  /* Effects                                                           */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    return () => {
      cameraRequestIdRef.current++;
      webFaceLandmarkerRef.current?.close?.();
      webFaceLandmarkerRef.current = null;
      objectDetectorRef.current?.close?.();
      objectDetectorRef.current = null;
      if (recoveryTimerRef.current) clearTimeout(recoveryTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!submitted) return;
    webFaceLandmarkerRef.current?.close?.();
    webFaceLandmarkerRef.current = null;
    objectDetectorRef.current?.close?.();
    objectDetectorRef.current = null;
  }, [submitted]);

  // Detection loop
  useEffect(() => {
    if (!cameraMounted || !cameraPreviewReady || submitted) return;
    if (Platform.OS !== "web" && faceMode === "cameraOnly") return;

    let active = true;
    const detectFrame = async () => {
      if (
        !active ||
        cameraFrameBusyRef.current ||
        terminatingRef.current ||
        AppState.currentState !== "active"
      ) {
        return;
      }
      const camera = cameraRef.current;
      if (!camera) return;

      cameraFrameBusyRef.current = true;
      let pictureUri: string | null = null;
      let pictureCaptured = false;

      try {
        const picture = await camera.takePictureAsync({
          quality: 0.3,
          base64: true,
          skipProcessing: true,
          shutterSound: false, // no click sound on every captured frame
        });
        pictureUri = picture.uri;
        pictureCaptured = true;
        failFramesRef.current = 0;
        if (recoveringRef.current) endRecovery();

        let faces: FaceSample[];
        let quality: FrameQuality | null = null;

        if (Platform.OS === "web") {
          const landmarker = webFaceLandmarkerRef.current;
          if (!landmarker) throw new Error("The face-monitoring model is not ready.");

          const frameSource = picture.base64 || picture.uri;
          const source = frameSource.startsWith("data:")
            ? frameSource
            : `data:image/jpeg;base64,${frameSource}`;
          const image = await loadImage(source);
          try {
            const detection = landmarker.detect(image);
            faces = (detection.faceLandmarks ?? []).map(
              (landmarks: Array<{ x: number; y: number }>, i: number) =>
                webFaceSample(landmarks, detection.facialTransformationMatrixes?.[i])
            );
            quality = measureQuality(image, faces[0]?.box);

            frameCounterRef.current++;
            if (
              objectDetectorRef.current &&
              examStartedRef.current &&
              frameCounterRef.current % 6 === 0
            ) {
              try {
                handleObjects(detectObjects(objectDetectorRef.current, image));
              } catch (objectError) {
                console.warn("Object detection frame skipped:", objectError);
              }
            }
          } finally {
            image.src = "";
          }
        } else {
          const detector = nativeDetectorRef.current;
          if (!detector) throw new Error("The face detector is not ready.");
          if (!picture.base64) throw new Error("The camera frame has no image data.");

          const out = await detector.detect(picture.base64);
          faces = out.faces.map(compactFaceSample);
          quality = out.quality;
        }

        if (!active || terminatingRef.current) return;

        initFailRef.current = 0;
        cameraReadyRef.current = true;
        setCameraReady(true);
        setCameraStatus("ready");
        evaluateFrame(faces, quality);
      } catch (error) {
        if (!active || terminatingRef.current) return;

        if (!cameraReadyRef.current) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          initFailRef.current += 1;
          console.warn(
            `Initial proctoring frame failed (${initFailRef.current}):`,
            errorMessage
          );

          // tolerate a few slow / failed first frames before giving up
          if (initFailRef.current >= 4) {
            if (Platform.OS !== "web" && pictureCaptured) {
              // camera works but the detector failed -> camera-only (blocked if required)
              setFaceMode("cameraOnly");
              cameraReadyRef.current = true;
              setCameraReady(true);
              setCameraStatus("ready");
            } else {
              setCameraStatus("error");
              setCameraError(`Camera frame or face detection failed: ${errorMessage}`);
              setCameraMounted(false);
            }
          }
        } else if (!pictureCaptured && AppState.currentState === "active") {
          // capture failed: tolerate a few, then start the recovery flow
          failFramesRef.current += 1;
          if (
            examStartedRef.current &&
            failFramesRef.current >= C.CAMERA_LOST_FRAMES
          ) {
            startRecovery();
          }
        } else {
          console.warn("Face detection frame skipped:", error);
        }
      } finally {
        if (pictureUri && Platform.OS !== "web") {
          try {
            const { File } = await import("expo-file-system");
            new File(pictureUri).delete();
          } catch (error) {
            console.warn("Temporary proctoring frame could not be deleted:", error);
          }
        }
        cameraFrameBusyRef.current = false;
      }
    };

    void detectFrame();
    const detectorId = setInterval(() => void detectFrame(), C.FRAME_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(detectorId);
    };
  }, [
    cameraMounted,
    cameraPreviewReady,
    endRecovery,
    evaluateFrame,
    faceMode,
    handleObjects,
    startRecovery,
    submitted,
  ]);

  // App switched away + permission re-check when returning
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      const wasActive = appStateRef.current === "active";
      appStateRef.current = nextState;

      if (wasActive && nextState !== "active" && examStartedRef.current && !terminatingRef.current) {
        registerViolation(
          "You switched away from the exam screen. Please stay on the exam screen.",
          { type: "app_background" }
        );
      }

      if (nextState === "active" && examStartedRef.current && !terminatingRef.current) {
        void (async () => {
          try {
            const permission = await getCameraPermissionRef.current();
            if (permission && !permission.granted) {
              registerViolation(
                "Camera permission was revoked. The exam has been terminated.",
                { forceTerminate: true, type: "permission_revoked" }
              );
            }
          } catch {
            /* ignore */
          }
        })();
      }
    });
    return () => subscription.remove();
  }, [registerViolation]);

  // Camera permission revoked during the exam
  useEffect(() => {
    if (examStarted && cameraPermission && !cameraPermission.granted) {
      registerViolation("Camera permission was revoked. The exam has been terminated.", {
        forceTerminate: true,
        type: "permission_revoked",
      });
    }
  }, [cameraPermission, examStarted, registerViolation]);

  useEffect(() => {
    if (!proctorNotice) return;
    const id = setTimeout(() => setProctorNotice(""), 10000);
    return () => clearTimeout(id);
  }, [proctorNotice]);

  // Timer runs only after the exam has started and the camera is live.
  useEffect(() => {
    if (submitted || !cameraReady || !examStarted) return;
    const timer = setInterval(() => {
      setTimeLeft((previous) => Math.max(0, previous - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, cameraReady, examStarted]);

  useEffect(() => {
    if (timeLeft === 600 && !submitted) {
      Alert.alert(
        "10 minutes remaining",
        "Please manage your time and complete the remaining questions."
      );
    }
  }, [timeLeft, submitted]);

  useEffect(() => {
    if (timeLeft === 0 && !submitted) submitTest();
  }, [timeLeft, submitted, submitTest]);

  /* ---------------------------------------------------------------- */
  /* Navigation helpers                                                */
  /* ---------------------------------------------------------------- */
  const markVisited = (question: MockQuestion) => {
    setQuestionStates((previous) => ({
      ...previous,
      [question.id]: { ...previous[question.id], visited: true },
    }));
  };

  const navigateToQuestion = (question: MockQuestion) => {
    const nextSectionQuestions = mockQuestions.filter(
      (item) => item.subject === question.subject
    );
    const nextIndex = nextSectionQuestions.findIndex((item) => item.id === question.id);
    if (nextIndex < 0) return;
    setSelectedSubject(question.subject);
    setCurrentIndex(nextIndex);
    markVisited(question);
  };

  const selectPaletteQuestion = (question: MockQuestion) => {
    navigateToQuestion(question);
    if (isMobile) mainScrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const selectPaletteIndex = (index: number) => {
    const question = mockQuestions[index];
    if (question) selectPaletteQuestion(question);
  };

  const hidePalette = () => {
    setPaletteOpen(false);
    if (isMobile) mainScrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const navigateByOffset = (offset: number) => {
    const nextQuestion = mockQuestions[globalIndex + offset];
    if (nextQuestion) navigateToQuestion(nextQuestion);
  };

  const selectSubject = (subject: Subject) => {
    const questions = mockQuestions.filter((question) => question.subject === subject);
    const firstVisited = questions.findIndex(
      (question) => questionStates[question.id]?.visited
    );
    setSelectedSubject(subject);
    setCurrentIndex(firstVisited >= 0 ? firstVisited : 0);
    if (questions[0]) {
      markVisited(firstVisited >= 0 ? questions[firstVisited] : questions[0]);
    }
  };

  const updateCurrentState = (updates: Partial<QuestionState>) => {
    if (!currentQuestion) return;
    setQuestionStates((previous) => ({
      ...previous,
      [currentQuestion.id]: {
        ...previous[currentQuestion.id],
        ...updates,
        visited: true,
      },
    }));
  };

  const clearResponse = () => updateCurrentState({ selectedAnswer: null });

  const openCameraSettings = useCallback(async () => {
    try {
      await Linking.openSettings();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to open app settings.";
      Alert.alert("Unable to open settings", message);
    }
  }, []);

  const toggleReview = () => {
    if (!currentQuestion) return;
    updateCurrentState({
      markedForReview: !questionStates[currentQuestion.id]?.markedForReview,
    });
  };

  const runIdentityCheck = async () => {
    const camera = cameraRef.current;
    if (!camera) return;
    setIdentityStatus("checking");
    try {
      const picture = await camera.takePictureAsync({
        quality: 0.6,
        base64: true,
        skipProcessing: true,
        shutterSound: false, // no click sound for the identity photo
      });
      const outcome = await verifyIdentity(STUDENT_ID, picture.base64 ?? "");
      setIdentityStatus(
        outcome.status === "ok" ? "ok" : outcome.status === "skipped" ? "skipped" : "failed"
      );
    } catch {
      setIdentityStatus("failed");
    }
  };

  // Hidden face detector (native only). The fixed key keeps the same WebView
  // alive when the screen changes from the pre-exam checks to the exam, so the
  // face model does not have to reload.
  const detectorHost =
    Platform.OS !== "web" ? (
      <FaceDetectorWebView key="face-detector" ref={nativeDetectorRef} />
    ) : null;

  /* ---------------------------------------------------------------- */
  /* Early returns                                                     */
  /* ---------------------------------------------------------------- */
  if (!currentQuestion) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No questions are available for this test.</Text>
      </View>
    );
  }

  if (submitted && result) {
    return (
      <View style={styles.resultPage}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.resultCard}>
          <View style={styles.resultIcon}>
            <Text style={styles.resultIconText}>✓</Text>
          </View>
          <Text style={styles.resultEyebrow}>EXAMPREP · TEST COMPLETED</Text>
          <Text style={styles.resultTitle}>Your test has been submitted</Text>
          <Text style={styles.resultSubtitle}>
            {terminationReason ||
              "Your result is calculated from the questions in this mock test."}
          </Text>

          <View style={styles.scoreBlock}>
            <Text style={styles.scoreLabel}>Your score</Text>
            <Text style={styles.scoreValue}>
              {result.score}
              <Text style={styles.scoreTotal}> / {result.totalMarks}</Text>
            </Text>
          </View>

          <View style={styles.resultGrid}>
            {[
              { label: "Correct", value: result.correct },
              { label: "Incorrect", value: result.incorrect },
              { label: "Unanswered", value: result.unanswered },
              { label: "Accuracy", value: `${result.accuracy}%` },
            ].map((item) => (
              <View key={item.label} style={styles.resultMetric}>
                <Text style={styles.resultMetricValue}>{item.value}</Text>
                <Text style={styles.resultMetricLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.resultFootnote}>
            Proctoring: {warningCount} warning{warningCount === 1 ? "" : "s"},{" "}
            {eventCount} event{eventCount === 1 ? "" : "s"} recorded for review.
          </Text>
          <Text style={styles.resultFootnote}>
            You can leave this screen using your device's back button.
          </Text>
        </View>
      </View>
    );
  }

  /* ---------------------------------------------------------------- */
  /* Pre-exam checks                                                   */
  /* ---------------------------------------------------------------- */
  const faceMonitoring = faceMode === "full";
  const pa = preAnalysis;

  const permissionOk = cameraMounted || cameraReady;
  const busy = cameraStatus === "requesting" || cameraStatus === "checking";
  const lightingOk = pa.lighting === "ok" || pa.lighting === "unknown";
  const identityOk = identityStatus === "ok" || identityStatus === "skipped";
  const faceReady =
    !faceMonitoring ||
    (pa.faces === 1 &&
      pa.goodStreak >= 2 &&
      pa.frameOk &&
      pa.position === "ok" &&
      lightingOk);
  const monitoringBlocked = C.REQUIRE_FACE_MONITORING && !faceMonitoring;
  const canStart =
    cameraReady && agreed && faceReady && identityOk && !monitoringBlocked;

  const startExam = () => {
    if (!canStart) return;
    tracker.reset();
    baselineRef.current = toBaseline(latestSampleRef.current); // calibrate "looking at screen"
    lookLatchedRef.current = false;
    prevDirRef.current = null;
    burstsRef.current = [];
    failFramesRef.current = 0;
    lastViolationAtRef.current = 0;
    multiStrikesRef.current = 0;
    lookStrikesRef.current = 0;
    generalStrikesRef.current = 0;
    warningCountRef.current = 0;
    setWarningCount(0);
    examStartedRef.current = true;
    // The exam screen mounts its own camera view; wait for it to be ready.
    setCameraPreviewReady(false);
    setExamStarted(true);
  };

  if (!examStarted) {
    const faceLabel = !cameraReady
      ? "Exactly one clear face visible"
      : pa.faces === 0
        ? "No face detected - look at the camera"
        : pa.faces > 1
          ? "More than one person detected - only you should be in frame"
          : "Exactly one clear face visible";

    type Check = { label: string; state: "ok" | "bad" | "wait" | "warn" };
    const checks: Check[] = [
      {
        label: "Camera permission allowed",
        state: permissionOk ? "ok" : cameraStatus === "error" ? "bad" : "wait",
      },
      {
        label: "Camera stream is working",
        state: cameraReady ? "ok" : cameraStatus === "error" ? "bad" : "wait",
      },
    ];

    if (faceMonitoring) {
      checks.push(
        {
          label: pa.frameOk
            ? "Test frame captured - face detection is running"
            : "Capturing a test frame (resolution / quality)...",
          state: !cameraReady ? "wait" : pa.frameOk ? "ok" : "bad",
        },
        {
          label: faceLabel,
          state: !cameraReady ? "wait" : pa.faces === 1 ? "ok" : "bad",
        },
        {
          label:
            pa.lighting === "unknown" ? "Lighting is sufficient" : lightingMessage[pa.lighting],
          state:
            !cameraReady || pa.lighting === "unknown"
              ? "wait"
              : pa.lighting === "ok"
                ? "ok"
                : "bad",
        },
        {
          label:
            pa.faces === 1 ? positionMessage[pa.position] : "Face centered, not too close or far",
          state: !cameraReady || pa.faces !== 1 ? "wait" : pa.position === "ok" ? "ok" : "bad",
        }
      );
    } else {
      checks.push({
        label:
          "Face monitoring could not start. Check your internet connection (the face model downloads on first use), then tap Retry face monitoring.",
        state: C.REQUIRE_FACE_MONITORING ? "bad" : "warn",
      });
    }

    checks.push({
      label:
        identityStatus === "skipped"
          ? "Identity verification is not configured (needs a face-matching service)."
          : identityStatus === "ok"
            ? "Identity verified"
            : identityStatus === "failed"
              ? "Identity could not be verified - retry in good light"
              : identityStatus === "checking"
                ? "Verifying identity..."
                : "Identity verification required",
      state:
        identityStatus === "skipped"
          ? "warn"
          : identityStatus === "ok"
            ? "ok"
            : identityStatus === "failed"
              ? "bad"
              : "wait",
    });
    const checkMark = { ok: "\u2713", bad: "\u2715", wait: "\u2026", warn: "!" };

    let hint = "";
    if (monitoringBlocked) {
      hint = "Face monitoring is required. Tap Retry face monitoring above.";
    } else if (faceMonitoring && !faceReady) {
      hint =
        pa.faces === 0
          ? "Make sure your face is visible."
          : pa.faces > 1
            ? "Ask everyone else to leave the camera view."
            : !lightingOk
              ? `${lightingMessage[pa.lighting]}.`
              : pa.position !== "ok"
                ? `${positionMessage[pa.position]}.`
                : "Hold still for a moment...";
    } else if (!identityOk) {
      hint = "Complete identity verification to continue.";
    } else if (!agreed) {
      hint = "Tick the agreement to continue.";
    }

    const rules = [
      "Camera access must stay allowed for the whole exam. Revoking it ends the exam.",
      `Only you may be visible. If another person stays in the camera for ${C.MULTI_CONFIRM_MS / 1000} seconds you get a warning. After ${C.MULTI_PERSON_LIMIT - 1} warnings, the ${C.MULTI_PERSON_LIMIT}rd (final) detection closes the exam automatically.`,
      `Stay in the centre of the frame with your face uncovered and well lit. If your face is missing for ${C.NO_FACE_MS / 1000} seconds, covered, or the camera is blocked, you get a warning. ${C.GENERAL_WARNING_LIMIT} such warnings end the exam.`,
      `Look at the screen. Turning your head left, right, up or down for about ${C.LOOK_AWAY_MS / 1000} seconds is a look-away event: warnings 1 to 3, and the 4th event submits your exam.`,
      "If the camera disconnects you get 30 seconds to reconnect; otherwise the exam ends.",
      "Visible phones, notes or a second device may be flagged for review.",
      "The timer starts only after you press Start exam.",
    ];

    return (
      <View style={styles.preRoot}>
        {detectorHost}
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.preScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.preCard}>
            <Text style={styles.dialogEyebrow}>SECURE EXAM CHECK</Text>
            <Text style={styles.dialogTitle}>Before you start</Text>
            <Text style={styles.dialogDescription}>
              This exam is proctored with your camera. Please allow camera access and
              make sure only you are in front of the screen.
            </Text>

            <View style={styles.preRules}>
              {rules.map((rule) => (
                <View key={rule} style={styles.preRuleRow}>
                  <Text style={styles.instructionNumber}>{"\u2022"}</Text>
                  <Text style={styles.preRuleText}>{rule}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.preStepTitle}>Step 1: Allow camera access</Text>
            <View style={styles.preCameraBox}>
              {cameraMounted ? (
                <CameraView
                  key={cameraKey}
                  ref={cameraRef}
                  style={styles.preCameraView}
                  facing="front"
                  mirror
                  mode="picture"
                  animateShutter={false}
                  onCameraReady={handleCameraReady}
                  onMountError={handleCameraMountError}
                />
              ) : (
                <Text style={styles.preCameraHint}>
                  {busy
                    ? "Requesting camera permission and loading face monitoring..."
                    : cameraStatus === "error"
                      ? "Camera is not available."
                      : "Your camera preview will appear here after you allow access."}
                </Text>
              )}
            </View>

            {cameraStatus === "error" && cameraError.length > 0 && (
              <Text style={[styles.dialogDescription, styles.preErrorText]}>{cameraError}</Text>
            )}

            {cameraStatus !== "idle" && (
              <View style={styles.preChecks}>
                {checks.map((check) => (
                  <View key={check.label} style={styles.preCheckRow}>
                    <Text
                      style={[
                        styles.preCheckIcon,
                        check.state === "ok" && styles.preCheckOk,
                        check.state === "bad" && styles.preCheckBad,
                        check.state === "wait" && styles.preCheckWait,
                        check.state === "warn" && styles.preCheckWarn,
                      ]}
                    >
                      {checkMark[check.state]}
                    </Text>
                    <Text style={styles.preCheckText}>{check.label}</Text>
                  </View>
                ))}
              </View>
            )}

            {cameraStatus === "idle" && (
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.preButton}
                onPress={() => void startCamera()}
              >
                <Text style={styles.primaryButtonText}>Allow camera access</Text>
              </TouchableOpacity>
            )}

            {cameraStatus === "error" && (
              <>
                {Platform.OS !== "web" && cameraError.includes("Camera permission was denied") && (
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.preButton}
                    onPress={() => void openCameraSettings()}
                  >
                    <Text style={styles.primaryButtonText}>Open app settings</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.preButton}
                  onPress={() => void startCamera()}
                >
                  <Text style={styles.primaryButtonText}>Retry camera access</Text>
                </TouchableOpacity>
              </>
            )}

            {cameraReady && monitoringBlocked && (
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.preButton}
                onPress={() => void startCamera()}
              >
                <Text style={styles.primaryButtonText}>Retry face monitoring</Text>
              </TouchableOpacity>
            )}

            {cameraReady && (
              <>
                {IDENTITY_API_URL.length > 0 &&
                  faceMonitoring &&
                  pa.goodStreak >= 2 &&
                  identityStatus !== "ok" &&
                  identityStatus !== "checking" && (
                    <TouchableOpacity
                      accessibilityRole="button"
                      style={styles.preButton}
                      onPress={() => void runIdentityCheck()}
                    >
                      <Text style={styles.primaryButtonText}>Verify identity</Text>
                    </TouchableOpacity>
                  )}

                <TouchableOpacity
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: agreed }}
                  style={styles.preAgreeRow}
                  onPress={() => setAgreed((value) => !value)}
                >
                  <View style={[styles.preAgreeBox, agreed && styles.preAgreeBoxOn]}>
                    {agreed && <Text style={styles.optionCheckText}>{"\u2713"}</Text>}
                  </View>
                  <Text style={styles.preAgreeText}>
                    I have read the rules and agree to be monitored by my camera during
                    this exam.
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  accessibilityRole="button"
                  disabled={!canStart}
                  style={[styles.preButton, !canStart && styles.preButtonDisabled]}
                  onPress={startExam}
                >
                  <Text style={styles.primaryButtonText}>Start exam {"\u2192"}</Text>
                </TouchableOpacity>
                {!canStart && hint.length > 0 && <Text style={styles.preHint}>{hint}</Text>}
              </>
            )}

            <Text style={[styles.cameraPrivacy, styles.preHint]}>
              {IDENTITY_API_URL
                ? "Camera frames are analyzed on this device. Temporary frames are deleted after each check. One frame is sent to the identity-verification service when you press Verify identity."
                : "Camera frames are analyzed on this device. Temporary frames are deleted after each check and are not uploaded."}
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  /* ---------------------------------------------------------------- */
  /* Exam screen                                                       */
  /* ---------------------------------------------------------------- */
  const currentState = questionStates[currentQuestion.id];
  const cameraOnlyMode = Platform.OS !== "web" && faceMode === "cameraOnly";

  return (
    <View style={styles.root}>
      {detectorHost}
      <StatusBar barStyle="light-content" />

      <View style={[styles.topbar, isSmallPhone && styles.topbarSmall]}>
        <View style={[styles.brand, isSmallPhone && styles.brandSmall]}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>E</Text>
          </View>
          <View>
            <Text style={styles.brandName}>
              EXAM<Text style={styles.brandAccent}>PREP</Text>
            </Text>
            <Text style={styles.brandSubtitle}>SMARTER PREPARATION</Text>
          </View>
        </View>

        {!isSmallPhone && (
          <View style={styles.testHeading}>
            <Text style={styles.testEyebrow}>JEE MAIN MOCK TEST</Text>
            <Text style={styles.testTitle} numberOfLines={1}>
              JEE Main - Full Length Practice Test
            </Text>
          </View>
        )}

        <View style={[styles.candidateGroup, isSmallPhone && styles.candidateGroupSmall]}>
          <View style={[styles.candidate, isSmallPhone && styles.candidateSmall]}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>AG</Text>
            </View>
            {!isSmallPhone && (
              <View>
                <Text style={styles.candidateName} numberOfLines={1}>
                  {STUDENT_NAME}
                </Text>
                <Text style={styles.candidateId}>{STUDENT_ID}</Text>
              </View>
            )}
          </View>

          <View style={[styles.cameraCard, isSmallPhone && styles.cameraCardSmall]}>
            <View style={[styles.cameraFrame, isSmallPhone && styles.cameraFrameSmall]}>
              {cameraMounted && !submitted ? (
                <CameraView
                  key={cameraKey}
                  ref={cameraRef}
                  style={styles.cameraPreview}
                  facing="front"
                  mirror
                  mode="picture"
                  animateShutter={false}
                  onCameraReady={handleCameraReady}
                  onMountError={handleCameraMountError}
                />
              ) : (
                <View style={styles.cameraPlaceholder}>
                  <Text style={styles.cameraPlaceholderText}>CAM</Text>
                </View>
              )}
              <View
                style={[
                  styles.cameraStatusBadge,
                  cameraReady && !recovering && styles.cameraStatusLive,
                  (cameraStatus === "error" || recovering) && styles.cameraStatusError,
                ]}
              >
                <View
                  style={[
                    styles.cameraStatusDot,
                    cameraReady && !recovering && styles.cameraStatusDotLive,
                    (cameraStatus === "error" || recovering) && styles.cameraStatusDotError,
                  ]}
                />
                <Text style={styles.cameraStatusText}>
                  {recovering
                    ? "LOST"
                    : cameraReady
                      ? "LIVE"
                      : cameraStatus === "error"
                        ? "ERROR"
                        : "CHECK"}
                </Text>
              </View>
            </View>
            <Text style={styles.cameraWarnings}>
              {cameraOnlyMode
                ? "Camera only"
                : `${warningCount} warning${warningCount === 1 ? "" : "s"}`}
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.controlbar, !isMobile && styles.controlbarWide]}>
        <ScrollView
          horizontal
          style={!isMobile ? styles.subjectScrollWide : undefined}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subjectTabs}
        >
          {subjects.map((subject) => {
            const questions = mockQuestions.filter((question) => question.subject === subject);
            const count = questions.filter(
              (question) => questionStates[question.id]?.selectedAnswer
            ).length;
            const active = selectedSubject === subject;
            const shortName =
              subject === "Physics" ? "PHY" : subject === "Chemistry" ? "CHE" : "MATH";

            return (
              <TouchableOpacity
                key={subject}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => selectSubject(subject)}
                style={[styles.subjectTab, active && styles.subjectTabActive]}
              >
                <Text style={[styles.subjectShort, active && styles.subjectShortActive]}>
                  {shortName}
                </Text>
                <Text style={[styles.subjectName, active && styles.subjectNameActive]}>
                  {subject}
                </Text>
                <Text style={[styles.subjectCount, active && styles.subjectCountActive]}>
                  {count}/{questions.length}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.controlActions}>
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.utilityButton}
            onPress={() => setInstructionsOpen(true)}
          >
            <Text style={styles.utilityText}>ⓘ Instructions</Text>
          </TouchableOpacity>

          <View style={[styles.timer, timerWarning && styles.timerWarning]}>
            <View style={[styles.timerDot, timerWarning && styles.timerDotWarning]} />
            <View>
              <Text style={styles.timerLabel}>TIME LEFT</Text>
              <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
            </View>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            style={styles.submitTop}
            onPress={() => setSubmitDialogOpen(true)}
          >
            <Text style={styles.submitTopText}>Submit test →</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.progressRow, isMobile && styles.progressRowMobile]}>
        <View style={[styles.progressLabels, isMobile && styles.progressLabelsMobile]}>
          <Text style={styles.progressLabel}>Test progress</Text>
          <Text style={styles.progressValue}>
            {answeredCount} of {mockQuestions.length} answered
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressPercent}>{progress}%</Text>
      </View>

      <ScrollView
        ref={mainScrollRef}
        style={styles.mainScroll}
        contentContainerStyle={[
          styles.workspace,
          isMobile && styles.mobileWorkspace,
          !paletteOpen && styles.paletteHiddenWorkspace,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.questionColumn,
            isMobile ? styles.mobileQuestionColumn : styles.wideQuestionColumn,
          ]}
        >
          <View style={styles.questionToolbar}>
            <View style={styles.questionToolbarText}>
              <Text style={styles.questionKicker}>
                {selectedSubject.toUpperCase()} · QUESTION {globalIndex + 1} OF{" "}
                {mockQuestions.length}
              </Text>
              <Text style={styles.questionTitle}>Question {currentIndex + 1}</Text>
            </View>
            <View style={styles.questionMeta}>
              <Text style={styles.typePill}>Single correct</Text>
              <Text style={styles.marksPositive}>+{currentQuestion.marks}</Text>
              <Text style={styles.marksNegative}>−{currentQuestion.negativeMarks}</Text>
            </View>
          </View>

          <View style={styles.questionCard}>
            <View style={styles.questionCardTop}>
              <Text style={styles.cardInstruction}>Choose the correct answer</Text>
              <View style={styles.liveSave}>
                <View style={styles.liveSaveDot} />
                <Text style={styles.liveSaveText}>Answer saves automatically</Text>
              </View>
            </View>

            <View style={styles.questionContent}>
              <Text style={styles.questionText}>{currentQuestion.question}</Text>
              <View style={[styles.optionsList, !isMobile && styles.optionsGrid]}>
                {currentQuestion.options.map((option) => {
                  const selected = currentState?.selectedAnswer === option.id;
                  return (
                    <TouchableOpacity
                      key={option.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => updateCurrentState({ selectedAnswer: option.id })}
                      style={[
                        styles.option,
                        !isMobile && styles.optionWide,
                        selected && styles.optionSelected,
                      ]}
                    >
                      <View style={[styles.optionLetter, selected && styles.optionLetterSelected]}>
                        <Text
                          style={[
                            styles.optionLetterText,
                            selected && styles.optionLetterTextSelected,
                          ]}
                        >
                          {option.id}
                        </Text>
                      </View>
                      <Text style={styles.optionText}>{option.text}</Text>
                      <View style={[styles.optionCheck, selected && styles.optionCheckSelected]}>
                        {selected && <Text style={styles.optionCheckText}>✓</Text>}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.questionFooter}>
              <Text style={styles.questionFooterText}>Question ID: {currentQuestion.id}</Text>
              <Text style={styles.questionFooterText}>Select one option</Text>
            </View>
          </View>

          <View style={[styles.actionPanel, isSmallPhone && styles.actionPanelMobile]}>
            <View style={styles.actionGroup}>
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.outlineButton}
                onPress={clearResponse}
              >
                <Text style={styles.outlineButtonText}>Clear response</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                style={[
                  styles.reviewButton,
                  currentState?.markedForReview && styles.reviewButtonActive,
                ]}
                onPress={toggleReview}
              >
                <Text
                  style={[
                    styles.reviewButtonText,
                    currentState?.markedForReview && styles.reviewButtonTextActive,
                  ]}
                >
                  ⚑ {currentState?.markedForReview ? "Remove review mark" : "Mark for review"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.actionGroup}>
              <TouchableOpacity
                accessibilityRole="button"
                disabled={globalIndex === 0}
                style={[styles.outlineButton, globalIndex === 0 && styles.disabledButton]}
                onPress={() => navigateByOffset(-1)}
              >
                <Text style={styles.outlineButtonText}>← Previous</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                disabled={globalIndex === mockQuestions.length - 1}
                style={[
                  styles.primaryButton,
                  globalIndex === mockQuestions.length - 1 && styles.disabledButton,
                ]}
                onPress={() => navigateByOffset(1)}
              >
                <Text style={styles.primaryButtonText}>Save & Next →</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.reviewNextRow}>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                updateCurrentState({ markedForReview: true });
                navigateByOffset(1);
              }}
            >
              <Text style={styles.reviewNextText}>Mark for Review & Next ↗</Text>
            </TouchableOpacity>
            {isMobile && (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Jump to question overview and palette"
                style={styles.showPaletteButton}
                onPress={() => {
                  if (!paletteOpen) setPaletteOpen(true);
                  requestAnimationFrame(() =>
                    mainScrollRef.current?.scrollToEnd({ animated: true })
                  );
                }}
              >
                <Text style={styles.showPaletteText}>Show question palette ←</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {isMobile && paletteOpen && (
          <View style={[styles.paletteColumn, styles.paletteColumnMobile]}>
            <QuickStats
              notVisited={counts.notVisited}
              answered={counts.answered}
              marked={reviewOnlyCount}
              notAnswered={notAnsweredCount}
              answeredMarked={counts.answeredMarked}
            />
            <QuestionPalette
              total={mockQuestions.length}
              current={globalIndex}
              statuses={questionStatuses}
              onSelect={selectPaletteIndex}
              onHide={hidePalette}
            />
          </View>
        )}

        {!isMobile && paletteOpen && (
          <View style={styles.paletteColumn}>
            <QuickStats
              notVisited={counts.notVisited}
              answered={counts.answered}
              marked={reviewOnlyCount}
              notAnswered={notAnsweredCount}
              answeredMarked={counts.answeredMarked}
            />
            <QuestionPalette
              total={mockQuestions.length}
              current={globalIndex}
              statuses={questionStatuses}
              onSelect={selectPaletteIndex}
              onHide={hidePalette}
            />
          </View>
        )}
        {!isMobile && !paletteOpen && (
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.showPaletteButton}
            onPress={() => setPaletteOpen(true)}
          >
            <Text style={styles.showPaletteText}>Show question palette ←</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.savedIndicator}>
          <View style={styles.liveSaveDot} />
          <Text style={styles.bottomLabel}>Answers saved on this device</Text>
        </View>
        <View style={styles.bottomActions}>
          {!isSmallPhone && (
            <Text style={styles.bottomLabel}>
              {answeredCount}/{mockQuestions.length} answered
            </Text>
          )}
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.bottomSubmit}
            onPress={() => setSubmitDialogOpen(true)}
          >
            <Text style={styles.bottomSubmitText}>Review & submit test</Text>
          </TouchableOpacity>
        </View>
      </View>

      {proctorNotice.length > 0 && !submitted && (
        <View
          style={[styles.proctorToast, proctorSeverity === "danger" && styles.proctorToastDanger]}
        >
          <View style={styles.proctorToastContent}>
            <Text
              style={[
                styles.proctorToastTitle,
                proctorSeverity === "danger" && styles.proctorToastTitleDanger,
              ]}
            >
              {proctorSeverity === "danger" ? "Another person detected" : "Proctoring warning"}{" "}
              (total {warningCount})
            </Text>
            <Text style={styles.proctorToastMessage}>{proctorNotice}</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Dismiss proctoring warning"
            onPress={() => setProctorNotice("")}
            style={styles.proctorToastDismiss}
          >
            <Text style={styles.proctorToastDismissText}>×</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Submit dialog */}
      <Modal
        visible={submitDialogOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSubmitDialogOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.dialog}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close submit dialog"
              style={styles.dialogClose}
              onPress={() => setSubmitDialogOpen(false)}
            >
              <Text style={styles.dialogCloseText}>×</Text>
            </TouchableOpacity>
            <View style={styles.dialogIcon}>
              <Text style={styles.dialogIconText}>✓</Text>
            </View>
            <Text style={styles.dialogEyebrow}>FINAL CHECK</Text>
            <Text style={styles.dialogTitle}>Submit your test?</Text>
            <Text style={styles.dialogDescription}>
              Please review your attempt summary before submitting. You cannot change
              answers after submission.
            </Text>
            <View style={styles.summaryGrid}>
              {[
                { label: "Answered", value: answeredCount },
                { label: "Not answered", value: notAnsweredCount },
                { label: "Not visited", value: counts.notVisited },
                { label: "Marked for review", value: reviewOnlyCount },
              ].map((item) => (
                <View key={item.label} style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{item.value}</Text>
                  <Text style={styles.summaryLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
            <View style={[styles.dialogActions, isSmallPhone && styles.dialogActionsMobile]}>
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.outlineButton}
                onPress={() => setSubmitDialogOpen(false)}
              >
                <Text style={styles.outlineButtonText}>Continue test</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                style={[styles.primaryButton, styles.confirmSubmitButton]}
                onPress={() => submitTest()}
              >
                <Text style={styles.primaryButtonText}>Confirm submission →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Instructions dialog */}
      <Modal
        visible={instructionsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setInstructionsOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.dialog}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close instructions"
              style={styles.dialogClose}
              onPress={() => setInstructionsOpen(false)}
            >
              <Text style={styles.dialogCloseText}>×</Text>
            </TouchableOpacity>
            <Text style={styles.dialogEyebrow}>BEFORE YOU START</Text>
            <Text style={styles.dialogTitle}>Test instructions</Text>
            <ScrollView style={{ maxHeight: 360 }}>
              <View style={styles.instructionsList}>
                {[
                  "Select a subject tab to move between sections.",
                  "Select an option to record your answer.",
                  "Use Mark for Review to flag questions.",
                  `Keep only your face visible, centred and well lit. If another person stays visible for ${C.MULTI_CONFIRM_MS / 1000} seconds you get a warning; the ${C.MULTI_PERSON_LIMIT}rd detection closes the test automatically.`,
                  `Looking left, right, up or down for about ${C.LOOK_AWAY_MS / 1000} seconds counts as a look-away event. You get 3 warnings and the 4th event submits the test.`,
                  "If your face is missing, covered, or the camera is blocked you get a warning. Four such warnings end the test.",
                  "If the camera disconnects you have 30 seconds to reconnect before the test ends. Camera permission must remain enabled.",
                  "Switching away from the test gives a warning.",
                  "Green means answered, orange means visited but unanswered, purple means review, and grey means not visited.",
                  "Correct answers receive positive marks; incorrect answers receive negative marks.",
                  "The test is automatically submitted when the timer reaches zero.",
                ].map((instruction, index) => (
                  <View key={instruction} style={styles.instructionRow}>
                    <Text style={styles.instructionNumber}>
                      {String(index + 1).padStart(2, "0")}
                    </Text>
                    <Text style={styles.instructionText}>{instruction}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.primaryButton}
              onPress={() => setInstructionsOpen(false)}
            >
              <Text style={styles.primaryButtonText}>I understand →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Preparing / camera error */}
      <Modal
        visible={examStarted && !cameraReady && !submitted && !recovering}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.dialog}>
            <View style={styles.dialogIcon}>
              <Text style={styles.dialogIconText}>⌁</Text>
            </View>
            <Text style={styles.dialogEyebrow}>SECURE EXAM CHECK</Text>
            <Text style={styles.dialogTitle}>
              {cameraStatus === "error" ? "Camera access required" : "Preparing your exam"}
            </Text>
            <Text style={styles.dialogDescription}>
              {cameraError ||
                "Allow camera access. We are checking your camera and initializing face monitoring. The exam timer starts only after setup is complete."}
            </Text>
            {cameraStatus === "error" ? (
              <>
                {Platform.OS !== "web" && cameraError.includes("Camera permission was denied") && (
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.cameraRetryButton}
                    onPress={() => void openCameraSettings()}
                  >
                    <Text style={styles.primaryButtonText}>Open app settings</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.cameraRetryButton}
                  onPress={() => void startCamera()}
                >
                  <Text style={styles.primaryButtonText}>Retry camera access</Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.cameraLoading}>
                Requesting camera permission and initializing proctoring…
              </Text>
            )}
            <Text style={styles.cameraPrivacy}>
              Camera frames are analyzed on this device. Temporary frames are deleted after
              each check and are not uploaded.
            </Text>
          </View>
        </View>
      </Modal>

      {/* Camera lost: recovery */}
      <Modal
        visible={recovering && !submitted}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.dialog}>
            <View style={styles.dialogIcon}>
              <Text style={styles.dialogIconText}>!</Text>
            </View>
            <Text style={styles.dialogEyebrow}>CAMERA DISCONNECTED</Text>
            <Text style={styles.dialogTitle}>Reconnect your camera</Text>
            <Text style={styles.dialogDescription}>
              We lost the camera stream. Reconnect or uncover your camera and tap Retry. If
              the camera is not restored within {C.RECOVERY_MS / 1000} seconds the exam will
              end automatically.
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.cameraRetryButton}
              onPress={retryRecovery}
            >
              <Text style={styles.primaryButtonText}>Retry camera</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}