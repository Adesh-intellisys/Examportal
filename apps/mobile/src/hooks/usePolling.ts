import { useEffect, useRef } from "react";
import { AppState } from "react-native";

// Runs `callback` every `intervalMs`, and again when the app returns to the foreground.
export default function usePolling(callback: () => void, intervalMs = 4000) {
  const saved = useRef(callback);

  useEffect(() => {
    saved.current = callback;
  }, [callback]);

  useEffect(() => {
    const run = () => {
      if (AppState.currentState === "active") saved.current();
    };
    const id = setInterval(run, intervalMs);
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") saved.current();
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [intervalMs]);
}