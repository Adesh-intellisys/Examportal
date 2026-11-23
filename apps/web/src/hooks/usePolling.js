import { useEffect, useRef } from "react";

// Runs `callback` every `intervalMs`, and again when the tab becomes visible or focused.
export default function usePolling(callback, intervalMs = 4000) {
  const saved = useRef(callback);

  useEffect(() => {
    saved.current = callback;
  }, [callback]);

  useEffect(() => {
    const run = () => {
      if (document.visibilityState === "visible") saved.current();
    };
    const id = setInterval(run, intervalMs);
    window.addEventListener("focus", run);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", run);
      document.removeEventListener("visibilitychange", run);
    };
  }, [intervalMs]);
}