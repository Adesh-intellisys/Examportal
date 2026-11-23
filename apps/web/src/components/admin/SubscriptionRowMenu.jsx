import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Ban, EllipsisVertical, Eye, RotateCcw } from "lucide-react";

export default function SubscriptionRowMenu({ sub, onView, onStatus }) {
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const outside = (e) => {
      if (btnRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      close();
    };
    document.addEventListener("mousedown", outside);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", outside);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [pos]);

  const toggle = () => {
    if (pos) return setPos(null);
    const r = btnRef.current.getBoundingClientRect();
    setPos({ top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right) });
  };

  const run = (fn) => () => {
    setPos(null);
    fn();
  };

  return (
    <>
      <button ref={btnRef} className="menu-btn" onClick={toggle} aria-label="Row actions">
        <EllipsisVertical size={16} />
      </button>

      {pos &&
        createPortal(
          <div ref={menuRef} className="row-menu" style={{ top: pos.top, right: pos.right }}>
            <button onClick={run(() => onView(sub))}>
              <Eye size={15} /> View details
            </button>
            {sub.status === "Active" ? (
              <button className="danger" onClick={run(() => onStatus(sub, "Cancelled"))}>
                <Ban size={15} /> Cancel subscription
              </button>
            ) : (
              <button onClick={run(() => onStatus(sub, "Active"))}>
                <RotateCcw size={15} /> Reactivate
              </button>
            )}
          </div>,
          document.body
        )}
    </>
  );
}