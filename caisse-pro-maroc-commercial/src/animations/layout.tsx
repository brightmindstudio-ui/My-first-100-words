import React, { createContext, useContext } from "react";

// Vertical (9:16, Reels/TikTok) or landscape (16:9, YouTube) layout.
export type Layout = { landscape: boolean; W: number; H: number };
const Ctx = createContext<Layout>({ landscape: false, W: 1080, H: 1920 });
export const LayoutProvider: React.FC<{ landscape: boolean; children: React.ReactNode }> = ({ landscape, children }) => (
  <Ctx.Provider value={landscape ? { landscape, W: 1920, H: 1080 } : { landscape, W: 1080, H: 1920 }}>{children}</Ctx.Provider>
);
export const useLayout = () => useContext(Ctx);
/** pick(vertical, landscape) */
export const usePick = () => {
  const { landscape } = useContext(Ctx);
  return <T,>(v: T, l: T): T => (landscape ? l : v);
};
