import React from "react";

export const GlassPanel: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: "rgba(255,255,255,0.82)",
      backdropFilter: "blur(24px)",
      border: "1.5px solid rgba(255,255,255,0.95)",
      borderRadius: 36,
      boxShadow: "0 30px 80px rgba(7,143,190,0.16), 0 6px 18px rgba(20,50,71,0.06)",
      ...style,
    }}
  >
    {children}
  </div>
);
