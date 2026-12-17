"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { FrameFinish, Material } from "@/data/models";
import { makeFrameMaterial, sharedMaterials } from "../materials";
import { Member, OuterFrame, PullHandle, Sash, Track } from "../parts";
import { ease, profileSpec, type Progress } from "./common";

/**
 * Two-panel sliding window or patio door on a dual track.
 * The room-side panel runs on the front track and slides past the fixed outer panel.
 * Origin: bottom centre of the outer frame.
 */
export function SlidingUnit({
  w,
  h,
  kind,
  material,
  finish,
  progress,
}: {
  w: number;
  h: number;
  kind: "window" | "door";
  material: Material;
  finish: FrameFinish;
  progress: Progress;
}) {
  const m = useMemo(() => sharedMaterials(), []);
  const frameMat = useMemo(() => makeFrameMaterial(finish, material), [finish, material]);
  const { fs, fd, ss, radius, beads } = profileSpec(material, kind);

  const innerW = w - fs * 2;
  const innerH = h - fs * 2;
  const panelW = innerW / 2 + ss / 2;
  const panelH = innerH - 0.012;
  const sd = fd * 0.36;
  const zFront = fd * 0.22;
  const zBack = -fd * 0.22;
  const closedX = -innerW / 2 + panelW / 2;
  const travel = (innerW - panelW) * 0.94;

  const slider = useRef<THREE.Group>(null);
  useFrame(() => {
    if (slider.current) slider.current.position.x = closedX + travel * ease(progress.current);
  });

  const hardware = finish.metalness > 0.5 ? m.steel : m.darkSteel;

  return (
    <group position={[0, h / 2, 0]} name={kind === "door" ? "SlidingDoor" : "SlidingWindow"}>
      <OuterFrame w={w} h={h} section={fs} depth={fd} material={frameMat} radius={radius} />
      <group position={[0, -h / 2 + fs, 0]}>
        <Track w={innerW} z={[zFront, zBack]} depth={fd * 0.9} m={m} height={kind === "door" ? 0.016 : 0.012} />
      </group>
      <Member size={[innerW, 0.008, fd * 0.8]} position={[0, h / 2 - fs - 0.004, 0]} material={m.track} />

      <group position={[innerW / 2 - panelW / 2, 0.004, zBack]} name="FixedPanel">
        <Sash w={panelW} h={panelH} section={ss} depth={sd} frame={frameMat} m={m} radius={radius} beads={beads} />
      </group>

      <group ref={slider} position={[closedX, 0.004, zFront]} name="SlidingPanel">
        <Sash w={panelW} h={panelH} section={ss} depth={sd} frame={frameMat} m={m} radius={radius} beads={beads} />
        <group position={[-panelW / 2 + ss / 2, kind === "door" ? -0.05 : 0, sd / 2]}>
          {kind === "door" ? <PullHandle m={m} bar length={0.6} material={hardware} /> : <PullHandle m={m} length={0.16} material={hardware} />}
        </group>
        <Member size={[0.014, 0.05, 0.012]} position={[panelW / 2 - ss / 2, kind === "door" ? -0.05 : 0, sd / 2 + 0.006]} material={m.darkSteel} radius={0.003} />
        {kind === "door" && (
          // Rollers under the sliding panel
          <group position={[0, -panelH / 2 - 0.004, 0]}>
            {[-panelW / 2 + 0.12, panelW / 2 - 0.12].map((x) => (
              <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.darkSteel}>
                <cylinderGeometry args={[0.012, 0.012, 0.01, 20]} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
}
