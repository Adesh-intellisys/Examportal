import React, { useEffect, useRef, useState } from "react";
import "../../styles/Motion.css";

/* Web versions of the mobile helpers: Reveal, Shine, Float, Orb, Wave, CountUp */

/** Fades + slides in when scrolled into view (mobile: <Reveal>). */
export function Reveal({
  as: Tag = "div",
  from = "up", // up | left | right | zoom
  delay = 0,
  className = "",
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${from}${shown ? " in" : ""} ${className}`}
      style={{ "--d": `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** A light bar that sweeps across its parent. Parent needs position:relative + overflow:hidden. */
export function Shine({ period = 4200, delay = 0, opacity = 0.35 }) {
  return (
    <span
      className="shine"
      aria-hidden="true"
      style={{
        "--shine-t": `${period}ms`,
        "--shine-delay": `${delay}ms`,
        "--shine-o": opacity,
      }}
    />
  );
}

/** Gently floats its children up and down forever (mobile: <Float>). */
export function Float({
  as: Tag = "div",
  distance = 8,
  duration = 3000,
  delay = 0,
  className = "",
  style,
  children,
  ...rest
}) {
  return (
    <Tag
      className={`float ${className}`}
      style={{
        "--float-d": `${distance}px`,
        "--float-t": `${duration}ms`,
        "--float-delay": `${delay}ms`,
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Soft glowing bubble that drifts around (mobile: <Orb>). */
export function Orb({
  size = 100,
  color = "rgba(255,255,255,0.35)",
  pos = {},
  duration = 7000,
  distance = 16,
  delay = 0,
}) {
  return (
    <i
      className="orb"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 30% 30%, ${color}, transparent 70%)`,
        "--orb-d": `${distance}px`,
        "--orb-t": `${duration}ms`,
        animationDelay: `${delay}ms`,
        ...pos,
      }}
    />
  );
}

/** Waving hand (mobile: <Wave>). */
export function Wave({ children = "👋" }) {
  return <span className="wave">{children}</span>;
}

/** Counts 0 -> value with an ease-out curve (mobile: <CountUp>). */
export function CountUp({ value, delay = 0, duration = 1100, prefix = "", suffix = "" }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let raf = 0;
    const timer = setTimeout(() => {
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [value, delay, duration]);

  return (
    <span>
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}
