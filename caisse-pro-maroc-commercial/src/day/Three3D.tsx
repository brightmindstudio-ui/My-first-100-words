import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, interpolateColors, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { COLORS } from "../data/brand";
import { useLayout } from "../animations/layout";
import { useDay } from "./DayContext";
import { DayKey } from "./timeline";

// ---------- 3D layer: hero clock, rewind tunnel, floating particles ----------
// (The real products are never modelled in 3D: they stay as the original photos.)

const RED = "#E5484D";

type Pose = { x: number; y: number; s: number };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const mix = (a: Pose, b: Pose, t: number): Pose => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t });

const clockPose = (key: DayKey, p: number, landscape: boolean): Pose => {
  const hero: Pose = landscape ? { x: -2.1, y: 0.15, s: 0.8 } : { x: 0, y: 1.15, s: 0.36 };
  const test: Pose = landscape ? { x: 0, y: 0.5, s: 0.8 } : { x: 0, y: 0.85, s: 0.42 };
  const corner: Pose = landscape ? { x: 3.9, y: 2.1, s: 0 } : { x: 1.1, y: 2.3, s: 0 };
  switch (key) {
    case "hook": return mix({ ...hero, s: hero.s * 0.85 }, hero, interpolate(p, [0, 0.4], [0, 1], clamp));
    case "rewind": return { ...hero, s: hero.s * (1 + Math.sin(p * Math.PI) * 0.08) };
    case "morning": return mix(hero, corner, interpolate(p, [0, 0.3], [0, 1], clamp));
    case "loop2": {
      const inn = mix(corner, test, interpolate(p, [0, 0.22], [0, 1], clamp));
      return mix(inn, { ...test, s: 0 }, interpolate(p, [0.9, 1], [0, 1], clamp));
    }
    case "reveal": return mix({ ...test, s: 0 }, test, interpolate(p, [0.62, 0.72], [0, 1], clamp));
    default: return { ...corner, s: 0 };
  }
};

const Clock: React.FC = () => {
  const f = useCurrentFrame();
  const { landscape } = useLayout();
  const { key, p, minutes, tension } = useDay();
  const pose = clockPose(key, p, landscape);
  const ok = key === "reveal" ? 0.4 : 0;
  const rim = key === "reveal" ? COLORS.green : interpolateColors(tension, [0, 1], [COLORS.blue, RED]);
  const minuteA = -((minutes % 60) / 60) * Math.PI * 2;
  const hourA = -(((minutes / 60) % 12) / 12) * Math.PI * 2;
  const wobble = Math.sin(f / 45) * 0.12;
  const shake = tension > 0.6 ? Math.sin(f * 2.3) * 0.015 * tension : 0;
  if (pose.s < 0.002) return null;
  return (
    <group position={[pose.x + shake, pose.y, 0]} scale={pose.s} rotation={[0.12 + Math.sin(f / 70) * 0.05, wobble - (landscape ? 0.15 : 0), 0]}>
      {/* body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.6, 1.6, 0.34, 128]} />
        <meshPhysicalMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.32} roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      {/* rim */}
      <mesh position={[0, 0, 0.05]}>
        <torusGeometry args={[1.62, 0.1, 40, 160]} />
        <meshStandardMaterial color={rim} emissive={rim} emissiveIntensity={0.35 + tension * 0.9} metalness={0.4} roughness={0.25} />
      </mesh>
      {/* outer glow ring */}
      <mesh position={[0, 0, -0.05]}>
        <ringGeometry args={[1.72, 2.25, 128]} />
        <meshBasicMaterial color={rim} transparent opacity={0.10 + tension * 0.25} side={THREE.DoubleSide} />
      </mesh>
      {/* ticks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const major = i % 3 === 0;
        return (
          <mesh key={i} position={[Math.sin(a) * 1.3, Math.cos(a) * 1.3, 0.19]} rotation={[0, 0, -a]}>
            <boxGeometry args={[major ? 0.08 : 0.05, major ? 0.3 : 0.16, 0.03]} />
            <meshStandardMaterial color={major ? COLORS.navy : "#8FA5B5"} />
          </mesh>
        );
      })}
      {/* hour hand */}
      <group rotation={[0, 0, hourA]} position={[0, 0, 0.22]}>
        <mesh position={[0, 0.38, 0]}>
          <boxGeometry args={[0.11, 0.85, 0.05]} />
          <meshStandardMaterial color={COLORS.navy} roughness={0.4} />
        </mesh>
      </group>
      {/* minute hand */}
      <group rotation={[0, 0, minuteA]} position={[0, 0, 0.27]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[0.07, 1.2, 0.04]} />
          <meshStandardMaterial color={rim} emissive={rim} emissiveIntensity={0.25} roughness={0.3} />
        </mesh>
      </group>
      {/* center cap */}
      <mesh position={[0, 0, 0.31]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.06, 40]} />
        <meshStandardMaterial color={COLORS.green} emissive={COLORS.green} emissiveIntensity={0.3 + ok} />
      </mesh>
    </group>
  );
};

const Particles: React.FC = () => {
  const f = useCurrentFrame();
  const { night } = useDay();
  const geo = useMemo(() => {
    let seed = 11;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const pts = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) { pts[i * 3] = r() * 7; pts[i * 3 + 1] = r() * 7; pts[i * 3 + 2] = r() * 4 - 3; }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    return g;
  }, []);
  return (
    <points geometry={geo} rotation={[0, f * 0.0015, 0]} position={[0, Math.sin(f / 90) * 0.15, 0]}>
      <pointsMaterial size={0.035} color={night > 0.5 ? "#9FD8F0" : COLORS.blue} transparent opacity={0.25 + night * 0.45} sizeAttenuation />
    </points>
  );
};

const Tunnel: React.FC = () => {
  const { key, p } = useDay();
  const { landscape } = useLayout();
  if (key !== "rewind") return null;
  const k = Math.sin(p * Math.PI); // fade in/out
  return (
    <group position={[landscape ? -2.1 : 0, landscape ? 0.15 : 1.15, 0]}>
      {Array.from({ length: 18 }).map((_, i) => {
        // rings rush AWAY from the camera: rewinding time
        const z = 6 - (((i * 2.4 + p * 60) % 43));
        const near = interpolate(z, [-37, -10, 4, 6], [0, 1, 1, 0], clamp);
        const c = i % 3 === 0 ? COLORS.green : COLORS.blue;
        return (
          <mesh key={i} position={[0, 0, z]} rotation={[0, 0, i * 0.4 + p * 3]}>
            <torusGeometry args={[1.45, 0.02, 8, 96]} />
            <meshBasicMaterial color={c} transparent opacity={k * near * 0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Three3D: React.FC = () => {
  const { W, H } = useLayout();
  return (
    <ThreeCanvas width={W} height={H} style={{ position: "absolute", inset: 0 }}
      camera={{ fov: 35, position: [0, 0, 8], near: 0.1, far: 100 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      <directionalLight position={[-4, -2, 3]} intensity={0.6} color={"#CFE7F6"} />
      <Particles />
      <Tunnel />
      <Clock />
    </ThreeCanvas>
  );
};
