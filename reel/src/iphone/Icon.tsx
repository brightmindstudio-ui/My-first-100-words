import React from "react";
const D: Record<string, React.ReactNode> = {
  search: <><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4-4" /></>,
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  cart: <><circle cx="8" cy="21" r="1.2" /><circle cx="19" cy="21" r="1.2" /><path d="M2 2.5h2.4l2.7 12.7a2 2 0 0 0 2 1.6h9.4a2 2 0 0 0 2-1.6L22 7H5.2" /></>,
  left: <path d="m15 18-6-6 6-6" />, right: <path d="m9 18 6-6-6-6" />, close: <path d="M18 6 6 18M6 6l12 12" />,
  mic: <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M19 11a7 7 0 0 1-14 0M12 18v4" /></>,
  lock: <><rect x="4" y="11" width="16" height="10" rx="2.5" fill="currentColor" /><path d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" /></>,
  share: <><path d="M8 9H6a1.5 1.5 0 0 0-1.5 1.5v9A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 18 9h-2M12 15V2.5M8 6l4-3.8L16 6" /></>,
  book: <path d="M12 6.5C10 4.6 7 4 2.5 4v14.5c4.5 0 7.5.6 9.5 2.5 2-1.900 5-2.500 9.500-2.500V4C17 4 14 4.600 12 6.500Zm0 0V21" />,
  tabs: <><rect x="3" y="7.500" width="13.500" height="13.500" rx="3" /><path d="M7.500 4.500A2 2 0 0 1 9.300 3H18a3 3 0 0 1 3 3v8.700a2 2 0 0 1-1.500 1.800" /></>,
  reload: <><path d="M20 12a8 8 0 1 1-2.500-5.800L20 8.500" /><path d="M20 3.500v5h-5" /></>,
  globe: <><circle cx="12" cy="12" r="9.500" /><path d="M2.500 12h19M12 2.500c3 3 3.800 6 3.800 9.500s-.8 6.500-3.800 9.500c-3-3-3.800-6-3.800-9.500S9 5.500 12 2.500Z" /></>,
  check: <path d="m4.500 12.500 5 5 10-11" />,
  box: <><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" /><path d="m3 8 9 5 9-5M12 13v8" /></>,
  calendar: <><rect x="3" y="4.500" width="18" height="17" rx="3" /><path d="M3 10h18M8 2.500v4M16 2.500v4" /></>,
  layers: <><path d="m12 2.500 9.500 5L12 12.500 2.500 7.500 12 2.500Z" /><path d="m2.500 12.500 9.500 5 9.500-5M2.500 17l9.500 5 9.500-5" /></>,
  phone: <path d="M21.500 16.800v3a2 2 0 0 1-2.200 2A19.500 19.500 0 0 1 2.200 4.700a2 2 0 0 1 2-2.200h3a2 2 0 0 1 2 1.700c.1.900.400 1.900.700 2.800a2 2 0 0 1-.500 2.100L8.200 10.300a16 16 0 0 0 6 6l1.200-1.200a2 2 0 0 1 2.100-.500c.900.300 1.800.600 2.800.700a2 2 0 0 1 1.200 1.500Z" />,
  sparkle: <path d="M12 3l2 6.500L20.500 12 14 14.500 12 21l-2-6.500L3.500 12 10 9.500 12 3Z" />,
  store: <><path d="M4 11v9h16v-9M2.500 8 5 3.500h14L21.500 8a3 3 0 0 1-6.300 0 3.200 3.200 0 0 1-6.400 0 3 3 0 0 1-6.300 0ZM9.500 20v-5.500h5V20" /></>,
  dots: <><circle cx="5" cy="12" r="1.300" fill="currentColor" /><circle cx="12" cy="12" r="1.300" fill="currentColor" /><circle cx="19" cy="12" r="1.300" fill="currentColor" /></>,
  unlock: <><rect x="4" y="11" width="16" height="10" rx="2.5" fill="currentColor" /><path d="M7.500 11V7a4.500 4.500 0 0 1 8.700-1.600" /></>,
  up: <path d="M12 20V4M5 11l7-7 7 7" />,
};
export const Icon: React.FC<{ n: string; s?: number; w?: number; color?: string; style?: React.CSSProperties }> = ({ n, s = 24, w = 2, color, style }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0, color, ...style }}>{D[n]}</svg>
);
