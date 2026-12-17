"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { LoaderCircle, Minus, Plus, RotateCcw, Rotate3d } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { showcaseModels, type ModelId } from "@/data/models";
import type { ShowcaseApi } from "@/components/showcase/ShowcaseCanvas";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ButtonLink } from "@/components/ui/Button";
import { useInterest } from "@/lib/interest";
import { whatsappUrl } from "@/lib/whatsapp";

const ShowcaseCanvas = dynamic(() => import("@/components/showcase/ShowcaseCanvas"), { ssr: false });

const mechanismText: Record<string, { open: string; close: string; how: string }> = {
  sliding: { open: "Slide open", close: "Slide closed", how: "Sliding sash on a dual track" },
  "sliding-door": { open: "Slide open", close: "Slide closed", how: "Sliding panel on floor rollers" },
  casement: { open: "Open window", close: "Close window", how: "Side-hung sash on hinges" },
  "hinged-door": { open: "Open door", close: "Close door", how: "Hinged leaf on three hinges" },
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Showcase() {
  const { modelId, modelRequest, setInterest } = useInterest();
  const [id, setId] = useState<ModelId>(showcaseModels[0].id);
  const model = showcaseModels.find((m) => m.id === id)!;
  const [finishId, setFinishId] = useState(model.finishes[1]?.id ?? model.finishes[0].id);
  const finish = model.finishes.find((f) => f.id === finishId) ?? model.finishes[0];
  const [open, setOpen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [near, setNear] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const api = useRef<ShowcaseApi>(null);
  const stage = useRef<HTMLDivElement>(null);

  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setWebgl(hasWebGL());
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  // Load the 3D bundle only when the visitor gets close to this section.
  useEffect(() => {
    if (!stage.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
    io.observe(stage.current);
    return () => io.disconnect();
  }, []);

  // A product elsewhere on the page asked to show a model.
  useEffect(() => {
    if (modelId) select(modelId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelId, modelRequest]);

  function select(next: ModelId) {
    const m = showcaseModels.find((x) => x.id === next)!;
    setId(next);
    setOpen(false);
    setFinishId(m.material === "aluminium" ? "charcoal" : "white");
    setInterest({ label: m.name });
  }

  const text = mechanismText[model.mechanism];
  const show3d = webgl === true && near;

  const ctrl =
    "inline-flex size-10 items-center sm:size-11 justify-center text-charcoal transition-colors hover:bg-charcoal hover:text-paper disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-charcoal";

  return (
    <section id="showcase" aria-labelledby="showcase-title" className="bg-paper py-24 sm:py-32">
      <div className="container-x">
        <SectionHeader
          id="showcase-title"
          eyebrow="3D showcase"
          title="Turn it, open it, look closer."
          intro="Pick a window or door, drag to look around it, and open it to see how it actually works."
        />

        <div className="mt-14 grid grid-cols-12 gap-x-5 gap-y-6 lg:mt-20">
          {/* Model picker */}
          <div className="col-span-12 lg:col-span-3">
            <p className="text-sm text-grey">Models</p>
            <ul role="listbox" aria-label="Choose a model" className="mt-4 flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-line lg:pb-0">
              {showcaseModels.map((m) => {
                const on = m.id === id;
                return (
                  <li key={m.id} className="shrink-0 lg:border-b lg:border-line">
                    <button
                      type="button"
                      role="option"
                      aria-selected={on}
                      onClick={() => select(m.id)}
                      className={`group flex w-full items-center justify-between gap-4 border px-4 py-3 text-left transition-colors lg:border-0 lg:px-0 lg:py-4 ${
                        on ? "border-charcoal bg-charcoal text-paper lg:bg-transparent lg:text-charcoal" : "border-line text-charcoal/60 hover:text-charcoal"
                      }`}
                    >
                      <span>
                        <span className="block whitespace-nowrap text-[0.95rem] font-semibold">{m.name}</span>
                        <span className={`mt-0.5 hidden text-sm lg:block ${on ? "text-grey" : "text-grey/80"}`}>{mechanismText[m.mechanism].how}</span>
                      </span>
                      <span className={`hidden h-px bg-bronze transition-all duration-500 lg:block ${on ? "w-8" : "w-0 group-hover:w-4"}`} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Stage */}
          <div className="col-span-12 lg:col-span-9">
            <div
              ref={stage}
              className="relative aspect-[4/5] w-full overflow-hidden bg-[#d9d8d2] sm:aspect-[4/3] lg:aspect-[16/10]"
              onPointerDown={() => setEngaged(true)}
              onPointerLeave={() => setEngaged(false)}
            >
              {show3d && (
                <ShowcaseCanvas
                  ref={api}
                  model={model}
                  finish={finish}
                  open={open}
                  autoRotate={autoRotate}
                  zoomEnabled={engaged || isTouch}
                  onReady={() => setReady(true)}
                  onUserRotate={() => setAutoRotate(false)}
                />
              )}

              {webgl === false && (
                <div className="absolute inset-0">
                  <Image src={model.fallback.src} alt={model.fallback.alt} fill sizes="(min-width:1024px) 70vw, 100vw" className="object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-paper/95 p-5 text-sm text-charcoal">
                    Your browser can&apos;t show 3D graphics, so here is a photo instead. Try a recent version of Chrome, Edge, Safari or Firefox to explore the 3D models.
                  </div>
                </div>
              )}

              {webgl !== false && !ready && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm text-grey">
                  <LoaderCircle className="size-6 animate-spin" strokeWidth={1.5} aria-hidden />
                  Loading 3D model
                </div>
              )}

              {/* Model caption */}
              <div className="pointer-events-none absolute left-6 top-6 hidden max-w-[19rem] sm:block">
                <p className="text-h3 font-semibold">{model.name}</p>
                <p className="mt-1 text-sm text-charcoal/65">{text.how}</p>
              </div>

              {/* Frame colour */}
              <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
                <div className="flex items-center gap-2 bg-paper/85 p-1.5" role="radiogroup" aria-label="Frame colour">
                  {model.finishes.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      role="radio"
                      aria-checked={finish.id === f.id}
                      aria-label={f.label}
                      title={f.label}
                      onClick={() => setFinishId(f.id)}
                      className={`size-7 border transition-transform hover:scale-105 ${finish.id === f.id ? "border-charcoal ring-1 ring-charcoal ring-offset-2 ring-offset-paper" : "border-charcoal/15"}`}
                      style={{ background: f.color }}
                    />
                  ))}
                </div>
                <p className="mt-2 text-right text-sm text-charcoal/65">{finish.label}</p>
              </div>

              {/* Controls */}
              {show3d && (
                <div className="absolute inset-x-3 bottom-3 flex items-stretch justify-between gap-2 sm:inset-x-6 sm:bottom-6 sm:gap-3">
                  <div className="flex items-center bg-paper/90" role="toolbar" aria-label="View controls">
                    <button type="button" className={`${ctrl} ${autoRotate ? "bg-charcoal !text-paper" : ""}`} onClick={() => setAutoRotate((a) => !a)} aria-pressed={autoRotate} aria-label={autoRotate ? "Stop turning" : "Turn the model"} title={autoRotate ? "Stop turning" : "Turn the model"}>
                      <Rotate3d className="size-5" strokeWidth={1.5} />
                    </button>
                    <button type="button" className={ctrl} onClick={() => api.current?.zoomOut()} aria-label="Zoom out" title="Zoom out">
                      <Minus className="size-5" strokeWidth={1.5} />
                    </button>
                    <button type="button" className={ctrl} onClick={() => api.current?.zoomIn()} aria-label="Zoom in" title="Zoom in">
                      <Plus className="size-5" strokeWidth={1.5} />
                    </button>
                    <button type="button" className={ctrl} onClick={() => { setAutoRotate(false); api.current?.reset(); }} aria-label="Reset view" title="Reset view">
                      <RotateCcw className="size-5" strokeWidth={1.5} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen((o) => !o)}
                    aria-pressed={open}
                    className="inline-flex shrink-0 items-center justify-center whitespace-nowrap bg-charcoal px-4 text-[0.9375rem] sm:min-w-[9.5rem] sm:px-5 font-semibold text-paper transition-colors hover:bg-bronze hover:text-ink"
                  >
                    {open ? text.close : text.open}
                  </button>
                </div>
              )}
            </div>

            <div data-hide-whatsapp className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <p className="max-w-xl text-sm text-grey">
                <span className="block text-[0.95rem] text-charcoal/80">{model.description}</span>
                <span className="mt-2 block">{isTouch ? "Swipe sideways to rotate and pinch to zoom. Swipe up or down to keep scrolling the page." : "Drag to rotate. Click the model, then scroll to zoom."} These are simplified models made for this website, so proportions are indicative.</span>
              </p>
              <div className="flex shrink-0 gap-3">
                <ButtonLink href={whatsappUrl(model.name)} target="_blank" rel="noopener noreferrer" variant="outline">
                  Ask about this model
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
