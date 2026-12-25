import styles from "./join.module.css";

// A seed head: each seed sits one golden angle on from the last.
const SEEDS = Array.from({ length: 260 }, (_, i) => {
  const angle = i * 2.39996;
  const distance = 9.6 * Math.sqrt(i + 0.5);
  return {
    x: (200 + distance * Math.cos(angle)).toFixed(1),
    y: (352 + distance * Math.sin(angle)).toFixed(1),
    r: (1.2 + distance / 42).toFixed(1),
    gold: i % 13 === 0,
  };
});

export default function ZineCover({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 540"
      role="img"
      aria-label="Zine cover: what if we could fund what we love?"
      className={`${styles.zine} ${className}`}
    >
      <rect width="400" height="540" rx="4" fill="var(--zine-paper)" />
      <g
        fill="var(--zine-ink)"
        fontFamily="var(--font-heading)"
        fontWeight="800"
        fontSize="43"
        letterSpacing="-0.8"
      >
        <text x="28" y="66">What if we</text>
        <text x="28" y="110">could fund</text>
        <text x="28" y="154" fill="var(--zine-rose)">what we love?</text>
      </g>
      {SEEDS.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill={s.gold ? "var(--zine-gold)" : "var(--zine-rose)"}
        />
      ))}
      <g fill="var(--zine-ink)" fontFamily="var(--font-mono)" fontSize="14">
        <text x="28" y="518">love.fund</text>
        <text x="372" y="518" textAnchor="end">Issue 1</text>
      </g>
      <rect width="9" height="540" fill="var(--zine-ink)" opacity="0.12" />
    </svg>
  );
}
