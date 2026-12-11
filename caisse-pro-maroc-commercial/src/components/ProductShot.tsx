import React from "react";
import { Img, staticFile } from "remotion";

// Shows the real product photo untouched (no filters, no redraw) in a soft studio frame.
export const ProductShot: React.FC<{ src: string; width: number; aspect: number; style?: React.CSSProperties; radius?: number }> = ({
  src, width, aspect, style, radius = 44,
}) => (
  <div
    style={{
      position: "absolute", width, height: width / aspect, borderRadius: radius, overflow: "hidden",
      boxShadow: "0 50px 120px rgba(20,50,71,0.18), 0 10px 30px rgba(7,143,190,0.10)",
      background: "#fff", ...style,
    }}
  >
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
  </div>
);
