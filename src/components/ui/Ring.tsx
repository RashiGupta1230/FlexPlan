// Shared Ring SVG progress indicator.
// Extracted from dashboard/page.tsx and stats/page.tsx to eliminate duplication.
// Fixes H5 from the audit.

import React from 'react';

interface RingProps {
  size?: number;
  strokeWidth?: number;
  value: number;
  max: number;
  color: string;
  /** Label for screen readers (e.g. "75 out of 100 vitality score") */
  ariaLabel?: string;
  children?: React.ReactNode;
}

export function Ring({
  size = 120,
  strokeWidth = 10,
  value,
  max,
  color,
  ariaLabel,
  children,
}: RingProps) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const clampedValue = Math.min(Math.max(value, 0), max);
  const offset = circ - (clampedValue / max) * circ;
  const percentage = Math.round((clampedValue / max) * 100);

  return (
    <div
      style={{ position: 'relative', width: size, height: size }}
      role="img"
      aria-label={ariaLabel ?? `${percentage}% progress`}
    >
      <svg
        width={size}
        height={size}
        style={{ transform: 'rotate(-90deg)' }}
        aria-hidden="true"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--bg-elevated)"
          strokeWidth={strokeWidth}
        />
        {/* Fill */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      {children && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-hidden="true"
        >
          {children}
        </div>
      )}
    </div>
  );
}
