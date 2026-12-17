"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { images } from "@/data/images";
import { ButtonLink } from "@/components/ui/Button";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);

  const rise = (delay: number) =>
    reduce ? {} : { initial: { y: "110%" }, animate: { y: "0%" }, transition: { duration: 1.2, delay, ease } };
  const fade = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, delay, ease } };

  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      <motion.div className="absolute inset-0 -z-10" style={{ y: imgY }}>
        <motion.div
          className="h-full w-full"
          initial={reduce ? false : { scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease }}
        >
          <Image src={images.heroHouse.src} alt={images.heroHouse.alt} fill priority sizes="100vw" quality={75} className="object-cover object-[62%_50%]" />
        </motion.div>
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(22_26_28/0.55)_0%,rgb(22_26_28/0)_28%,rgb(22_26_28/0.15)_55%,rgb(22_26_28/0.88)_100%)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(22_26_28/0.55)_0%,transparent_60%)]" />

      <div className="container-x flex flex-1 flex-col justify-end pb-10 pt-32 sm:pb-14">
        <h1 id="hero-title" className="text-display font-semibold">
          <span className="block overflow-hidden pb-[0.04em]">
            <motion.span className="block" {...rise(0.3)}>Precision in</motion.span>
          </span>
          <span className="block overflow-hidden pb-[0.06em] pl-[0.9em] sm:pl-[1.6em]">
            <motion.span className="block" {...rise(0.42)}>Every Frame.</motion.span>
          </span>
        </h1>

        <div className="mt-10 grid grid-cols-12 items-end gap-x-5 gap-y-8 border-t border-paper/20 pt-8 sm:mt-14">
          <motion.p className="col-span-12 max-w-md text-lead text-paper/85 md:col-span-6 lg:col-span-5" {...fade(0.8)}>
            Premium Aluminium &amp; uPVC Window Solutions Designed for Modern Living.
          </motion.p>
          <motion.div className="col-span-12 flex flex-col gap-3 sm:flex-row md:col-span-6 md:justify-end lg:col-span-7" {...fade(0.95)}>
            <ButtonLink href="#products" variant="primary">Explore Our Products</ButtonLink>
            <ButtonLink href="#contact" variant="outline-light">Request a Quote</ButtonLink>
          </motion.div>
        </div>

        <motion.div className="mt-8 flex items-center justify-between text-xs text-paper/55" {...fade(1.2)}>
          <a href="#about" className="group flex items-center gap-3 transition-colors hover:text-paper" aria-label="Scroll to About MAPTECH">
            <span className="relative h-8 w-px overflow-hidden bg-paper/25">
              <span className="animate-scroll-cue absolute inset-0 bg-bronze" />
            </span>
            Scroll
          </a>
          <span>Illustrative photograph</span>
        </motion.div>
      </div>
    </section>
  );
}
