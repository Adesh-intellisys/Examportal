
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";

const ToastContext = createContext(() => {});

// toast("Saved")
// toast("Plan deleted", { actionLabel: "Undo", onAction: () => {...} })
// options: type ("success" | "error" | "info"), duration (ms)
export const useToast = () => useContext(ToastContext);

const ICONS = { success: CheckCircle2, error: XCircle, info: Info };

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current[id]);
    delete timers.current[id];
    setItems((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 220);
  }, []);

  const toast = useCallback(
    (message, options = {}) => {
      const { type = "success", actionLabel, onAction, duration = actionLabel ? 5000 : 3000 } = options;
      const id = Date.now() + Math.random();
      setItems((list) => [...list.slice(-3), { id, message, type, actionLabel, onAction, duration }]);
      timers.current[id] = setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss]
  );

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {items.map((t) => {
          const Icon = ICONS[t.type] || Info;
          return (
            <div key={t.id} className={`toast toast--${t.type} ${t.leaving ? "toast--leaving" : ""}`}>
              <Icon size={18} className="toast__icon" />
              <span className="toast__msg">{t.message}</span>
              {t.actionLabel && (
                <button
                  className="toast__action"
                  onClick={() => {
                    t.onAction?.();
                    dismiss(t.id);
                  }}
                >
                  {t.actionLabel}
                </button>
              )}
              <button className="toast__close" onClick={() => dismiss(t.id)} aria-label="Dismiss">
                <X size={14} />
              </button>
              <span className="toast__bar" style={{ "--dur": `${t.duration}ms` }} />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

