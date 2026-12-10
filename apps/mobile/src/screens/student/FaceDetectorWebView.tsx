// src/components/student/FaceDetectorWebView.tsx
// Runs MediaPipe FaceLandmarker inside a hidden WebView so face monitoring
// works on iOS/Android in Expo Go as well as in development builds.
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";
import type { WebViewMessageEvent } from "react-native-webview";
import {
  FACE_MODEL_URL,
  MEDIAPIPE_VERSION,
  MP_WASM_URL,
} from "../../theme/proctoring";
import type { CompactFace, FrameQuality } from "../../theme/proctoring";

// FIX: newer @types/react make WebView's props resolve to `never`.
// Casting to a generic component type removes the false type error.
const WebViewComponent = WebView as unknown as React.ComponentType<any>;

export type DetectResult = { faces: CompactFace[]; quality: FrameQuality };

export type FaceDetectorHandle = {
  waitReady: (timeoutMs?: number) => Promise<boolean>;
  detect: (base64Jpeg: string) => Promise<DetectResult>;
};

const BUNDLE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/vision_bundle.mjs`;

const HTML = `<!DOCTYPE html>
<html>
<head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body>
<script type="module">
var post = function (o) { window.ReactNativeWebView.postMessage(JSON.stringify(o)); };
var landmarker = null;

(async function () {
  try {
    var mp = await import("${BUNDLE_URL}");
    var vision = await mp.FilesetResolver.forVisionTasks("${MP_WASM_URL}");
    landmarker = await mp.FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: "${FACE_MODEL_URL}", delegate: "CPU" },
      runningMode: "IMAGE",
      numFaces: 4,
      outputFacialTransformationMatrixes: true,
      minFaceDetectionConfidence: 0.4,
      minFacePresenceConfidence: 0.4,
      minTrackingConfidence: 0.5
    });
    post({ type: "ready" });
  } catch (e) {
    post({ type: "initError", message: String((e && e.message) || e) });
  }
})();

function pt(p) { return p ? { x: p.x, y: p.y } : null; }

function measureQuality(img, box) {
  var W = 96, H = 72;
  var canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  var ctx = canvas.getContext("2d");
  var out = { brightness: 128, faceBrightness: 128, contrast: 50, width: img.naturalWidth, height: img.naturalHeight };
  if (!ctx) return out;
  ctx.drawImage(img, 0, 0, W, H);
  var data = ctx.getImageData(0, 0, W, H).data;
  var x0 = box ? Math.max(0, Math.floor(box.x * W)) : 0;
  var y0 = box ? Math.max(0, Math.floor(box.y * H)) : 0;
  var x1 = box ? Math.min(W, Math.ceil((box.x + box.w) * W)) : W;
  var y1 = box ? Math.min(H, Math.ceil((box.y + box.h) * H)) : H;
  var sum = 0, sumSq = 0, faceSum = 0, faceN = 0;
  for (var y = 0; y < H; y++) {
    for (var x = 0; x < W; x++) {
      var i = (y * W + x) * 4;
      var lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      sum += lum; sumSq += lum * lum;
      if (x >= x0 && x < x1 && y >= y0 && y < y1) { faceSum += lum; faceN++; }
    }
  }
  var n = W * H, mean = sum / n;
  out.brightness = mean;
  out.contrast = Math.sqrt(Math.max(0, sumSq / n - mean * mean));
  out.faceBrightness = faceN > 0 ? faceSum / faceN : mean;
  return out;
}

window.__detect = async function (id, b64) {
  try {
    if (!landmarker) throw new Error("Face model is not ready");
    var img = new Image();
    img.src = "data:image/jpeg;base64," + b64;
    await img.decode();
    var res = landmarker.detect(img);
    var lms = res.faceLandmarks || [];
    var faces = lms.map(function (lm, i) {
      var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
      for (var k = 0; k < lm.length; k++) {
        var p = lm[k];
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
      var m = res.facialTransformationMatrixes && res.facialTransformationMatrixes[i];
      return {
        box: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
        l: pt(lm[33]), r: pt(lm[263]), nose: pt(lm[1]), chin: pt(lm[152]),
        matrix: m && m.data ? Array.from(m.data) : null
      };
    });
    var quality = measureQuality(img, faces[0] ? faces[0].box : null);
    img.src = "";
    post({ type: "result", id: id, faces: faces, quality: quality });
  } catch (e) {
    post({ type: "error", id: id, message: String((e && e.message) || e) });
  }
};
</script>
</body>
</html>`;

type Pending = {
  resolve: (r: DetectResult) => void;
  reject: (e: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

const FaceDetectorWebView = forwardRef<FaceDetectorHandle>((_props, ref) => {
  const webRef = useRef<any>(null);
  const readyRef = useRef(false);
  const initErrorRef = useRef<string | null>(null);
  const waitersRef = useRef<Array<(ok: boolean) => void>>([]);
  const pendingRef = useRef(new Map<number, Pending>());
  const idRef = useRef(0);

  const failInit = useCallback((message: string) => {
    initErrorRef.current = message;
    console.warn("Face detector WebView failed:", message);
    waitersRef.current.splice(0).forEach((w) => w(false));
  }, []);

  const onMessage = useCallback(
    (event: WebViewMessageEvent) => {
      let msg: any;
      try {
        msg = JSON.parse(event.nativeEvent.data);
      } catch {
        return;
      }
      if (msg.type === "ready") {
        readyRef.current = true;
        initErrorRef.current = null;
        waitersRef.current.splice(0).forEach((w) => w(true));
      } else if (msg.type === "initError") {
        failInit(String(msg.message ?? "unknown error"));
      } else if (msg.type === "result" || msg.type === "error") {
        const entry = pendingRef.current.get(msg.id);
        if (!entry) return;
        pendingRef.current.delete(msg.id);
        clearTimeout(entry.timer);
        if (msg.type === "result") {
          entry.resolve({ faces: msg.faces ?? [], quality: msg.quality });
        } else {
          entry.reject(new Error(String(msg.message ?? "Face detection failed")));
        }
      }
    },
    [failInit]
  );

  useImperativeHandle(
    ref,
    () => ({
      waitReady: (timeoutMs = 45000) =>
        new Promise<boolean>((resolve) => {
          if (readyRef.current) return resolve(true);
          if (initErrorRef.current) {
            // allow a retry: reload the page and wait again
            initErrorRef.current = null;
            webRef.current?.reload();
          }
          const waiter = (ok: boolean) => {
            clearTimeout(timer);
            resolve(ok);
          };
          const timer = setTimeout(() => {
            waitersRef.current = waitersRef.current.filter((w) => w !== waiter);
            resolve(false);
          }, timeoutMs);
          waitersRef.current.push(waiter);
        }),
      detect: (base64Jpeg: string) =>
        new Promise<DetectResult>((resolve, reject) => {
          if (!readyRef.current || !webRef.current) {
            reject(new Error("The face-monitoring model is not ready."));
            return;
          }
          const id = ++idRef.current;
          const timer = setTimeout(() => {
            pendingRef.current.delete(id);
            reject(new Error("Face detection timed out."));
          }, 10000);
          pendingRef.current.set(id, { resolve, reject, timer });
          webRef.current.injectJavaScript(
            `window.__detect(${id}, ${JSON.stringify(base64Jpeg)}); true;`
          );
        }),
    }),
    []
  );

  useEffect(() => {
    const pending = pendingRef.current;
    return () => {
      pending.forEach((p) => {
        clearTimeout(p.timer);
        p.reject(new Error("Face detector was closed."));
      });
      pending.clear();
    };
  }, []);

  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", top: 0, left: 0, width: 2, height: 2, opacity: 0.01 }}
    >
      <WebViewComponent
        ref={webRef}
        originWhitelist={["*"]}
        source={{ html: HTML, baseUrl: "https://localhost/" }}
        javaScriptEnabled
        domStorageEnabled
        onMessage={onMessage}
        onError={(e: any) => failInit(e.nativeEvent?.description || "WebView error")}
        onHttpError={(e: any) =>
          failInit(`HTTP ${e.nativeEvent?.statusCode} while loading the face model`)
        }
        onContentProcessDidTerminate={() => {
          readyRef.current = false;
          webRef.current?.reload();
        }}
      />
    </View>
  );
});

FaceDetectorWebView.displayName = "FaceDetectorWebView";
export default FaceDetectorWebView;