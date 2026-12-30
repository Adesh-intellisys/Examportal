// src/utils/proctoring.ts
// Pure proctoring logic: config, geometry, head pose, lighting, event tracker.
import { Platform } from "react-native";

/* ------------------------------------------------------------------ */
/* Configuration (make these admin-configurable if you like)           */
/* ------------------------------------------------------------------ */
export const MEDIAPIPE_VERSION = "0.10.14"; // pinned CDN version
const MP_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}`;
export const MP_WASM_URL = `${MP_BASE}/wasm`;
export const FACE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
export const OBJECT_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite";

// Candidate identity verification needs a backend face-match service.
// Leave empty to skip. Expected: POST {studentId, image(base64)} -> {match:boolean, score?:number}
export const IDENTITY_API_URL = "";

export const CONFIG = {
  // strike limits
  MULTI_PERSON_LIMIT: 3, // warnings 1-2 are shown, the 3rd closes the exam
  LOOK_AWAY_LIMIT: 4, // warnings 1-3, the 4th confirmed look-away submits
  GENERAL_WARNING_LIMIT: 4, // no-face / partly covered / camera covered / app switch

  // timings (ms)
  FRAME_INTERVAL_MS: 500,
  MULTI_CONFIRM_MS: 5000, // extra person must stay 5s to count
  MULTI_GRACE_MS: 1500, // a missed detection shorter than this does NOT reset the timer
  MULTI_REARM_MS: 5000, // next multi-person warning after another 5s
  NO_FACE_MS: 5000,
  NO_FACE_GRACE_MS: 600,
  NO_FACE_REARM_MS: 8000,
  LOOK_AWAY_MS: 3000, // sustained abnormal head direction
  LOOK_AWAY_GRACE_MS: 700, // brief return to centre does not reset
  LOOK_RETURN_MS: 1000, // must look back normally this long before next event counts
  OUT_OF_FRAME_MS: 4000,
  COVERED_MS: 4000,
  LOW_LIGHT_MS: 6000,
  RECOVERY_MS: 30000, // time allowed to reconnect a lost camera
  CAMERA_LOST_FRAMES: 6, // consecutive failed captures = camera lost

  // head pose thresholds (relative to the calibrated baseline)
  YAW_LIMIT_DEG: 25,
  PITCH_LIMIT_DEG: 22,
  PITCH_LIMIT_RATIO: 0.16,
  // If up/down labels look swapped on your devices, flip this.
  PITCH_POSITIVE_IS_DOWN: true,

  // image quality (0-255 luminance)
  LOW_LIGHT: 45,
  HIGH_LIGHT: 235,
  COVERED_BRIGHTNESS: 18,
  FLAT_CONTRAST: 3.5,
  MIN_FRAME_WIDTH: 320,

  // features
  ENABLE_OBJECT_DETECTION: true, // web only: phone / book / laptop flagging (review only)
  // true  = the exam cannot start unless face monitoring is running
  // false = camera-only fallback is allowed (for testing the UI)
  REQUIRE_FACE_MONITORING: true,
};

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */
export type Box = { x: number; y: number; w: number; h: number }; // normalised 0..1
export type Pt = { x: number; y: number };
export type FaceSample = {
  box?: Box;
  yaw?: number; // degrees
  pitch?: number; // degrees (positive = down when PITCH_POSITIVE_IS_DOWN)
  pitchRatio?: number; // fallback when no pitch in degrees
};
// Reduced face data sent back from the native WebView detector.
export type CompactFace = {
  box: Box;
  l?: Pt | null;
  r?: Pt | null;
  nose?: Pt | null;
  chin?: Pt | null;
  matrix?: number[] | null;
};
export type Baseline = { yaw: number; pitch: number; pitchRatio: number };
export type FrameQuality = {
  brightness: number;
  faceBrightness: number;
  contrast: number;
  width: number;
  height: number;
};
export type PositionIssue = "ok" | "outside" | "offCenter" | "tooFar" | "tooClose";
export type LightingState = "ok" | "low" | "high" | "covered" | "unknown";
export type LookDirection = "left" | "right" | "up" | "down";
export type ProctorEvent = {
  type: string;
  message: string;
  at: number;
  counted: boolean;
  durationMs?: number;
  confidence?: number;
};

/* ------------------------------------------------------------------ */
/* MediaPipe loader (web)                                              */
/* ------------------------------------------------------------------ */
export const loadMediaPipe = async (): Promise<any> => {
  if (Platform.OS !== "web" || typeof document === "undefined") {
    throw new Error("Face verification is only available in a web browser.");
  }
  const w = window as any;
  if (w.__mpVision) return w.__mpVision;
  try {
    const importer = new Function("url", "return import(url)") as (
      url: string
    ) => Promise<any>;
    const mod = await importer(`${MP_BASE}/vision_bundle.mjs`);
    w.__mpVision = mod;
    return mod;
  } catch {
    throw new Error(
      "Unable to load the face verification library. Check your internet connection."
    );
  }
};

/* ------------------------------------------------------------------ */
/* Face samples                                                        */
/* ------------------------------------------------------------------ */
const wrap90 = (a: number) => ((((a + 90) % 180) + 180) % 180) - 90;

const anglesFromMatrix = (data: ArrayLike<number>) => {
  // column-major 4x4; normalise columns to strip scale
  const col = (i: number) => {
    const x = data[i * 4], y = data[i * 4 + 1], z = data[i * 4 + 2];
    const l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  };
  const c0 = col(0), c1 = col(1), c2 = col(2);
  const r00 = c0[0], r10 = c0[1], r20 = c0[2];
  const r21 = c1[2], r22 = c2[2];
  const deg = (r: number) => (r * 180) / Math.PI;
  return {
    yaw: wrap90(deg(Math.atan2(-r20, Math.hypot(r00, r10)))),
    pitch: wrap90(deg(Math.atan2(r21, r22))),
  };
};

const buildSample = (
  box: Box,
  l?: Pt | null,
  r?: Pt | null,
  nose?: Pt | null,
  chin?: Pt | null,
  matrixData?: ArrayLike<number> | null
): FaceSample => {
  const sample: FaceSample = { box };

  if (matrixData && matrixData.length >= 16) {
    const a = anglesFromMatrix(matrixData);
    sample.yaw = a.yaw;
    sample.pitch = a.pitch;
  } else if (l && r && nose) {
    const eyeW = Math.abs(r.x - l.x);
    if (eyeW > 0) {
      sample.yaw = ((nose.x - Math.min(l.x, r.x)) / eyeW - 0.5) * 143;
    }
  }
  if (l && r && nose && chin) {
    const eyeMidY = (l.y + r.y) / 2;
    const span = chin.y - eyeMidY;
    if (span > 0) sample.pitchRatio = (nose.y - eyeMidY) / span;
  }
  return sample;
};

// Web: full landmark list from MediaPipe.
export const webFaceSample = (
  landmarks: Array<{ x: number; y: number }>,
  matrix?: { data: ArrayLike<number> }
): FaceSample => {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of landmarks) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return buildSample(
    { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
    landmarks[33],
    landmarks[263],
    landmarks[1],
    landmarks[152],
    matrix?.data
  );
};

// Native: reduced face data coming back from the WebView detector.
export const compactFaceSample = (c: CompactFace): FaceSample =>
  buildSample(c.box, c.l, c.r, c.nose, c.chin, c.matrix);

export const toBaseline = (s: FaceSample | null): Baseline => ({
  yaw: s?.yaw ?? 0,
  pitch: s?.pitch ?? 0,
  pitchRatio: s?.pitchRatio ?? 0,
});

/* ------------------------------------------------------------------ */
/* Position / head direction                                           */
/* ------------------------------------------------------------------ */
export const getPositionIssue = (box?: Box): PositionIssue => {
  if (!box) return "ok";
  const m = 0.02;
  if (box.x < m || box.y < m || box.x + box.w > 1 - m || box.y + box.h > 1 - m)
    return "outside";
  if (box.w < 0.14) return "tooFar";
  if (box.w > 0.65) return "tooClose";
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  if (Math.abs(cx - 0.5) > 0.22 || Math.abs(cy - 0.5) > 0.25) return "offCenter";
  return "ok";
};

export const positionMessage: Record<PositionIssue, string> = {
  ok: "Face is centered",
  outside: "Your face is partly outside the frame - move into the centre",
  offCenter: "Centre your face in the camera frame",
  tooFar: "Move closer to the camera",
  tooClose: "Move back - you are too close to the camera",
};

export const getLookDirection = (
  face: FaceSample,
  base: Baseline
): LookDirection | null => {
  const yaw = (face.yaw ?? 0) - base.yaw;
  if (yaw > CONFIG.YAW_LIMIT_DEG) return "right";
  if (yaw < -CONFIG.YAW_LIMIT_DEG) return "left";

  let vertical = 0; // positive = "down" when PITCH_POSITIVE_IS_DOWN
  let limit = 0;
  if (typeof face.pitch === "number") {
    vertical = face.pitch - base.pitch;
    limit = CONFIG.PITCH_LIMIT_DEG;
  } else if (typeof face.pitchRatio === "number") {
    vertical = -(face.pitchRatio - base.pitchRatio);
    limit = CONFIG.PITCH_LIMIT_RATIO;
    if (!CONFIG.PITCH_POSITIVE_IS_DOWN) vertical = -vertical;
    if (Math.abs(vertical) > limit) return vertical > 0 ? "down" : "up";
    return null;
  }
  if (limit && Math.abs(vertical) > limit) {
    const down = CONFIG.PITCH_POSITIVE_IS_DOWN ? vertical > 0 : vertical < 0;
    return down ? "down" : "up";
  }
  return null;
};

export const lookAwayMessage = (strike: number) => {
  if (strike <= 1) return "Warning 1: Please look at your examination screen.";
  if (strike === 2)
    return "Warning 2: Repeated looking away detected. Please maintain your focus on the examination.";
  if (strike === 3)
    return "Warning 3 (final): Another confirmed violation may end your examination.";
  return "Your examination has been automatically submitted due to repeated proctoring violations.";
};

/* ------------------------------------------------------------------ */
/* Frame quality (web: canvas pixel analysis)                          */
/* ------------------------------------------------------------------ */
export const loadImage = async (src: string): Promise<HTMLImageElement> => {
  const img = document.createElement("img");
  img.src = src;
  await img.decode();
  return img;
};

export const measureQuality = (img: HTMLImageElement, box?: Box): FrameQuality => {
  const W = 96, H = 72;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const out: FrameQuality = {
    brightness: 128,
    faceBrightness: 128,
    contrast: 50,
    width: img.naturalWidth,
    height: img.naturalHeight,
  };
  if (!ctx) return out;
  ctx.drawImage(img, 0, 0, W, H);
  const { data } = ctx.getImageData(0, 0, W, H);

  const x0 = box ? Math.max(0, Math.floor(box.x * W)) : 0;
  const y0 = box ? Math.max(0, Math.floor(box.y * H)) : 0;
  const x1 = box ? Math.min(W, Math.ceil((box.x + box.w) * W)) : W;
  const y1 = box ? Math.min(H, Math.ceil((box.y + box.h) * H)) : H;

  let sum = 0, sumSq = 0, faceSum = 0, faceN = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      sum += lum;
      sumSq += lum * lum;
      if (x >= x0 && x < x1 && y >= y0 && y < y1) {
        faceSum += lum;
        faceN++;
      }
    }
  }
  const n = W * H;
  const mean = sum / n;
  out.brightness = mean;
  out.contrast = Math.sqrt(Math.max(0, sumSq / n - mean * mean));
  out.faceBrightness = faceN > 0 ? faceSum / faceN : mean;
  return out;
};

export const getLightingState = (q: FrameQuality): LightingState => {
  if (q.brightness < CONFIG.COVERED_BRIGHTNESS || q.contrast < CONFIG.FLAT_CONTRAST)
    return "covered";
  if (q.faceBrightness < CONFIG.LOW_LIGHT) return "low";
  if (q.faceBrightness > CONFIG.HIGH_LIGHT) return "high";
  return "ok";
};

export const lightingMessage: Record<LightingState, string> = {
  ok: "Lighting is good",
  low: "Too dark - turn on a light or face a window",
  high: "Too bright / glare - reduce backlight or bright lamps behind you",
  covered: "Camera looks blocked - uncover the lens",
  unknown: "Lighting",
};

/* ------------------------------------------------------------------ */
/* Object detection (web, review-only)                                 */
/* ------------------------------------------------------------------ */
export const OBJECT_LABELS: Record<string, string> = {
  "cell phone": "mobile phone",
  book: "book or notes",
  laptop: "second device",
};

export const detectObjects = (detector: any, img: HTMLImageElement): string[] => {
  const res = detector.detect(img);
  const found = new Set<string>();
  for (const d of res?.detections ?? []) {
    const name = d?.categories?.[0]?.categoryName;
    if (name && OBJECT_LABELS[name]) found.add(name);
  }
  return Array.from(found);
};

/* ------------------------------------------------------------------ */
/* Identity verification (needs a backend)                             */
/* ------------------------------------------------------------------ */
export const verifyIdentity = async (
  studentId: string,
  imageBase64: string
): Promise<{ status: "skipped" | "ok" | "failed" | "error"; score?: number }> => {
  if (!IDENTITY_API_URL) return { status: "skipped" };
  try {
    const res = await fetch(IDENTITY_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, image: imageBase64 }),
    });
    if (!res.ok) return { status: "error" };
    const json = await res.json();
    return { status: json.match ? "ok" : "failed", score: json.score };
  } catch {
    return { status: "error" };
  }
};

/* ------------------------------------------------------------------ */
/* Sustained-condition tracker                                         */
/* ------------------------------------------------------------------ */
// check(key, active, ms, graceMs, rearmMs) returns true ONCE when `active`
// has held for `ms`. Short gaps (< graceMs) do not reset the timer.
export const createTracker = () => {
  const state: Record<string, { since: number | null; last: number }> = {};
  return {
    check(
      key: string,
      active: boolean,
      ms: number,
      graceMs = 0,
      rearmMs = ms
    ): boolean {
      const now = Date.now();
      const e = state[key] ?? (state[key] = { since: null, last: 0 });
      if (active) {
        if (e.since === null) e.since = now;
        e.last = now;
        if (now - e.since >= ms) {
          e.since = now - ms + rearmMs;
          return true;
        }
        return false;
      }
      if (e.since !== null && now - e.last > graceMs) e.since = null;
      return false;
    },
    reset(key?: string) {
      if (key) delete state[key];
      else Object.keys(state).forEach((k) => delete state[k]);
    },
  };
};