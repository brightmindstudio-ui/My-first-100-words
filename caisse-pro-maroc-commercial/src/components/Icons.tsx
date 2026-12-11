import React from "react";

export const CheckIcon: React.FC<{ size?: number; color?: string; progress?: number }> = ({ size = 28, color = "#fff", progress = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M5 12.5l4.5 4.5L19 7.5" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={24} strokeDashoffset={24 * (1 - progress)} />
  </svg>
);

export const ReceiptIcon: React.FC<{ size?: number; color?: string }> = ({ size = 32, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z" />
    <path d="M9 8h6M9 12h6M9 16h3" />
  </svg>
);

export const ChefIcon: React.FC<{ size?: number; color?: string }> = ({ size = 32, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 13.9A4 4 0 0 1 7.5 6a5 5 0 0 1 9 0A4 4 0 0 1 18 13.9V20H6z" />
    <path d="M6 17h12" />
  </svg>
);
