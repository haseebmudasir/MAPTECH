"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { FrameFinish, Material } from "@/data/models";
import { makeFrameMaterial, sharedMaterials } from "../materials";
import { Hinge, LeverHandle, Member, Sash } from "../parts";
import { ease, phase, profileSpec, type Progress } from "./common";

const OPEN_ANGLE = THREE.MathUtils.degToRad(82);

/**
 * Hinged entrance door, hung on the right, opening inward (towards the viewer, +Z).
 * Sequence: lever presses down, the leaf swings on three hinges, the lever returns.
 * Origin: floor level, centre of the frame.
 */
export function HingedDoor({ w, h, material, finish, progress }: { w: number; h: number; material: Material; finish: FrameFinish; progress: Progress }) {
  const m = useMemo(() => sharedMaterials(), []);
  const frameMat = useMemo(() => makeFrameMaterial(finish, material), [finish, material]);
  const panelMat = useMemo(() => {
    const p = makeFrameMaterial(finish, material);
    p.roughness = Math.min(1, p.roughness + 0.08);
    return p;
  }, [finish, material]);
  const { fs, fd, ss, radius, beads } = profileSpec(material, "door");

  const sill = 0.03; // low threshold
  const innerW = w - fs * 2;
  const innerH = h - fs - sill;
  const leafW = innerW - 0.008;
  const leafH = innerH - 0.01;
  const ld = fd * 0.72;
  const pivot: [number, number, number] = [innerW / 2 - 0.004, sill + 0.005 + leafH / 2, fd / 2 - 0.004];

  const leaf = useRef<THREE.Group>(null);
  const leverIn = useRef<THREE.Group>(null);
  const leverOut = useRef<THREE.Group>(null);
  useFrame(() => {
    const t = progress.current;
    // Press down at the start, release once the leaf has cleared the frame.
    const press = ease(phase(t, 0, 0.15)) * (1 - ease(phase(t, 0.45, 0.6)));
    const z = -0.55 * press;
    if (leverIn.current) leverIn.current.rotation.z = z;
    if (leverOut.current) leverOut.current.rotation.z = z;
    if (leaf.current) leaf.current.rotation.y = OPEN_ANGLE * ease(phase(t, 0.12, 1));
  });

  const hardware = finish.id === "white" || finish.id === "cream" || finish.metalness > 0.5 ? m.steel : m.darkSteel;
  const handleY = 1.02 - (sill + 0.005 + leafH / 2);

  return (
    <group name="HingedDoor">
      {/* Frame: head, jambs and a low threshold */}
      <Member size={[w, fs, fd]} position={[0, h - fs / 2, 0]} material={frameMat} radius={radius} />
      <Member size={[fs, h - fs, fd]} position={[-w / 2 + fs / 2, (h - fs) / 2, 0]} material={frameMat} radius={radius} />
      <Member size={[fs, h - fs, fd]} position={[w / 2 - fs / 2, (h - fs) / 2, 0]} material={frameMat} radius={radius} />
      <Member size={[innerW, sill, fd * 1.15]} position={[0, sill / 2, 0]} material={m.track} radius={0.003} />

      {/* Three hinges on the right jamb */}
      {[leafH / 2 - 0.2, 0, -leafH / 2 + 0.25].map((y) => (
        <group key={y} position={[pivot[0] + 0.004, pivot[1] + y, pivot[2] + 0.008]}>
          <Hinge height={0.1} m={m} finish={hardware} />
        </group>
      ))}

      <group ref={leaf} position={pivot} name="Leaf">
        <group position={[-leafW / 2, 0, -ld / 2]}>
          <Sash w={leafW} h={leafH} section={ss} depth={ld} frame={frameMat} m={m} radius={radius} beads={beads} midRail={{ y: leafH * 0.42, panel: panelMat }} />
          {/* Room-side lever */}
          <group position={[-leafW / 2 + ss / 2, handleY, ld / 2]}>
            <LeverHandle ref={leverIn} m={m} length={0.13} material={hardware} />
          </group>
          {/* Outside lever, mirrored */}
          <group position={[-leafW / 2 + ss / 2, handleY, -ld / 2]} rotation={[0, Math.PI, 0]}>
            <LeverHandle ref={leverOut} m={m} length={0.13} material={hardware} flip />
          </group>
        </group>
      </group>
    </group>
  );
}
