"use client";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { forwardRef, Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { FrameFinish, ShowcaseModel } from "@/data/models";
import { CasementWindow } from "./models/CasementWindow";
import { HingedDoor } from "./models/HingedDoor";
import { SlidingUnit } from "./models/SlidingUnit";
import type { Progress } from "./models/common";
import { TouchScroll } from "./TouchScroll";

export type ShowcaseApi = { zoomIn: () => void; zoomOut: () => void; reset: () => void };

type Props = {
  model: ShowcaseModel;
  finish: FrameFinish;
  open: boolean;
  autoRotate: boolean;
  zoomEnabled: boolean;
  onReady?: () => void;
  onUserRotate?: () => void;
};

const FOV = 30;
/** Windows are displayed raised off the studio floor; doors stand on it. */
const baseY = (m: ShowcaseModel) => (m.mechanism === "hinged-door" || m.mechanism === "sliding-door" ? 0 : 0.35);

function framing(m: ShowcaseModel) {
  const [w, h] = m.size;
  const centre = new THREE.Vector3(0, baseY(m) + h / 2, 0);
  const span = Math.max(h, w * 0.78);
  const dist = (span / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)))) * 1.72;
  const az = THREE.MathUtils.degToRad(28);
  const el = THREE.MathUtils.degToRad(7);
  const pos = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(centre);
  return { centre, pos, dist };
}

function Model({ model, finish, progress }: { model: ShowcaseModel; finish: FrameFinish; progress: Progress }) {
  const [w, h] = model.size;
  const common = { w, h, material: model.material, finish, progress };
  return (
    <group position={[0, baseY(model), 0]}>
      {model.mechanism === "sliding" && <SlidingUnit kind="window" {...common} />}
      {model.mechanism === "sliding-door" && <SlidingUnit kind="door" {...common} />}
      {model.mechanism === "casement" && <CasementWindow {...common} />}
      {model.mechanism === "hinged-door" && <HingedDoor {...common} />}
    </group>
  );
}

/** Drives the open/close mechanism at a constant, believable speed. */
function Mechanism({ open, progress, duration }: { open: boolean; progress: Progress; duration: number }) {
  useFrame((_, dt) => {
    const step = Math.min(dt, 1 / 20) / duration;
    progress.current = THREE.MathUtils.clamp(progress.current + (open ? step : -step), 0, 1);
  });
  return null;
}

/** Animated camera moves for zoom buttons and reset; any drag cancels them. */
const CameraRig = forwardRef<ShowcaseApi, { model: ShowcaseModel; controls: React.RefObject<OrbitControlsImpl | null> }>(function CameraRig({ model, controls }, ref) {
  const { camera } = useThree();
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const f = useMemo(() => framing(model), [model]);

  useImperativeHandle(ref, () => ({
    reset: () => (goal.current = { pos: f.pos.clone(), target: f.centre.clone() }),
    zoomIn: () => zoom(0.75),
    zoomOut: () => zoom(1.33),
  }));

  function zoom(factor: number) {
    const c = controls.current;
    if (!c) return;
    const target = c.target.clone();
    const offset = camera.position.clone().sub(target);
    const len = THREE.MathUtils.clamp(offset.length() * factor, f.dist * 0.35, f.dist * 1.8);
    goal.current = { pos: target.clone().add(offset.setLength(len)), target };
  }

  // New model: glide to its framing.
  useEffect(() => {
    goal.current = { pos: f.pos.clone(), target: f.centre.clone() };
  }, [f]);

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
    const k = 1 - Math.exp(-7 * Math.min(dt, 1 / 20));
    camera.position.lerp(g.pos, k);
    c.target.lerp(g.target, k);
    c.update();
    if (camera.position.distanceTo(g.pos) < 0.002 && c.target.distanceTo(g.target) < 0.002) goal.current = null;
  });

  return null;
});

const ShowcaseCanvas = forwardRef<ShowcaseApi, Props>(function ShowcaseCanvas(
  { model, finish, open, autoRotate, zoomEnabled, onReady, onUserRotate },
  ref,
) {
  const progress = useRef<Progress>({ current: 0 }).current;
  const controls = useRef<OrbitControlsImpl | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const f = framing(model);

  // Each model starts closed.
  useEffect(() => {
    progress.current = 0;
  }, [model.id, progress]);

  useEffect(() => {
    if (!wrap.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  const duration = model.mechanism === "sliding" ? 1.3 : model.mechanism === "sliding-door" ? 1.7 : 1.9;

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        shadows
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ fov: FOV, position: f.pos.toArray(), near: 0.05, far: 60 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.92, preserveDrawingBuffer: false }}
        onCreated={({ gl }) => {
          gl.setClearColor("#d9d8d2");
          onReady?.();
        }}
        style={{ cursor: "grab", touchAction: "pan-y" }}
      >
        <color attach="background" args={["#d9d8d2"]} />
        <fog attach="fog" args={["#d9d8d2", 9, 22]} />
        <hemisphereLight args={["#ffffff", "#bdb9ae", 0.32]} />
        <directionalLight
          position={[3.5, 6, 4]}
          intensity={2.7}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0003}
          shadow-normalBias={0.02}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={4}
          shadow-camera-bottom={-1}
        />
        <directionalLight position={[-4, 3, -3]} intensity={0.6} color="#eef1f3" />

        <Suspense fallback={null}>
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={2.4} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[6, 4, 1]} />
            <Lightformer form="rect" intensity={1.6} position={[-5, 2, 2]} rotation-y={Math.PI / 2} scale={[3, 6, 1]} />
            <Lightformer form="rect" intensity={1.2} position={[5, 2, -1]} rotation-y={-Math.PI / 2} scale={[3, 6, 1]} />
            <Lightformer form="rect" intensity={0.8} position={[0, 1.5, -5]} scale={[8, 3, 1]} color="#f4efe6" />
            <Lightformer form="ring" intensity={1.5} position={[2, 3, 4]} scale={1.2} />
          </Environment>
        </Suspense>

        <Model model={model} finish={finish} progress={progress} />
        <Mechanism open={open} progress={progress} duration={duration} />

        {/* Studio floor: directional shadow + soft contact shadow */}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <shadowMaterial transparent opacity={0.16} />
        </mesh>
        <ContactShadows position={[0, 0.001, 0]} scale={8} resolution={1024} blur={2.6} far={3} opacity={0.42} frames={Infinity} />

        <TouchScroll />
        <OrbitControls
          ref={controls}
          makeDefault
          target={f.centre.toArray()}
          enableDamping
          dampingFactor={0.08}
          enablePan={false}
          enableZoom={zoomEnabled}
          zoomSpeed={0.6}
          minDistance={f.dist * 0.35}
          maxDistance={f.dist * 1.8}
          minPolarAngle={THREE.MathUtils.degToRad(35)}
          maxPolarAngle={THREE.MathUtils.degToRad(96)}
          autoRotate={autoRotate}
          autoRotateSpeed={0.9}
          onStart={onUserRotate}
        />
        <CameraRig ref={ref} model={model} controls={controls} />
      </Canvas>
    </div>
  );
});

export default ShowcaseCanvas;
