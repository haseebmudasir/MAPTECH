import * as THREE from "three";
import type { FrameFinish, Material } from "@/data/models";

/** Physically based materials shared by every procedural model. */
export function makeFrameMaterial(finish: FrameFinish, material: Material) {
  const m = new THREE.MeshPhysicalMaterial({
    color: finish.color,
    metalness: finish.metalness,
    roughness: finish.roughness,
    envMapIntensity: material === "aluminium" ? 1.15 : 0.7,
  });
  if (material === "upvc") {
    // Satin plastic: a faint clearcoat gives the soft sheen of extruded uPVC.
    m.clearcoat = 0.35;
    m.clearcoatRoughness = 0.55;
  } else {
    m.clearcoat = 0.15;
    m.clearcoatRoughness = 0.3;
  }
  return m;
}

export const sharedMaterials = () => ({
  glass: new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#c4d6d4"),
    metalness: 0,
    roughness: 0.03,
    transparent: true,
    opacity: 0.17,
    ior: 1.52,
    reflectivity: 0.6,
    specularIntensity: 1,
    envMapIntensity: 0.9,
    depthWrite: false,
    side: THREE.DoubleSide,
  }),
  rubber: new THREE.MeshStandardMaterial({ color: "#16191a", roughness: 0.85, metalness: 0 }),
  spacer: new THREE.MeshStandardMaterial({ color: "#8d9396", roughness: 0.4, metalness: 0.9 }),
  steel: new THREE.MeshPhysicalMaterial({ color: "#c7cbcc", roughness: 0.22, metalness: 1, envMapIntensity: 1.3 }),
  darkSteel: new THREE.MeshPhysicalMaterial({ color: "#2c3134", roughness: 0.3, metalness: 0.9, envMapIntensity: 1.1 }),
  track: new THREE.MeshPhysicalMaterial({ color: "#9aa0a2", roughness: 0.35, metalness: 1, envMapIntensity: 1 }),
});

export type SharedMaterials = ReturnType<typeof sharedMaterials>;
