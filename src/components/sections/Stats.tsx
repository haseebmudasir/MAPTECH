"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { stats, statsAreDemo, type Stat } from "@/data/stats";

const fmt = new Intl.NumberFormat("en-US");

function Figure({ stat, start, delay }: { stat: Stat; start: boolean; delay: number }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!start || stat.value === null) return;
    if (reduce) {
      setN(stat.value);
      setDone(true);
      return;
    }
    const c = animate(0, stat.value, {
      duration: 1.8,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
      onComplete: () => setDone(true),
    });
    return () => c.stop();
  }, [start, stat.value, reduce, delay]);

  const known = stat.value !== null;

  return (
    <div className="relative flex flex-col border-t border-paper/15 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
      {/* Bronze hairline that runs while the number counts */}
      {known && (
        <span
          aria-hidden
          className={`absolute left-0 top-0 h-px w-full origin-left bg-bronze transition-transform duration-[1800ms] ease-[cubic-bezier(0.16,1,0.3,1)] lg:h-full lg:w-px lg:origin-top ${
            start ? "scale-100" : "scale-x-0 lg:scale-x-100 lg:scale-y-0"
          }`}
          style={{ transitionDelay: `${delay}s` }}
        />
      )}
      <p className="text-[clamp(3.25rem,5.4vw,6rem)] whitespace-nowrap font-semibold leading-[0.9] tracking-[-0.04em] tabular-nums">
        {known ? (
          <>
            <span className="sr-only">{fmt.format(stat.value!)}{stat.suffix}</span>
            <span aria-hidden>{fmt.format(n)}</span>
            {stat.suffix && (
              <span aria-hidden className={`text-bronze transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0"}`}>
                {stat.suffix}
              </span>
            )}
          </>
        ) : (
          <span className="text-paper/20" aria-label="Figure to be added">
            &ndash;
          </span>
        )}
      </p>
      <p className="mt-6 max-w-[14rem] text-lg font-medium text-paper">{stat.label}</p>
      <p className="mt-1 text-sm text-silver">{known ? stat.note : "Figure to be added"}</p>
    </div>
  );
}

export function Stats() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });

  return (
    <section aria-labelledby="stats-title" className="relative overflow-hidden bg-ink py-24 text-paper sm:py-32">
      <div className="container-x">
        <div className="grid grid-cols-12 gap-x-5 gap-y-6">
          <div className="col-span-12 flex items-center gap-4 text-silver">
            <span className="h-px w-10 bg-bronze" />
            <span className="eyebrow">MAPTECH in numbers</span>
          </div>
          <h2 id="stats-title" className="col-span-12 text-h1 font-semibold text-balance lg:col-span-7">
            Measured the way we measure frames.
          </h2>
          {statsAreDemo && (
            <p className="col-span-12 self-end text-sm text-silver lg:col-span-4 lg:col-start-9 lg:text-right">
              Demo figures for preview only. Real numbers to be added.
            </p>
          )}
        </div>

        <div ref={ref} className="mt-16 grid grid-cols-1 gap-y-12 sm:grid-cols-2 sm:gap-x-8 lg:mt-24 lg:grid-cols-4 lg:gap-x-0">
          {stats.map((s, i) => (
            <Figure key={s.label} stat={s} start={inView} delay={i * 0.12} />
          ))}
        </div>
      </div>
    </section>
  );
}
