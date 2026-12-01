import React from 'react';

export function AtsScoreRing({ score = 0, band, size = 84, strokeWidth = 7 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    band?.color ||
    (clamped >= 90
      ? '#15803D'
      : clamped >= 75
        ? '#16A34A'
        : clamped >= 50
          ? '#D97706'
          : '#DC2626');

  const label =
    band?.label ||
    (clamped >= 90 ? 'Excellent' : clamped >= 75 ? 'Good' : clamped >= 50 ? 'Fair' : 'Needs work');

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`ATS score ${clamped} out of 100, ${label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.35s ease, stroke 0.35s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-bold leading-none text-slate-900 dark:text-white">{clamped}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mt-0.5">
          / 100
        </span>
      </div>
    </div>
  );
}
