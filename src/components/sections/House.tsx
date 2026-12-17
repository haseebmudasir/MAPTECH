"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { House as HouseIcon, LoaderCircle, Minus, Moon, Plus, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { houseOpenings } from "@/data/house";
import { images } from "@/data/images";
import { showcaseModels } from "@/data/models";
import type { HouseApi } from "@/components/showcase/HouseCanvas";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useInterest } from "@/lib/interest";
import { whatsappUrl } from "@/lib/whatsapp";

const HouseCanvas = dynamic(() => import("@/components/showcase/HouseCanvas"), { ssr: false });

const verbs: Record<string, { open: string; close: string }> = {
  sliding: { open: "Slide open", close: "Slide closed" },
  "sliding-door": { open: "Slide open", close: "Slide closed" },
  casement: { open: "Open window", close: "Close window" },
  "hinged-door": { open: "Open door", close: "Close door" },
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function House() {
  const { showModel, setInterest } = useInterest();
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [evening, setEvening] = useState(false);
  const [near, setNear] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const api = useRef<HouseApi>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWebgl(hasWebGL());
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    if (!stage.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
    io.observe(stage.current);
    return () => io.disconnect();
  }, []);

  const show3d = webgl === true && near;
  const current = houseOpenings.find((o) => o.id === selected) ?? null;
  const currentModel = current ? showcaseModels.find((m) => m.id === current.modelId)! : null;
  const allOpen = houseOpenings.every((o) => open[o.id]);

  function choose(id: string) {
    const o = houseOpenings.find((x) => x.id === id)!;
    const m = showcaseModels.find((x) => x.id === o.modelId)!;
    setSelected(id);
    setInterest({ label: m.name });
    api.current?.focus(id);
  }

  /** Tapping an opening in the scene selects it and opens or closes it. */
  function pick(id: string) {
    if (selected !== id) choose(id);
    setOpen((s) => ({ ...s, [id]: !s[id] }));
  }

  function overview() {
    setSelected(null);
    api.current?.overview();
  }

  const ctrl =
    "inline-flex size-10 items-center justify-center text-charcoal transition-colors hover:bg-charcoal hover:text-paper sm:size-11";

  return (
    <section id="house" aria-labelledby="house-title" className="bg-paper-2 py-24 sm:py-32">
      <div className="container-x">
        <SectionHeader
          id="house-title"
          eyebrow="Explore a home"
          title="One house, fitted with the whole range."
          intro="Walk around a modern two-storey house fitted with MAPTECH windows and doors. Tap any marker to open that window or door and see which product it is."
        />

        <div className="mt-14 lg:mt-20">
          <div
            ref={stage}
            className="relative aspect-[4/5] w-full overflow-hidden bg-[#d9d8d2] sm:aspect-[16/10] lg:aspect-[16/8]"
            onPointerDown={() => setEngaged(true)}
            onPointerLeave={() => setEngaged(false)}
          >
            {show3d && (
              <HouseCanvas
                ref={api}
                selected={selected}
                open={open}
                evening={evening}
                zoomEnabled={engaged || isTouch}
                onPick={pick}
                onReady={() => setReady(true)}
              />
            )}

            {webgl === false && (
              <div className="absolute inset-0">
                <Image src={images.cubicVilla.src} alt={images.cubicVilla.alt} fill sizes="100vw" className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-paper/95 p-5 text-sm text-charcoal">
                  Your browser can&apos;t show 3D graphics, so here is a photo instead. Try a recent version of Chrome, Edge, Safari or Firefox to explore the house.
                </div>
              </div>
            )}

            {webgl !== false && !ready && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm text-grey">
                <LoaderCircle className="size-6 animate-spin" strokeWidth={1.5} aria-hidden />
                Loading the house
              </div>
            )}

            {show3d && (
              <>
                {/* Daylight / evening */}
                <div className="absolute left-3 top-3 flex bg-paper/90 p-1 sm:left-6 sm:top-6" role="radiogroup" aria-label="Lighting">
                  {[
                    { on: !evening, label: "Daylight", Icon: Sun, set: false },
                    { on: evening, label: "Evening", Icon: Moon, set: true },
                  ].map(({ on, label, Icon, set }) => (
                    <button
                      key={label}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setEvening(set)}
                      className={`inline-flex h-9 items-center gap-2 px-2.5 text-sm font-medium sm:px-3 transition-colors ${on ? "bg-charcoal text-paper" : "text-charcoal hover:bg-charcoal/10"}`}
                    >
                      <Icon className="hidden size-4 sm:block" strokeWidth={1.75} aria-hidden />
                      {label}
                    </button>
                  ))}
                </div>

                {/* View controls */}
                <div className="absolute right-3 top-3 flex bg-paper/90 sm:right-6 sm:top-6" role="toolbar" aria-label="View controls">
                  <button type="button" className={ctrl} onClick={overview} aria-label="See the whole house" title="See the whole house">
                    <HouseIcon className="size-5" strokeWidth={1.5} />
                  </button>
                  <button type="button" className={ctrl} onClick={() => api.current?.zoomOut()} aria-label="Zoom out" title="Zoom out">
                    <Minus className="size-5" strokeWidth={1.5} />
                  </button>
                  <button type="button" className={ctrl} onClick={() => api.current?.zoomIn()} aria-label="Zoom in" title="Zoom in">
                    <Plus className="size-5" strokeWidth={1.5} />
                  </button>
                </div>

                {/* Selected opening, desktop overlay */}
                {current && currentModel && (
                  <div className="absolute bottom-6 left-6 hidden w-[22rem] bg-paper p-6 shadow-[0_20px_50px_-25px_rgb(0_0_0/0.45)] sm:block">
                    <p className="text-sm text-grey">{current.room}</p>
                    <p className="mt-1 text-h3 font-semibold">{currentModel.name}</p>
                    <p className="mt-2 text-sm text-charcoal/70">{currentModel.description}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Button variant="dark" onClick={() => setOpen((s) => ({ ...s, [current.id]: !s[current.id] }))}>
                        {open[current.id] ? verbs[currentModel.mechanism].close : verbs[currentModel.mechanism].open}
                      </Button>
                      <Button variant="outline" onClick={() => showModel(currentModel.id)}>
                        See it up close
                      </Button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setOpen(allOpen ? {} : Object.fromEntries(houseOpenings.map((o) => [o.id, true])))}
                  className={`absolute bottom-3 right-3 inline-flex h-11 items-center px-4 text-[0.9375rem] font-semibold transition-colors duration-500 hover:bg-bronze hover:text-ink sm:bottom-6 sm:right-6 sm:px-5 ${evening ? "bg-paper text-charcoal" : "bg-charcoal text-paper"}`}
                >
                  {allOpen ? "Close everything" : "Open everything"}
                </button>
              </>
            )}
          </div>

          {/* Selected opening, phone panel */}
          {current && currentModel && (
            <div className="border-x border-b border-line bg-paper p-5 sm:hidden">
              <p className="text-sm text-grey">{current.room}</p>
              <p className="mt-1 text-lg font-semibold">{currentModel.name}</p>
              <p className="mt-2 text-sm text-charcoal/70">{currentModel.description}</p>
              <div className="mt-4 flex flex-col gap-2">
                <Button variant="dark" onClick={() => setOpen((s) => ({ ...s, [current.id]: !s[current.id] }))}>
                  {open[current.id] ? verbs[currentModel.mechanism].close : verbs[currentModel.mechanism].open}
                </Button>
                <Button variant="outline" onClick={() => showModel(currentModel.id)}>
                  See it up close
                </Button>
              </div>
            </div>
          )}

          {/* Every opening in the house, as a list (also the keyboard route) */}
          <ul className="mt-8 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-3" aria-label="Windows and doors in this house">
            {houseOpenings.map((o) => {
              const m = showcaseModels.find((x) => x.id === o.modelId)!;
              const on = o.id === selected;
              return (
                <li key={o.id} className="border-b border-line sm:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0">
                  <button
                    type="button"
                    onClick={() => choose(o.id)}
                    aria-pressed={on}
                    className={`group flex w-full items-start gap-4 px-1 py-5 text-left transition-colors sm:px-5 ${on ? "bg-paper" : "hover:bg-paper/60"}`}
                  >
                    <span className={`mt-2 size-2.5 shrink-0 rounded-full ${on ? "bg-bronze" : "bg-charcoal/25 group-hover:bg-bronze/70"}`} aria-hidden />
                    <span>
                      <span className="block font-semibold">{o.room}</span>
                      <span className="mt-0.5 block text-sm text-grey">{m.name}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div data-hide-whatsapp className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-sm text-grey">
              {isTouch ? "Swipe sideways to walk around and pinch to zoom." : "Drag to walk around. Click the scene, then scroll to zoom."} This is an illustrative house built for this website, not a MAPTECH project.
            </p>
            <ButtonLink href={whatsappUrl("windows and doors for a whole house")} target="_blank" rel="noopener noreferrer" variant="outline">
              Ask about a whole-house fit-out
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
