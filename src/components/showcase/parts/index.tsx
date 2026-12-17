"use client";

/**
 * Reusable 3D parts. Units are metres; X = width, Y = height, Z = depth
 * (+Z faces the viewer / room side).
 */
import { RoundedBox } from "@react-three/drei";
import { forwardRef } from "react";
import * as THREE from "three";
import type { SharedMaterials } from "../materials";

type V3 = [number, number, number];

/** One extruded profile member. */
export function Member({ size, position, material, radius = 0.002 }: { size: V3; position: V3; material: THREE.Material; radius?: number }) {
  const r = Math.min(radius, Math.min(...size) / 2 - 0.0005);
  if (r <= 0.0006) {
    return (
      <mesh position={position} material={material} castShadow receiveShadow>
        <boxGeometry args={size} />
      </mesh>
    );
  }
  return <RoundedBox args={size} radius={r} smoothness={3} position={position} material={material} castShadow receiveShadow />;
}

/**
 * Rectangular frame made of four members (head, sill, two jambs),
 * centred on the origin.
 */
export function OuterFrame({
  w, h, section, depth, material, radius, sillSection,
}: { w: number; h: number; section: number; depth: number; material: THREE.Material; radius?: number; sillSection?: number }) {
  const sill = sillSection ?? section;
  const innerH = h - section - sill;
  return (
    <group name="Frame">
      <Member size={[w, section, depth]} position={[0, h / 2 - section / 2, 0]} material={material} radius={radius} />
      <Member size={[w, sill, depth]} position={[0, -h / 2 + sill / 2, 0]} material={material} radius={radius} />
      <Member size={[section, innerH, depth]} position={[-w / 2 + section / 2, (sill - section) / 2, 0]} material={material} radius={radius} />
      <Member size={[section, innerH, depth]} position={[w / 2 - section / 2, (sill - section) / 2, 0]} material={material} radius={radius} />
    </group>
  );
}

/** Double-glazed unit: two panes with a metal spacer bar between them. */
export function GlassUnit({ w, h, m, thickness = 0.024 }: { w: number; h: number; m: SharedMaterials; thickness?: number }) {
  const pane = 0.004;
  const sp = 0.008; // spacer bar visible width
  const gap = thickness - pane * 2;
  return (
    <group name="Glass">
      <mesh position={[0, 0, gap / 2 + pane / 2]} material={m.glass} renderOrder={2}>
        <boxGeometry args={[w, h, pane]} />
      </mesh>
      <mesh position={[0, 0, -gap / 2 - pane / 2]} material={m.glass} renderOrder={2}>
        <boxGeometry args={[w, h, pane]} />
      </mesh>
      {/* Spacer bar perimeter */}
      <group name="Spacer">
        <mesh position={[0, h / 2 - sp / 2, 0]} material={m.spacer}><boxGeometry args={[w, sp, gap]} /></mesh>
        <mesh position={[0, -h / 2 + sp / 2, 0]} material={m.spacer}><boxGeometry args={[w, sp, gap]} /></mesh>
        <mesh position={[-w / 2 + sp / 2, 0, 0]} material={m.spacer}><boxGeometry args={[sp, h - sp * 2, gap]} /></mesh>
        <mesh position={[w / 2 - sp / 2, 0, 0]} material={m.spacer}><boxGeometry args={[sp, h - sp * 2, gap]} /></mesh>
      </group>
    </group>
  );
}

/**
 * Opening sash / panel: profile frame + rubber gaskets + glazing (+ glazing beads for uPVC).
 * Centred on its own origin.
 */
export function Sash({
  w, h, section, depth, frame, m, radius, beads = false, midRail,
}: {
  w: number; h: number; section: number; depth: number; frame: THREE.Material; m: SharedMaterials;
  radius?: number; beads?: boolean;
  /** Optional mid-rail height (from bottom of sash) e.g. for doors with a solid lower panel. */
  midRail?: { y: number; panel: THREE.Material };
}) {
  const gw = w - section * 2;
  const gh = h - section * 2;
  const g = 0.004; // gasket lip
  const glassT = Math.min(0.028, depth * 0.55);
  return (
    <group name="Sash">
      <OuterFrame w={w} h={h} section={section} depth={depth} material={frame} radius={radius} />
      {/* Gaskets, both faces */}
      {[1, -1].map((s) => (
        <group key={s} position={[0, 0, s * (glassT / 2 + 0.0015)]} name="Gasket">
          <mesh position={[0, gh / 2 - g / 2, 0]} material={m.rubber}><boxGeometry args={[gw, g, 0.003]} /></mesh>
          <mesh position={[0, -gh / 2 + g / 2, 0]} material={m.rubber}><boxGeometry args={[gw, g, 0.003]} /></mesh>
          <mesh position={[-gw / 2 + g / 2, 0, 0]} material={m.rubber}><boxGeometry args={[g, gh, 0.003]} /></mesh>
          <mesh position={[gw / 2 - g / 2, 0, 0]} material={m.rubber}><boxGeometry args={[g, gh, 0.003]} /></mesh>
        </group>
      ))}
      {midRail ? (
        <>
          {/* Glazed upper area */}
          <group position={[0, (midRail.y + section * 0.5) / 2, 0]}>
            <GlassUnit w={gw} h={gh - midRail.y - section * 0.5} m={m} thickness={glassT} />
          </group>
          {/* Mid rail */}
          <Member size={[gw, section, depth]} position={[0, -gh / 2 + midRail.y, 0]} material={frame} radius={radius} />
          {/* Solid lower panel */}
          <Member size={[gw, midRail.y - section / 2, glassT]} position={[0, -gh / 2 + (midRail.y - section / 2) / 2, 0]} material={midRail.panel} radius={0.003} />
        </>
      ) : (
        <GlassUnit w={gw} h={gh} m={m} thickness={glassT} />
      )}
      {beads && (
        // Internal glazing bead — characteristic of uPVC sashes.
        <group position={[0, 0, depth / 2 - 0.006]} name="GlazingBead">
          <OuterFrame w={gw + 0.002} h={gh + 0.002} section={0.016} depth={0.014} material={frame} radius={0.004} />
        </group>
      )}
    </group>
  );
}

/** Bottom track with raised running rails for sliding systems. */
export function Track({ w, z, depth, m, height = 0.012 }: { w: number; z: number[]; depth: number; m: SharedMaterials; height?: number }) {
  return (
    <group name="Track">
      <mesh position={[0, height / 2, 0]} material={m.track} castShadow receiveShadow>
        <boxGeometry args={[w, height * 0.35, depth]} />
      </mesh>
      {z.map((zz) => (
        <mesh key={zz} position={[0, height * 0.65, zz]} material={m.track} castShadow>
          <boxGeometry args={[w, height * 0.7, 0.004]} />
        </mesh>
      ))}
    </group>
  );
}

/** Butt hinge: two leaves and a knuckle/barrel. Pivot axis is the barrel (local Y). */
export function Hinge({ height = 0.1, m, finish }: { height?: number; m: SharedMaterials; finish?: THREE.Material }) {
  const mat = finish ?? m.steel;
  return (
    <group name="Hinge">
      <mesh material={mat} castShadow>
        <cylinderGeometry args={[0.008, 0.008, height, 20]} />
      </mesh>
      <mesh material={mat} position={[0, height / 2 + 0.004, 0]}>
        <cylinderGeometry args={[0.0055, 0.008, 0.008, 20]} />
      </mesh>
      <mesh material={mat} position={[0, -height / 2 - 0.004, 0]}>
        <cylinderGeometry args={[0.008, 0.0055, 0.008, 20]} />
      </mesh>
    </group>
  );
}

/**
 * Lever handle on a rosette. The lever's pivot is the group origin;
 * rotate the returned ref around Z to operate it.
 */
export const LeverHandle = forwardRef<THREE.Group, { m: SharedMaterials; length?: number; material?: THREE.Material; flip?: boolean; plate?: boolean }>(
  function LeverHandle({ m, length = 0.11, material, flip = false, plate = true }, ref) {
    const mat = material ?? m.steel;
    const dir = flip ? -1 : 1;
    return (
      <group name="Handle">
        {plate ? (
          <RoundedBox args={[0.032, 0.17, 0.008]} radius={0.003} smoothness={3} material={mat} position={[0, -0.04, 0.004]} castShadow />
        ) : (
          <mesh material={mat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.004]} castShadow>
            <cylinderGeometry args={[0.022, 0.024, 0.008, 32]} />
          </mesh>
        )}
        <group ref={ref} position={[0, 0, 0.008]}>
          <mesh material={mat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.014]} castShadow>
            <cylinderGeometry args={[0.009, 0.01, 0.028, 24]} />
          </mesh>
          <RoundedBox args={[length, 0.016, 0.014]} radius={0.006} smoothness={3} material={mat} position={[(dir * length) / 2, 0, 0.03]} castShadow />
        </group>
        {plate && (
          // Lock cylinder below the lever.
          <mesh material={m.darkSteel} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.09, 0.01]}>
            <cylinderGeometry args={[0.008, 0.008, 0.006, 20]} />
          </mesh>
        )}
      </group>
    );
  },
);

/** Recessed flush pull for sliding sashes, plus a long bar variant for doors. */
export function PullHandle({ m, length = 0.14, material, bar = false }: { m: SharedMaterials; length?: number; material?: THREE.Material; bar?: boolean }) {
  const mat = material ?? m.steel;
  if (bar) {
    const standoff = 0.045;
    return (
      <group name="Handle">
        <mesh material={mat} position={[0, 0, standoff]} castShadow>
          <cylinderGeometry args={[0.011, 0.011, length, 24]} />
        </mesh>
        {[length / 2 - 0.04, -length / 2 + 0.04].map((y) => (
          <mesh key={y} material={mat} rotation={[Math.PI / 2, 0, 0]} position={[0, y, standoff / 2]} castShadow>
            <cylinderGeometry args={[0.007, 0.007, standoff, 16]} />
          </mesh>
        ))}
      </group>
    );
  }
  return (
    <group name="Handle">
      <RoundedBox args={[0.026, length, 0.01]} radius={0.004} smoothness={3} material={mat} position={[0, 0, 0.005]} castShadow />
      <mesh material={m.darkSteel} position={[0, 0, 0.0102]}>
        <boxGeometry args={[0.012, length * 0.72, 0.001]} />
      </mesh>
    </group>
  );
}
