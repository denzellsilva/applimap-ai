interface MatchScoreProps {
  score?: number;
}

export function MatchScore({ score }: MatchScoreProps) {
  const normalizedScore =
    typeof score === "number" ? Math.min(100, Math.max(0, score)) : undefined;
  const circumference = 2 * Math.PI * 45;
  const dashOffset =
    normalizedScore === undefined
      ? circumference
      : circumference * (1 - normalizedScore / 100);

  return (
    <div
      aria-label={
        normalizedScore === undefined
          ? "Match score is being generated"
          : `Resume match score: ${Math.round(normalizedScore)}%`
      }
      className="relative size-32 shrink-0"
      role="img"
    >
      <svg
        aria-hidden="true"
        className="-rotate-90"
        fill="none"
        viewBox="0 0 100 100"
      >
        <circle
          className="stroke-muted"
          cx="50"
          cy="50"
          r="45"
          strokeWidth="8"
        />
        <circle
          className="stroke-amber-500 transition-[stroke-dashoffset] duration-700 ease-out"
          cx="50"
          cy="50"
          r="45"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          strokeWidth="8"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold tabular-nums">
        {normalizedScore === undefined
          ? "--"
          : `${Math.round(normalizedScore)}%`}
      </span>
    </div>
  );
}
