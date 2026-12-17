"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

/**
 * OrbitControls sets touch-action: none on its element, which traps vertical
 * swipes on phones. Allow vertical page scrolling; horizontal swipes still rotate.
 */
export function TouchScroll() {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const gl = useThree((s) => s.gl);
  const connected = useThree((s) => s.events.connected) as HTMLElement | undefined;
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      // The canvas, its wrappers and the event source all need it: the browser
      // combines touch-action across every element under the finger.
      const els = new Set<HTMLElement>();
      for (let el: HTMLElement | null = gl.domElement, i = 0; el && i < 3; el = el.parentElement, i++) els.add(el);
      if (connected) els.add(connected);
      const ctrlEl = controls?.domElement as HTMLElement | undefined;
      if (ctrlEl) els.add(ctrlEl);
      els.forEach((el) => (el.style.touchAction = "pan-y"));
    });
    return () => cancelAnimationFrame(id);
  }, [controls, gl, connected]);
  return null;
}

