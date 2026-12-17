/**
 * The 3D house: a simple modern two-storey house fitted with the MAPTECH range.
 * Each opening points at a showcase model, so the house and the single-product
 * showcase always use the same geometry, finishes and mechanisms.
 *
 * Coordinates are metres. The front facade faces +Z; x runs left to right.
 * `wall` names the wall the opening sits in (see HouseCanvas for wall layout).
 */

import type { ModelId } from "./models";

export type HouseWall = "front" | "upperFront" | "left";

export type HouseOpening = {
  id: string;
  /** Where it is in the home, in plain words. */
  room: string;
  modelId: ModelId;
  wall: HouseWall;
  /** Horizontal position of the opening's centre along its wall. */
  x: number;
  /** Height of the bottom of the opening above that floor's level. */
  sill: number;
};

export const houseOpenings: HouseOpening[] = [
  { id: "living", room: "Living room", modelId: "alu-sliding-door", wall: "front", x: -1.9, sill: 0 },
  { id: "entrance", room: "Front entrance", modelId: "upvc-door", wall: "front", x: 1.25, sill: 0 },
  { id: "study", room: "Study", modelId: "alu-casement-window", wall: "front", x: 3.25, sill: 0.85 },
  { id: "kitchen", room: "Kitchen", modelId: "alu-sliding-window", wall: "left", x: 0.2, sill: 1.0 },
  { id: "bedroom", room: "Main bedroom", modelId: "upvc-sliding-window", wall: "upperFront", x: -0.9, sill: 0.9 },
  { id: "bath", room: "Bathroom", modelId: "upvc-casement-window", wall: "upperFront", x: 1.45, sill: 1.05 },
];
