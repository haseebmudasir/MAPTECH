"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Box, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Product } from "@/data/products";
import { getModel } from "@/data/models";
import { ButtonLink } from "@/components/ui/Button";
import { scrollToId, useInterest } from "@/lib/interest";
import { whatsappUrl } from "@/lib/whatsapp";

/** Flip on once the interactive 3D showcase section is live. */
const SHOWCASE_READY = true;

export function ProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const { showModel } = useInterest();

  useEffect(() => {
    if (!product) return;
    lastFocus.current = document.activeElement as HTMLElement;
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lastFocus.current?.focus();
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div className="fixed inset-0 z-[60] flex justify-end" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <motion.div
            className="absolute inset-0 bg-ink/60"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-dialog-title"
            className="relative flex h-full w-full max-w-[1040px] flex-col overflow-y-auto bg-paper md:flex-row"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="relative aspect-[4/3] shrink-0 md:aspect-auto md:w-[46%]">
              <Image src={product.image.src} alt={product.image.alt} fill sizes="(min-width:768px) 480px, 100vw" className="object-cover" />
              <span className="absolute bottom-4 left-4 bg-paper/90 px-2.5 py-1 text-sm font-medium text-grey">
                Illustrative image
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-10 lg:p-14">
              <div className="flex items-start justify-between gap-6">
                <p className="eyebrow flex items-center gap-3 text-grey">
                  <span className="h-px w-10 bg-bronze" />
                  {product.category.includes("Door") ? "Doors" : "Windows"}
                </p>
                <button data-autofocus type="button" onClick={onClose} aria-label="Close product details" className="-mr-2 -mt-2 inline-flex size-11 items-center justify-center hover:text-bronze">
                  <X strokeWidth={1.5} />
                </button>
              </div>
              <h2 id="product-dialog-title" className="mt-6 text-h2 font-semibold">
                {product.name}
              </h2>
              <p className="mt-6 text-lead text-charcoal/75">{product.description}</p>

              <ul className="mt-10 border-t border-line">
                {product.points.map((pt) => (
                  <li key={pt} className="flex gap-4 border-b border-line py-4 text-[0.95rem]">
                    <span className="mt-[0.65em] h-px w-4 shrink-0 bg-bronze" />
                    {pt}
                  </li>
                ))}
              </ul>

              {SHOWCASE_READY && product.models.length > 0 && (
                <div className="mt-10">
                  <p className="eyebrow text-grey">Explore in 3D</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.models.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          onClose();
                          setTimeout(() => showModel(id), 350);
                        }}
                        className="inline-flex items-center gap-2 border border-charcoal/20 px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-charcoal hover:bg-charcoal hover:text-paper"
                      >
                        <Box className="size-4" strokeWidth={1.5} aria-hidden />
                        {getModel(id).name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto flex flex-col gap-3 pt-12 sm:flex-row">
                <ButtonLink
                  href="#contact"
                  variant="dark"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    setTimeout(() => scrollToId("contact"), 350);
                  }}
                >
                  Request a Quote
                </ButtonLink>
                <ButtonLink href={whatsappUrl(product.name)} target="_blank" rel="noopener noreferrer" variant="outline" icon={false}>
                  Ask on WhatsApp
                </ButtonLink>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
