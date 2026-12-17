"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { FrameFinish, Material } from "@/data/models";
import { makeFrameMaterial, sharedMaterials } from "../materials";
import { Hinge, LeverHandle, OuterFrame, Sash } from "../parts";
import { ease, phase, profileSpec, type Progress } from "./common";

const OPEN_ANGLE = THREE.MathUtils.degToRad(78);

/**
 * Side-hung casement window, hinged on the left, opening outward (away from the room side, -Z).
 * Sequence: lever turns from locked (down) to unlocked (horizontal), then the sash swings on its hinges.
 * Origin: bottom centre of the outer frame.
 */
export function CasementWindow({ w, h, material, finish, progress }: { w: number; h: number; material: Material; finish: FrameFinish; progress: Progress }) {
  const m = useMemo(() => sharedMaterials(), []);
  const frameMat = useMemo(() => makeFrameMaterial(finish, material), [finish, material]);
  const { fs, fd, ss, radius, beads } = profileSpec(material);

  const innerW = w - fs * 2;
  const innerH = h - fs * 2;
  const sashW = innerW - 0.006;
  const sashH = innerH - 0.006;
  const sd = fd * 0.7;
  // Hinge axis: outer (exterior) face of the frame, at the left jamb.
  const pivot: [number, number, number] = [-innerW / 2 + 0.003, 0, -fd / 2 + 0.004];

  const leaf = useRef<THREE.Group>(null);
  const lever = useRef<THREE.Group>(null);
  useFrame(() => {
    const t = progress.current;
    if (lever.current) lever.current.rotation.z = Math.PI / 2 - (Math.PI / 2) * ease(phase(t, 0, 0.22));
    if (leaf.current) leaf.current.rotation.y = OPEN_ANGLE * ease(phase(t, 0.22, 1));
  });

  const hardware = material === "aluminium" && finish.metalness > 0.5 ? m.steel : material === "upvc" && finish.id === "white" ? m.steel : m.darkSteel;

  return (
    <group position={[0, h / 2, 0]} name="CasementWindow">
      <OuterFrame w={w} h={h} section={fs} depth={fd} material={frameMat} radius={radius} />

      {/* Hinge knuckles on the frame side */}
      {[sashH / 2 - 0.16, -sashH / 2 + 0.16].map((y) => (
        <group key={y} position={[pivot[0] - 0.004, y, pivot[2] - 0.006]}>
          <Hinge height={0.09} m={m} />
        </group>
      ))}

      <group ref={leaf} position={pivot} name="Sash">
        <group position={[sashW / 2, 0, sd / 2]}>
          <Sash w={sashW} h={sashH} section={ss} depth={sd} frame={frameMat} m={m} radius={radius} beads={beads} />
          <group position={[sashW / 2 - ss / 2, 0, sd / 2]}>
            <LeverHandle ref={lever} m={m} length={0.1} material={hardware} flip plate={false} />
          </group>
        </group>
      </group>
    </group>
  );
}
