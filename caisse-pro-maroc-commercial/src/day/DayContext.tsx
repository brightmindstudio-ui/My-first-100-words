import React, { createContext, useContext } from "react";
import { interpolate, interpolateColors } from "remotion";
import { COLORS } from "../data/brand";
import { DayKey, sceneAt, storyMinutes } from "./timeline";

export type DayState = {
  key: DayKey; p: number; minutes: number; hour: number;
  night: number; // 0 day … 1 night
  tension: number; // 0 … 1 (the 13:00 rush)
  ink: string; // text color readable on the current sky
  sub: string; // secondary text color
};

const nightAt = (h: number) => interpolate(h, [0, 6, 8, 17, 19, 20.5, 24], [1, 1, 0, 0, 0.55, 1, 1]);

export const computeDay = (frame: number): DayState => {
  const { key, p } = sceneAt(frame);
  const minutes = storyMinutes(key, p);
  const hour = minutes / 60;
  const night = key === "brand" ? 0 : nightAt(hour);
  const tension =
    key === "loop2" ? interpolate(p, [0.45, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : key === "rush" ? interpolate(p, [0, 0.6], [0.7, 0.25], { extrapolateRight: "clamp" })
    : key === "flow" ? interpolate(p, [0, 0.7], [0.25, 0], { extrapolateRight: "clamp" }) : 0;
  return {
    key, p, minutes, hour, night, tension,
    ink: interpolateColors(night, [0, 1], [COLORS.navy, "#FFFFFF"]),
    sub: interpolateColors(night, [0, 1], [COLORS.muted, "#B9D4E4"]),
  };
};

const Ctx = createContext<DayState>(computeDay(0));
export const DayProvider: React.FC<{ value: DayState; children: React.ReactNode }> = ({ value, children }) => (
  <Ctx.Provider value={value}>{children}</Ctx.Provider>
);
export const useDay = () => useContext(Ctx);
