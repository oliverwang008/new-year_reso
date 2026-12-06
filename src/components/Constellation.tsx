import { dayDiff, hashStr, mulberry32 } from "@/lib/stats";

/** The signature "Journey" visual: one star per check-in, lines link streak days. */
export default function Constellation({
  id,
  title,
  checkIns,
  streak,
}: {
  id: string;
  title: string;
  checkIns: string[];
  streak: number;
}) {
  const W = 600,
    H = 150,
    pad = 26,
    maxShow = 70;
  // checkIns is sorted ascending per the ResolutionWithCheckIns contract.
  const show = checkIns.slice(-maxShow);
  const m = show.length;
  const rng = mulberry32(hashStr(id));

  const pts = show.map((d, i) => {
    const x = m <= 1 ? W / 2 : pad + (i / (m - 1)) * (W - 2 * pad);
    const y = pad + rng() * (H - 2 * pad);
    return { x, y };
  });

  const label = m
    ? `${m} star${m === 1 ? "" : "s"} lit, ${streak}-day streak — your "${title}" constellation`
    : "Empty sky — your first check-in lights the first star";

  if (!m) {
    return (
      <svg className="sky" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
        <text x={W / 2} y={H / 2} fill="var(--faint)" fontSize="13" textAnchor="middle" fontFamily="Inter">
          Your first check-in lights the first star
        </text>
      </svg>
    );
  }

  return (
    <svg className="sky" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      {pts.map((p, i) =>
        i > 0 && dayDiff(show[i - 1], show[i]) === 1 ? (
          <line
            key={`l${i}`}
            className="link"
            x1={pts[i - 1].x.toFixed(1)}
            y1={pts[i - 1].y.toFixed(1)}
            x2={p.x.toFixed(1)}
            y2={p.y.toFixed(1)}
          />
        ) : null
      )}
      {pts.map((p, i) => {
        const isNew = i === pts.length - 1;
        const r = isNew ? 3.4 : 2 + rng() * 0.9;
        return (
          <g key={`s${i}`}>
            {isNew && <circle className="halo" cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={8} />}
            <circle
              className={`star ${isNew ? "new" : ""}`}
              cx={p.x.toFixed(1)}
              cy={p.y.toFixed(1)}
              r={r.toFixed(1)}
              style={{ ["--d" as string]: `${Math.min(i, 40) * 14}ms` }}
            />
          </g>
        );
      })}
    </svg>
  );
}
