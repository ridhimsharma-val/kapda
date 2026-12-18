import React from 'react';

interface KapdaLogoProps {
  className?: string;
  size?: number;
}

export const KapdaLogo: React.FC<KapdaLogoProps> = ({ className = '', size = 24 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block select-none ${className}`}
      aria-hidden="true"
    >
      {/* Top Bar (Shirorekha) */}
      <line
        x1="19"
        y1="28"
        x2="81"
        y2="28"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="square"
      />
      {/* Vertical Center Stem */}
      <line
        x1="50"
        y1="28"
        x2="50"
        y2="75"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="square"
      />
      {/* Left Circular Loop */}
      <circle
        cx="35"
        cy="52"
        r="15"
        stroke="currentColor"
        strokeWidth="6.5"
      />
      {/* Right Open Arc / Hook */}
      <path
        d="M 50 52 A 15 15 0 1 1 60.5 66.3"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="square"
        fill="none"
      />
    </svg>
  );
};
