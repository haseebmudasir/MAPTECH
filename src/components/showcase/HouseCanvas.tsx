"use client";

import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { forwardRef, Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { houseOpenings, type HouseOpening, type HouseWall } from "@/data/house";
import { showcaseModels, type ShowcaseModel } from "@/data/models";
import { CasementWindow } from "./models/CasementWindow";
import { HingedDoor } from "./models/HingedDoor";
import { SlidingUnit } from "./models/SlidingUnit";
import type { Progress } from "./models/common";
import { TouchScroll } from "./TouchScroll";

export type HouseApi = { overview: () => void; focus: (id: string) => void; zoomIn: () => void; zoomOut: () => void };

type Props = {
  selected: string | null;
  open: Record<string, boolean>;
  evening: boolean;
  zoomEnabled: boolean;
  onPick: (id: string) => void;
  onReady?: () => void;
};

/* ------------------------------------------------------------------ layout */

const T = 0.22; // wall thickness
// Ground floor
const W = 9.2, D = 6.5, H = 3.1;
// Upper floor: cantilevers 0.6 m over the front entrance
const SLAB = 0.3;
const BX = 0.9, BW = 5.2, BD = 5.6, BZ = 0.6, BY = H + SLAB, BH = 2.8;

type WallDef = { pos: [number, number, number]; rotY: number; width: number; height: number; wall?: HouseWall };

const walls: { def: WallDef; upper: boolean }[] = [
  { upper: false, def: { wall: "front", pos: [0, 0, 0], rotY: 0, width: W, height: H } },
  { upper: false, def: { wall: "left", pos: [-W / 2, 0, -D / 2], rotY: -Math.PI / 2, width: D - 2 * T, height: H } },
  { upper: false, def: { pos: [W / 2, 0, -D / 2], rotY: Math.PI / 2, width: D - 2 * T, height: H } },
  { upper: false, def: { pos: [0, 0, -D], rotY: Math.PI, width: W, height: H } },
  { upper: true, def: { wall: "upperFront", pos: [BX, BY, BZ], rotY: 0, width: BW, height: BH } },
  { upper: true, def: { pos: [BX - BW / 2, BY, BZ - BD / 2], rotY: -Math.PI / 2, width: BD - 2 * T, height: BH } },
  { upper: true, def: { pos: [BX + BW / 2, BY, BZ - BD / 2], rotY: Math.PI / 2, width: BD - 2 * T, height: BH } },
  { upper: true, def: { pos: [BX, BY, BZ - BD], rotY: Math.PI, width: BW, height: BH } },
];

const wallByName = Object.fromEntries(walls.filter((w) => w.def.wall).map((w) => [w.def.wall, w.def])) as Record<HouseWall, WallDef>;

const modelFor = (o: HouseOpening) => showcaseModels.find((m) => m.id === o.modelId)!;

/** Wall-local point → world, using the wall's position and Y rotation. */
function toWorld(def: WallDef, p: THREE.Vector3) {
  return p.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), def.rotY).add(new THREE.Vector3(...def.pos));
}

/** Opening centre and outward normal in world space. */
export function openingFrame(o: HouseOpening) {
  const def = wallByName[o.wall];
  const [w, h] = modelFor(o).size;
  const centre = toWorld(def, new THREE.Vector3(o.x, o.sill + h / 2, 0));
  const normal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), def.rotY);
  return { centre, normal, w, h };
}

/* --------------------------------------------------------------- materials */

function useHouseMaterials() {
  return useMemo(
    () => ({
      plaster: new THREE.MeshStandardMaterial({ color: "#efede7", roughness: 0.92 }),
      cladding: new THREE.MeshStandardMaterial({ color: "#3a4144", roughness: 0.78, metalness: 0.05 }),
      slab: new THREE.MeshStandardMaterial({ color: "#d3cfc6", roughness: 0.88 }),
      paving: new THREE.MeshStandardMaterial({ color: "#c7c3ba", roughness: 0.95 }),
      timber: new THREE.MeshStandardMaterial({ color: "#a9875f", roughness: 0.7 }),
      fabric: new THREE.MeshStandardMaterial({ color: "#8e8981", roughness: 0.95 }),
      linen: new THREE.MeshStandardMaterial({ color: "#e7e2d8", roughness: 0.95 }),
      worktop: new THREE.MeshStandardMaterial({ color: "#5b6265", roughness: 0.5 }),
      planter: new THREE.MeshStandardMaterial({ color: "#2f3537", roughness: 0.85 }),
      leaf: new THREE.MeshStandardMaterial({ color: "#6f7d5f", roughness: 0.9 }),
      lamp: new THREE.MeshStandardMaterial({ color: "#fff3df", emissive: new THREE.Color("#ffcf8a"), emissiveIntensity: 0 }),
      bronze: new THREE.MeshBasicMaterial({ color: "#c58b45" }),
      bronzeRing: new THREE.MeshBasicMaterial({ color: "#c58b45", transparent: true, opacity: 0.5, depthWrite: false }),
    }),
    [],
  );
}

/* ------------------------------------------------------------------- walls */

function Wall({ def, material, openings }: { def: WallDef; material: THREE.Material; openings: HouseOpening[] }) {
  const geometry = useMemo(() => {
    const hw = def.width / 2;
    const sized = openings.map((o) => ({ o, w: modelFor(o).size[0], h: modelFor(o).size[1] }));
    // Floor-level openings (doors) are notches in the outline; a hole that
    // touches the outline would not triangulate.
    const doors = sized.filter((d) => d.o.sill === 0).sort((a, b) => a.o.x - b.o.x);
    const s = new THREE.Shape();
    s.moveTo(-hw, 0);
    for (const { o, w, h } of doors) {
      s.lineTo(o.x - w / 2, 0);
      s.lineTo(o.x - w / 2, h);
      s.lineTo(o.x + w / 2, h);
      s.lineTo(o.x + w / 2, 0);
    }
    s.lineTo(hw, 0);
    s.lineTo(hw, def.height);
    s.lineTo(-hw, def.height);
    s.closePath();
    for (const { o, w, h } of sized.filter((d) => d.o.sill > 0)) {
      const hole = new THREE.Path();
      hole.moveTo(o.x - w / 2, o.sill);
      hole.lineTo(o.x - w / 2, o.sill + h);
      hole.lineTo(o.x + w / 2, o.sill + h);
      hole.lineTo(o.x + w / 2, o.sill);
      hole.closePath();
      s.holes.push(hole);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false });
    g.translate(0, 0, -T); // outer face at z = 0
    return g;
  }, [def, openings]);

  return <mesh geometry={geometry} material={material} castShadow receiveShadow />;
}

/* ---------------------------------------------------------------- openings */

const durations: Record<ShowcaseModel["mechanism"], number> = { sliding: 1.3, "sliding-door": 1.7, casement: 1.7, "hinged-door": 1.9 };

function Opening({
  o,
  open,
  selected,
  onPick,
  m,
}: {
  o: HouseOpening;
  open: boolean;
  selected: boolean;
  onPick: (id: string) => void;
  m: ReturnType<typeof useHouseMaterials>;
}) {
  const model = modelFor(o);
  const [w, h] = model.size;
  const finish = model.finishes.find((f) => f.id === (model.material === "aluminium" ? "charcoal" : "white")) ?? model.finishes[0];
  const progress = useRef<Progress>({ current: 0 }).current;
  const ring = useRef<THREE.Mesh>(null);
  const gl = useThree((s) => s.gl);

  useFrame(({ clock }, dt) => {
    const step = Math.min(dt, 1 / 20) / durations[model.mechanism];
    progress.current = THREE.MathUtils.clamp(progress.current + (open ? step : -step), 0, 1);
    if (ring.current) {
      const t = (clock.elapsedTime * 0.8 + o.x) % 1;
      const s = selected ? 1.6 : 1 + t * 1.4;
      ring.current.scale.setScalar(s);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = selected ? 0.55 : 0.55 * (1 - t);
    }
  });

  const pick = (e: ThreeEvent<MouseEvent>) => {
    // Ignore the click that ends a drag.
    if (e.delta > 6) return;
    e.stopPropagation();
    onPick(o.id);
  };
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    gl.domElement.style.cursor = "pointer";
  };
  const out = () => (gl.domElement.style.cursor = "grab");

  const common = { w, h, material: model.material, finish, progress };
  const def = wallByName[o.wall];

  return (
    <group position={def.pos} rotation-y={def.rotY}>
      <group position={[o.x, o.sill, -T * 0.42]} rotation-y={Math.PI} onClick={pick} onPointerOver={over} onPointerOut={out}>
        {model.mechanism === "sliding" && <SlidingUnit kind="window" {...common} />}
        {model.mechanism === "sliding-door" && <SlidingUnit kind="door" {...common} />}
        {model.mechanism === "casement" && <CasementWindow {...common} />}
        {model.mechanism === "hinged-door" && <HingedDoor {...common} />}
      </group>
      {/* Hotspot: a bronze marker at the opening's top corner */}
      <group position={[o.x + w / 2 + 0.2, o.sill + h - 0.12, 0.08]} onClick={pick} onPointerOver={over} onPointerOut={out}>
        <mesh material={m.bronze}>
          <circleGeometry args={[selected ? 0.1 : 0.075, 32]} />
        </mesh>
        <mesh ref={ring} material={m.bronzeRing} position-z={-0.001}>
          <ringGeometry args={[0.085, 0.11, 40]} />
        </mesh>
        {/* Generous invisible hit area for fingers */}
        <mesh visible={false}>
          <circleGeometry args={[0.3, 12]} />
        </mesh>
      </group>
    </group>
  );
}

/* --------------------------------------------------------------- the house */

function House({ m, evening }: { m: ReturnType<typeof useHouseMaterials>; evening: boolean }) {
  const byWall = (name?: HouseWall) => (name ? houseOpenings.filter((o) => o.wall === name) : []);

  useEffect(() => {
    m.lamp.emissiveIntensity = evening ? 2.2 : 0;
  }, [evening, m]);

  return (
    <group>
      {walls.map(({ def, upper }, i) => (
        <group key={i} position={def.pos} rotation-y={def.rotY}>
          <Wall def={def} material={upper ? m.cladding : m.plaster} openings={byWall(def.wall)} />
        </group>
      ))}

      {/* Plinth and floors */}
      <mesh material={m.slab} position={[0, -0.075, -D / 2]} receiveShadow castShadow>
        <boxGeometry args={[W + 0.2, 0.15, D + 0.2]} />
      </mesh>
      <mesh material={m.timber} rotation-x={-Math.PI / 2} position={[0, 0.003, -D / 2]} receiveShadow>
        <planeGeometry args={[W - 2 * T, D - 2 * T]} />
      </mesh>
      <mesh material={m.timber} rotation-x={-Math.PI / 2} position={[BX, BY + 0.003, BZ - BD / 2]} receiveShadow>
        <planeGeometry args={[BW - 2 * T, BD - 2 * T]} />
      </mesh>

      {/* Ground-floor roof slab, upper floor slab and roof */}
      <mesh material={m.slab} position={[0, H + SLAB / 2, -D / 2 + 0.05]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.5, SLAB, D + 0.6]} />
      </mesh>
      <mesh material={m.slab} position={[BX, H + SLAB / 2 - 0.001, BZ - 0.2]} castShadow receiveShadow>
        <boxGeometry args={[BW, SLAB, 0.4]} />
      </mesh>
      <mesh material={m.slab} position={[BX, BY + BH + 0.12, BZ - BD / 2]} castShadow receiveShadow>
        <boxGeometry args={[BW + 0.45, 0.24, BD + 0.45]} />
      </mesh>

      {/* Terrace, entrance step and planters */}
      <mesh material={m.paving} position={[-2.15, -0.075, 1.15]} receiveShadow>
        <boxGeometry args={[4.6, 0.15, 2.3]} />
      </mesh>
      <mesh material={m.paving} position={[1.25, -0.08, 0.7]} receiveShadow>
        <boxGeometry args={[1.7, 0.14, 1.4]} />
      </mesh>
      {[-4.15, 3.95].map((x) => (
        <group key={x} position={[x, -0.15, 1.0]}>
          <mesh material={m.planter} position-y={0.3} castShadow receiveShadow>
            <boxGeometry args={[0.7, 0.6, 0.7]} />
          </mesh>
          <mesh material={m.leaf} position-y={0.85} castShadow>
            <sphereGeometry args={[0.42, 20, 14]} />
          </mesh>
        </group>
      ))}

      {/* A little furniture, so the glass looks into rooms */}
      <group position={[-2.0, 0, -D + T + 0.55]}>
        <mesh material={m.fabric} position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.44, 0.9]} />
        </mesh>
        <mesh material={m.fabric} position={[0, 0.6, -0.33]} castShadow>
          <boxGeometry args={[2.3, 0.4, 0.24]} />
        </mesh>
      </group>
      <mesh material={m.linen} rotation-x={-Math.PI / 2} position={[-2.0, 0.006, -3.6]}>
        <planeGeometry args={[2.8, 1.9]} />
      </mesh>
      <mesh material={m.worktop} position={[-W / 2 + T + 0.32, 0.45, -3.2]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.9, 2.6]} />
      </mesh>
      <mesh material={m.linen} position={[BX - 0.9, BY + 0.24, BZ - BD + T + 1.1]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.48, 2.1]} />
      </mesh>

      {/* Pendant lamps: lit in the evening */}
      {[
        [-2.0, H - 0.55, -3.4],
        [2.4, H - 0.55, -3.0],
        [BX - 0.9, BY + BH - 0.5, -2.6],
      ].map((p, i) => (
        <mesh key={i} material={m.lamp} position={p as [number, number, number]}>
          <sphereGeometry args={[0.13, 20, 14]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ camera */

const FOV = 32;
const overviewTarget = new THREE.Vector3(0.3, 2.4, -2.4);
function overviewPos(aspect: number) {
  // Wider screens see the whole house from closer.
  const dist = aspect < 0.9 ? 32 : aspect < 1.4 ? 24 : 21;
  const az = THREE.MathUtils.degToRad(-30);
  const el = THREE.MathUtils.degToRad(13);
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(overviewTarget);
}

const CameraRig = forwardRef<HouseApi, { controls: React.RefObject<OrbitControlsImpl | null> }>(function CameraRig({ controls }, ref) {
  const { camera, size } = useThree();
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const aspect = size.width / Math.max(1, size.height);

  useImperativeHandle(ref, () => ({
    overview: () => (goal.current = { pos: overviewPos(aspect), target: overviewTarget.clone() }),
    focus: (id: string) => {
      const o = houseOpenings.find((x) => x.id === id);
      if (!o) return;
      const { centre, normal, w, h } = openingFrame(o);
      const dist = Math.max(h * 2.6, w * (aspect < 1 ? 3.2 : 2.2), 3.2) / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
      const dir = normal.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(-22)).normalize();
      const pos = centre.clone().add(dir.multiplyScalar(dist)).add(new THREE.Vector3(0, 0.35, 0));
      goal.current = { pos, target: centre };
    },
    zoomIn: () => zoom(0.75),
    zoomOut: () => zoom(1.33),
  }));

  function zoom(factor: number) {
    const c = controls.current;
    if (!c) return;
    const target = c.target.clone();
    const offset = camera.position.clone().sub(target);
    const len = THREE.MathUtils.clamp(offset.length() * factor, 2.5, 34);
    goal.current = { pos: target.clone().add(offset.setLength(len)), target };
  }

  // Start framed on the whole house for this screen shape.
  useEffect(() => {
    camera.position.copy(overviewPos(aspect));
    controls.current?.target.copy(overviewTarget);
    controls.current?.update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const cancel = () => (goal.current = null);
    c.addEventListener("start", cancel);
    return () => c.removeEventListener("start", cancel);
  }, [controls]);

  useFrame((_, dt) => {
    const g = goal.current;
    const c = controls.current;
    if (!g || !c) return;
    const k = 1 - Math.exp(-4.5 * Math.min(dt, 1 / 20));
    camera.position.lerp(g.pos, k);
    c.target.lerp(g.target, k);
    c.update();
    if (camera.position.distanceTo(g.pos) < 0.003 && c.target.distanceTo(g.target) < 0.003) goal.current = null;
  });

  return null;
});

/* ----------------------------------------------------------------- lighting */

const DAY_BG = new THREE.Color("#d9d8d2");
const EVENING_BG = new THREE.Color("#262c2f");

function Lighting({ evening }: { evening: boolean }) {
  const scene = useThree((s) => s.scene);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const lamps = useRef<THREE.PointLight[]>([]);
  const mix = useRef(evening ? 1 : 0);
  const bg = useMemo(() => new THREE.Color(), []);

  // Cross-fade between daylight and evening rather than switching abruptly.
  useFrame((_, dt) => {
    const goal = evening ? 1 : 0;
    mix.current += (goal - mix.current) * (1 - Math.exp(-3 * Math.min(dt, 1 / 20)));
    const t = mix.current;
    bg.copy(DAY_BG).lerp(EVENING_BG, t);
    scene.background = bg;
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(bg);
    scene.environmentIntensity = THREE.MathUtils.lerp(1, 0.12, t);
    if (hemi.current) hemi.current.intensity = THREE.MathUtils.lerp(0.35, 0.08, t);
    if (sun.current) {
      sun.current.intensity = THREE.MathUtils.lerp(2.6, 0.35, t);
      sun.current.color.set(t > 0.5 ? "#9fb2c8" : "#fff8ee");
    }
    lamps.current.forEach((l) => l && (l.intensity = THREE.MathUtils.lerp(0, 9, t)));
  });

  return (
    <>
      <fog attach="fog" args={["#d9d8d2", 30, 70]} />
      <hemisphereLight ref={hemi} args={["#ffffff", "#bdb9ae", 0.35]} />
      <directionalLight
        ref={sun}
        position={[9, 14, 10]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-6}
        shadow-camera-far={40}
      />
      <directionalLight position={[-8, 5, -4]} intensity={0.5} color="#eef1f3" />
      {[
        [-2.0, H - 0.75, -3.4],
        [2.4, H - 0.75, -3.0],
        [BX - 0.9, BY + BH - 0.7, -2.6],
      ].map((p, i) => (
        <pointLight
          key={i}
          ref={(l) => {
            if (l) lamps.current[i] = l;
          }}
          position={p as [number, number, number]}
          color="#ffbf73"
          intensity={0}
          distance={8}
          decay={1.6}
        />
      ))}
      <Suspense fallback={null}>
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2.2} position={[0, 10, 2]} rotation-x={Math.PI / 2} scale={[14, 8, 1]} />
          <Lightformer form="rect" intensity={1.4} position={[-12, 4, 4]} rotation-y={Math.PI / 2} scale={[6, 10, 1]} />
          <Lightformer form="rect" intensity={1.0} position={[12, 4, -2]} rotation-y={-Math.PI / 2} scale={[6, 10, 1]} />
          <Lightformer form="rect" intensity={0.8} position={[0, 3, 14]} scale={[16, 5, 1]} color="#f4efe6" />
        </Environment>
      </Suspense>
    </>
  );
}

/* ------------------------------------------------------------------ canvas */

const HouseCanvas = forwardRef<HouseApi, Props>(function HouseCanvas({ selected, open, evening, zoomEnabled, onPick, onReady }, ref) {
  const controls = useRef<OrbitControlsImpl | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  // Pause rendering while the canvas is off screen.
  useEffect(() => {
    if (!wrap.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        shadows
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ fov: FOV, position: overviewPos(1.6).toArray(), near: 0.1, far: 120 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.95 }}
        onCreated={() => onReady?.()}
        style={{ cursor: "grab", touchAction: "pan-y" }}
      >
        <HouseScene evening={evening} open={open} selected={selected} onPick={onPick} />
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.15, -2]} receiveShadow>
          <planeGeometry args={[80, 80]} />
          <shadowMaterial transparent opacity={0.18} />
        </mesh>
        <TouchScroll />
        <OrbitControls
          ref={controls}
          makeDefault
          target={overviewTarget.toArray()}
          enableDamping
          dampingFactor={0.08}
          enablePan={false}
          enableZoom={zoomEnabled}
          zoomSpeed={0.6}
          minDistance={2.5}
          maxDistance={34}
          minPolarAngle={THREE.MathUtils.degToRad(25)}
          maxPolarAngle={THREE.MathUtils.degToRad(87)}
        />
        <CameraRig ref={ref} controls={controls} />
      </Canvas>
    </div>
  );
});

function HouseScene({ evening, open, selected, onPick }: Pick<Props, "evening" | "open" | "selected" | "onPick">) {
  const m = useHouseMaterials();
  return (
    <>
      <Lighting evening={evening} />
      <House m={m} evening={evening} />
      {houseOpenings.map((o) => (
        <Opening key={o.id} o={o} m={m} open={!!open[o.id]} selected={selected === o.id} onPick={onPick} />
      ))}
    </>
  );
}

export default HouseCanvas;
