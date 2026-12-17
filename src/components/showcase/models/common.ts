import type { Material } from "@/data/models";

export type Progress = { current: number };

/** Profile dimensions per material (metres). Indicative proportions for visualisation only. */
export const profileSpec = (material: Material, kind: "window" | "door" = "window") => {
  const door = kind === "door";
  return material === "aluminium"
    ? { fs: door ? 0.06 : 0.05, fd: door ? 0.11 : 0.085, ss: door ? 0.065 : 0.052, radius: 0.0025, beads: false }
    : { fs: door ? 0.08 : 0.07, fd: door ? 0.11 : 0.1, ss: door ? 0.1 : 0.078, radius: 0.009, beads: true };
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Smooth ease for mechanism motion. */
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Map a sub-range of overall progress onto 0..1. */
export const phase = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
