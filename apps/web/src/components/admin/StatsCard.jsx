import { useEffect, useRef, useState } from "react";

// "₹4,85,000" -> { prefix: "₹", num: 485000, suffix: "" }
function parse(value) {
  const m = String(value).match(/^(\D*)([\d,]+)(.*)$/);
  if (!m) return null;
  return { prefix: m[1], num: Number(m[2].replace(/,/g, "")), suffix: m[3] };
}

// counts up from the current number to the target
function useCountUp(target, duration = 900) {
  const [n, setN] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setN(target);
      from.current = target;
      return;
    }
    const begin = from.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(begin + (target - begin) * eased);
      setN(v);
      from.current = v;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return n;
}

// tone: "purple" | "mint" | "peach" | "sky"
export default function StatsCard({ icon: Icon, label, value, tone = "purple" }) {
  const parsed = parse(value);
  const n = useCountUp(parsed ? parsed.num : 0);
  const shown = parsed
    ? `${parsed.prefix}${n.toLocaleString("en-IN")}${parsed.suffix}`
    : value;

  return (
    <div className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__icon"><Icon size={20} /></div>
      <div>
        <div className="stat-card__label">{label}</div>
        <div className="stat-card__value">{shown}</div>
      </div>
    </div>
  );
}