import React, { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";

// Lets a scene designed for N frames play in fewer frames: all its animation runs faster.
const Ctx = createContext(1);
export const TimeScale: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <Ctx.Provider value={k}>{children}</Ctx.Provider>
);
export const useTimeScale = () => useContext(Ctx);
export const useSceneFrame = () => useCurrentFrame() * useContext(Ctx);
