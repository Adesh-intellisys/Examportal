import React, { useRef } from "react";
import "../../styles/TiltCard.css";

/**
 * 3D card (web version of mobile <Card3D>):
 * tilts toward the pointer, lifts on hover, sinks when pressed, glossy glare follows the pointer.
 * Use as="button" for clickable tiles.
 */
export default function TiltCard({
  as: Tag = "div",
  max = 8,
  glare = true,
  className = "",
  style,
  children,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ...rest
}) {
  const ref = useRef(null);
  const frame = useRef(0);

  const setVars = (vars) => {
    const el = ref.current;
    if (!el) return;
    Object.keys(vars).forEach((k) => el.style.setProperty(k, vars[k]));
  };

  const reset = () => {
    cancelAnimationFrame(frame.current);
    const el = ref.current;
    if (!el) return;
    el.classList.remove("is-tilting", "is-pressed");
    setVars({ "--rx": "0deg", "--ry": "0deg" });
  };

  const handleMove = (e) => {
    onPointerMove?.(e);
    if (e.pointerType === "touch") return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (clientX - r.left) / r.width;
      const py = (clientY - r.top) / r.height;
      setVars({
        "--rx": `${(0.5 - py) * 2 * max}deg`,
        "--ry": `${(px - 0.5) * 2 * max}deg`,
        "--gx": `${px * 100}%`,
        "--gy": `${py * 100}%`,
      });
      el.classList.add("is-tilting");
    });
  };

  return (
    <Tag
      ref={ref}
      className={`tilt ${className}`}
      style={style}
      onPointerMove={handleMove}
      onPointerLeave={(e) => { onPointerLeave?.(e); reset(); }}
      onPointerDown={(e) => { onPointerDown?.(e); ref.current?.classList.add("is-pressed"); }}
      onPointerUp={(e) => { onPointerUp?.(e); ref.current?.classList.remove("is-pressed"); }}
      onPointerCancel={(e) => { onPointerCancel?.(e); reset(); }}
      {...rest}
    >
      {children}
      {glare && <span className="tilt-glare" aria-hidden="true" />}
    </Tag>
  );
}
