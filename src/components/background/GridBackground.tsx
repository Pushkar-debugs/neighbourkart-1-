import React from 'react';

export default function GridBackground(){
  return (
    <svg className="nk-grid" viewBox="0 0 800 800" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <linearGradient id="g1" x1="0" x2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="none" />
      <g stroke="url(#g1)" strokeWidth="0.6">
        {Array.from({ length: 40 }).map((_, i) => (
          <line key={`h-${i}`} x1={0} y1={(i / 40) * 800} x2={800} y2={(i / 40) * 800} />
        ))}
        {Array.from({ length: 40 }).map((_, i) => (
          <line key={`v-${i}`} x1={(i / 40) * 800} y1={0} x2={(i / 40) * 800} y2={800} />
        ))}
      </g>
    </svg>
  );
}
