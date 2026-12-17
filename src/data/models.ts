/**
 * Interactive 3D showcase models.
 *
 * Every model is currently built procedurally in code (see
 * components/showcase/models). To swap in a Blender export:
 *   1. Export a .glb into /public/models/ with mesh names that follow
 *      the convention in README (Frame, Sash, Glass, Handle, Hinge, Track).
 *   2. Add an animation clip named "Open" that drives the real mechanism.
 *   3. Set `glb` below, e.g. glb: "/models/alu-sliding-window.glb".
 * The showcase will then load the GLB instead of the procedural model.
 */

import { images, type Img } from "./images";

export type Mechanism = "sliding" | "casement" | "hinged-door" | "sliding-door";
export type Material = "aluminium" | "upvc";

export type FrameFinish = { id: string; label: string; color: string; metalness: number; roughness: number };

export type ModelId =
  | "alu-sliding-window"
  | "alu-casement-window"
  | "upvc-sliding-window"
  | "upvc-casement-window"
  | "alu-sliding-door"
  | "upvc-door";

export type ShowcaseModel = {
  id: ModelId;
  name: string;
  short: string;
  material: Material;
  mechanism: Mechanism;
  /** Nominal size in metres (width × height), used to build the placeholder geometry. */
  size: [number, number];
  description: string;
  /** Optional Blender GLB — replaces the procedural model when set. */
  glb?: string;
  /** Static image shown when WebGL is unavailable. */
  fallback: Img;
  finishes: FrameFinish[];
};

export const aluminiumFinishes: FrameFinish[] = [
  { id: "silver", label: "Anodised Silver", color: "#b8bec0", metalness: 1, roughness: 0.32 },
  { id: "charcoal", label: "Charcoal", color: "#2b3033", metalness: 0.6, roughness: 0.42 },
  { id: "bronze", label: "Bronze", color: "#8a6440", metalness: 0.85, roughness: 0.35 },
];

export const upvcFinishes: FrameFinish[] = [
  { id: "white", label: "White", color: "#ecebe6", metalness: 0, roughness: 0.42 },
  { id: "anthracite", label: "Anthracite Grey", color: "#3c4245", metalness: 0, roughness: 0.5 },
  { id: "cream", label: "Cream", color: "#e9e1cf", metalness: 0, roughness: 0.45 },
];

export const showcaseModels: ShowcaseModel[] = [
  {
    id: "alu-sliding-window",
    name: "Aluminium Sliding Window",
    short: "Alu Sliding",
    material: "aluminium",
    mechanism: "sliding",
    size: [1.5, 1.15],
    description: "Two sashes on a dual track. The inner sash slides horizontally past the fixed outer sash.",
    fallback: images.whiteVilla,
    finishes: aluminiumFinishes,
  },
  {
    id: "alu-casement-window",
    name: "Aluminium Casement Window",
    short: "Alu Casement",
    material: "aluminium",
    mechanism: "casement",
    size: [0.9, 1.3],
    description: "Side-hung sash. The lever handle unlocks first, then the sash swings outward on its hinges.",
    fallback: images.bathroom,
    finishes: aluminiumFinishes,
  },
  {
    id: "upvc-sliding-window",
    name: "uPVC Sliding Window",
    short: "uPVC Sliding",
    material: "upvc",
    mechanism: "sliding",
    size: [1.5, 1.15],
    description: "Deeper multi-chamber uPVC profiles with a sash that slides along the bottom track.",
    fallback: images.brightInterior,
    finishes: upvcFinishes,
  },
  {
    id: "upvc-casement-window",
    name: "uPVC Casement Window",
    short: "uPVC Casement",
    material: "upvc",
    mechanism: "casement",
    size: [0.9, 1.3],
    description: "Side-hung uPVC sash with a lever handle and visible butt hinges.",
    fallback: images.apartments,
    finishes: upvcFinishes,
  },
  {
    id: "alu-sliding-door",
    name: "Aluminium Sliding Door",
    short: "Alu Sliding Door",
    material: "aluminium",
    mechanism: "sliding-door",
    size: [2.4, 2.15],
    description: "Full-height patio door. The active panel runs on rollers along the floor track.",
    fallback: images.livingSliding,
    finishes: aluminiumFinishes,
  },
  {
    id: "upvc-door",
    name: "uPVC Hinged Door",
    short: "uPVC Door",
    material: "upvc",
    mechanism: "hinged-door",
    size: [1.0, 2.1],
    description: "Glazed entrance door on three hinges. The lever handle turns, then the leaf swings inward.",
    fallback: images.timberHouse,
    finishes: upvcFinishes,
  },
];

export const getModel = (id: ModelId) => showcaseModels.find((m) => m.id === id)!;
