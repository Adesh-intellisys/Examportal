export const Skel = ({ w = "100%", h = 14, r = 8, style }) => (
  <div className="skeleton" style={{ width: w, height: h, borderRadius: r, ...style }} />
);

export function StatSkeletons() {
  return (
    <div className="stats-grid">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="stat-card stat-card--skel">
          <Skel w={40} h={40} r={12} />
          <div style={{ flex: 1 }}>
            <Skel w="60%" h={10} />
            <Skel w="40%" h={18} style={{ marginTop: 8 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PlanSkeletons() {
  return (
    <div className="plans-grid">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="plan-card plan-card--skel">
          <div style={{ display: "flex", gap: 12 }}>
            <Skel w={42} h={42} r={12} />
            <div style={{ flex: 1 }}>
              <Skel w="50%" h={14} />
              <Skel w="70%" h={22} style={{ marginTop: 8 }} />
            </div>
          </div>
          <Skel h={12} style={{ marginTop: 22 }} />
          <Skel w="80%" h={12} style={{ marginTop: 10 }} />
          <Skel w="65%" h={12} style={{ marginTop: 10 }} />
          <Skel h={34} r={20} style={{ marginTop: 26 }} />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 4 }) {
  return (
    <div className="table-skel">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="table-skel__row">
          <Skel w={28} h={28} r={14} />
          <Skel w="22%" h={12} />
          <Skel w="12%" h={20} r={8} />
          <Skel w="10%" h={20} r={8} />
          <Skel w="10%" h={12} />
          <Skel w="14%" h={12} />
          <Skel w="10%" h={20} r={10} />
        </div>
      ))}
    </div>
  );
}