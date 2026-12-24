export function Radar({
  axes,
}: {
  axes: { label: string; value: number }[];
}) {
  const n = axes.length || 1;
  const cx = 110;
  const cy = 110;
  const r = 80;
  const pts = axes.map((a, i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const rr = r * Math.min(1, Math.max(0, a.value) / 100);
    return [cx + rr * Math.cos(ang), cy + rr * Math.sin(ang)];
  });
  const ring = (p: number) =>
    axes
      .map((_, i) => {
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        return `${cx + r * p * Math.cos(ang)},${cy + r * p * Math.sin(ang)}`;
      })
      .join(" ");
  return (
    <svg viewBox="0 0 220 220" className="w-full max-w-xs mx-auto">
      {[0.33, 0.66, 1].map((p) => (
        <polygon key={p} points={ring(p)} fill="none" stroke="rgba(232,184,74,0.25)" />
      ))}
      {axes.map((a, i) => {
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const x = cx + (r + 18) * Math.cos(ang);
        const y = cy + (r + 18) * Math.sin(ang);
        return (
          <text key={a.label} x={x} y={y} textAnchor="middle" fill="#f3ead8" fontSize="10">
            {a.label}
          </text>
        );
      })}
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="rgba(246,196,69,0.35)" stroke="#f6c445" />
    </svg>
  );
}
