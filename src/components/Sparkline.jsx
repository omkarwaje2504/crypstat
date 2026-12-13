/** Tiny server-rendered SVG line chart. */
export default function Sparkline({ data, className = "h-10 w-28", up }) {
  const pts = (data ?? []).filter((n) => typeof n === "number");
  if (pts.length < 2) return <div className={className} />;
  // Downsample to ~60 points to keep the markup small.
  const step = Math.max(1, Math.floor(pts.length / 60));
  const s = pts.filter((_, i) => i % step === 0);
  const min = Math.min(...s);
  const max = Math.max(...s);
  const range = max - min || 1;
  const w = 100;
  const h = 32;
  const line = s.map((v, i) => `${((i / (s.length - 1)) * w).toFixed(2)},${(h - ((v - min) / range) * h).toFixed(2)}`).join(" ");
  const rising = up ?? s[s.length - 1] >= s[0];
  const color = rising ? "#34d399" : "#fb7185";
  const id = `spark-${rising ? "u" : "d"}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={`url(#${id})`} />
      <polyline points={line} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
