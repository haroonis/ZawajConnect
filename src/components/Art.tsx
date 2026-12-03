import React from 'react';

/** The arch logo mark. */
export const Mark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.2">
      <path d="M5 26V12a9 9 0 0 1 18 0v14z" /><path d="M9 26v-9a5 5 0 0 1 10 0v9" /><path d="M14 3v2" />
    </g>
  </svg>
);

/** Small diamond ornament between two rules. */
export const Ornament: React.FC<{ className?: string }> = ({ className = 'w-16 h-3.5' }) => (
  <svg viewBox="0 0 64 14" className={className} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1">
      <path d="M0 7h24M40 7h24" /><path d="M32 1l6 6-6 6-6-6z" /><circle cx="32" cy="7" r="1.6" fill="currentColor" />
    </g>
  </svg>
);

/** Line drawing of a family sitting room: arched window, two armchairs, a dallah and cups. */
export const Room: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 460 400" className={className} role="img" aria-label="A quiet family sitting room with two armchairs and coffee served on a low table">
    <rect width="460" height="400" fill="var(--color-paper2)" />
    <g fill="none" stroke="var(--color-brass)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M150 300V128a80 80 0 0 1 160 0v172z" fill="var(--color-card)" />
      <path d="M162 300V130a68 68 0 0 1 136 0v170z" />
      <path d="M230 62v238M162 200h136" />
      <path d="M230 96l8 8-8 8-8-8z" />
      <path d="M84 0v58" /><path d="M76 58h16l6 14-6 26H76l-6-26z" /><path d="M84 98v8" /><path d="M78 72h12" />
      <path d="M20 342h420" />
      <ellipse cx="230" cy="348" rx="170" ry="12" />
      <path d="M44 300v-62c0-22 14-34 34-34s34 12 34 34v62" />
      <path d="M34 312v-46c0-8 10-10 14-2v38h60v-38c4-8 14-6 14 2v46z" fill="var(--color-card)" />
      <path d="M44 312l-4 28M112 312l4 28" />
      <path d="M348 300v-62c0-22 14-34 34-34s34 12 34 34v62" />
      <path d="M338 312v-46c0-8 10-10 14-2v38h60v-38c4-8 14-6 14 2v46z" fill="var(--color-card)" />
      <path d="M348 312l-4 28M416 312l4 28" />
      <ellipse cx="230" cy="296" rx="56" ry="8" fill="var(--color-card)" />
      <path d="M230 304v34M212 340h36" />
      <path d="M216 290c-8-14-4-28 6-32l1-8c0-5 14-5 14 0l1 8c10 4 14 18 6 32z" fill="var(--color-card)" />
      <path d="M229 242v-4" /><circle cx="229" cy="236" r="2" />
      <path d="M218 270c-10-4-14-10-18-18" /><path d="M240 262c10 0 10 20 0 22" />
      <path d="M252 290l2-8h10l2 8z" /><path d="M188 290l2-8h10l2 8z" /><path d="M266 290c0 6 20 6 20 0z" />
      <path d="M432 342v-26h-16v26" /><path d="M424 316c0-30 6-50 14-64M424 300c-12-8-16-22-14-34M424 290c10-6 14-16 14-26" />
    </g>
  </svg>
);
