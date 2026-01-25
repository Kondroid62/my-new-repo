"use client";

import React from "react";

interface IconProps {
  size?: number | string;
  className?: string;
  strokeWidth?: number;
}

export default function RotateClockwiseIcon({ size = 24, className = "", strokeWidth = 2 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M21 12a9 9 0 1 0-3.8 6.2" />
      <path d="M21 3v6h-6" />
    </svg>
  );
}
