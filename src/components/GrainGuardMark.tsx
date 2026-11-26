import React from 'react';

interface GrainGuardMarkProps {
  className?: string;
}

export const GrainGuardMark: React.FC<GrainGuardMarkProps> = ({ className = 'w-16 h-16' }) => {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Grain Guard Emblem"
    >
      {/* Protective hexagonal shield */}
      <path
        d="M40 6L68 19V42C68 57.5 55.8 69.2 40 74C24.2 69.2 12 57.5 12 42V19L40 6Z"
        stroke="#E5A93C"
        strokeWidth="2.2"
        fill="rgba(229, 169, 60, 0.08)"
      />
      {/* Central grain stalk spine */}
      <path
        d="M40 58V22"
        stroke="#F4F1EA"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Paired grain kernels */}
      <path
        d="M40 48C34 46 30 41 30 35C35 35 39 39 40 45"
        stroke="#E5A93C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M40 48C46 46 50 41 50 35C45 35 41 39 40 45"
        stroke="#E5A93C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M40 37C35 35 32 30.5 32 25.5C36.5 25.5 39.5 29 40 34"
        stroke="#E5A93C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M40 37C45 35 48 30.5 48 25.5C43.5 25.5 40.5 29 40 34"
        stroke="#E5A93C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top AI sensor node */}
      <circle cx="40" cy="18" r="3.2" fill="#E5A93C" />
      <circle cx="28" cy="22" r="1.8" fill="#10B981" />
      <circle cx="52" cy="22" r="1.8" fill="#10B981" />
    </svg>
  );
};
