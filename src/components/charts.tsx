import type { DutyMatch, Verdict } from "@/lib/types";

export function Ring({ value, size = 132 }: { value: number; size?: number }) {
  const thick = 11;
  const radius = 50 - thick / 2;
  const around = 2 * Math.PI * radius;
  const filled = around * Math.min(1, Math.max(0, value / 100));
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`Score ${value} out of 100`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} fill="none" className="ring-track" strokeWidth={thick} />
        {filled > 0 ? (
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            className="ring-value"
            strokeWidth={thick}
            strokeLinecap="round"
            strokeDasharray={`${filled} ${around}`}
            transform="rotate(-90 50 50)"
          />
        ) : null}
      </svg>
      <span aria-hidden="true">
        <b>{value}</b>
        match
      </span>
    </div>
  );
}

export function ScoreBar({ score }: { score: number }) {
  const width = Math.max(0, Math.min(100, score));
  return (
    <div className="score-bar" role="img" aria-label={`Score ${score} out of 100`}>
      <i style={{ width: `${width}%` }} />
    </div>
  );
}

export function DutyBlocks({ duties }: { duties: DutyMatch[] }) {
  if (duties.length === 0) return null;
  return (
    <ol className="duty-blocks" aria-label="Duty matches">
      {duties.map((duty, index) => (
        <li key={`${duty.text}-${index}`} className={duty.verdict} title={`${duty.verdict}: ${duty.text}`}>
          <span>{index + 1}</span>
        </li>
      ))}
    </ol>
  );
}

export function VerdictMark({ verdict }: { verdict: Verdict }) {
  return <span className={`verdict ${verdict}`}>{verdict}</span>;
}

export function countsOf(duties: DutyMatch[]) {
  const counts = { yes: 0, partly: 0, no: 0 };
  for (const duty of duties) counts[duty.verdict] += 1;
  return counts;
}
