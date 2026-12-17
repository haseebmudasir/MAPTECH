"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { products, type Product } from "@/data/products";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ProductDialog } from "./ProductDialog";
import { useInterest } from "@/lib/interest";

type Filter = "All" | "Aluminium" | "uPVC" | "Windows" | "Doors";
const filters: Filter[] = ["All", "Aluminium", "uPVC", "Windows", "Doors"];

/** Which filters each product belongs to. Sliding and casement styles come in both materials. */
const tags: Record<string, Filter[]> = {
  "aluminium-windows": ["Aluminium", "Windows"],
  "upvc-windows": ["uPVC", "Windows"],
  "aluminium-doors": ["Aluminium", "Doors"],
  "upvc-doors": ["uPVC", "Doors"],
  "sliding-windows": ["Aluminium", "uPVC", "Windows"],
  "casement-windows": ["Aluminium", "uPVC", "Windows"],
};
const materialLabel = (slug: string) => {
  const t = tags[slug];
  return t.includes("Aluminium") && t.includes("uPVC") ? "Aluminium and uPVC" : t.includes("Aluminium") ? "Aluminium" : "uPVC";
};

const ease = [0.76, 0, 0.24, 1] as const;

export function Products() {
  const [open, setOpen] = useState<Product | null>(null);
  const [active, setActive] = useState(products[0].slug);
  const [filter, setFilter] = useState<Filter>("All");
  const { setInterest } = useInterest();

  const current = products.find((p) => p.slug === active)!;
  const matches = (p: Product) => filter === "All" || tags[p.slug].includes(filter);

  const openProduct = (p: Product) => {
    setInterest({ label: p.name, category: p.category });
    setOpen(p);
  };

  const pickFilter = (f: Filter) => {
    setFilter(f);
    const first = products.find((p) => f === "All" || tags[p.slug].includes(f));
    if (first && !(f === "All" || tags[active].includes(f))) setActive(first.slug);
  };

  return (
    <section id="products" aria-labelledby="products-title" className="bg-paper-2 py-24 sm:py-32 lg:py-40">
      <div className="container-x">
        <SectionHeader
          id="products-title"
          index="02"
          eyebrow="Products"
          title={<>Windows and doors, engineered in two materials.</>}
          intro="Aluminium for slim, precise lines. uPVC for practical, easy-care comfort. Point at a product to preview it, then open it for the details."
        />

        <Reveal className="mt-16 lg:mt-20">
          <div role="tablist" aria-label="Filter products" className="flex flex-wrap gap-x-1 gap-y-2 border-b border-line">
            {filters.map((f) => (
              <button
                key={f}
                role="tab"
                type="button"
                aria-selected={filter === f}
                onClick={() => pickFilter(f)}
                className={`relative px-4 py-3 text-sm font-medium transition-colors ${filter === f ? "text-charcoal" : "text-grey hover:text-charcoal"}`}
              >
                {f}
                {filter === f && <motion.span layoutId="product-filter" className="absolute inset-x-0 -bottom-px h-0.5 bg-bronze" transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-4 grid grid-cols-12 gap-x-5">
          {/* Index list */}
          <ul className="col-span-12 lg:col-span-6">
            {products.map((p) => {
              const on = matches(p);
              const isActive = p.slug === active;
              return (
                <li key={p.slug} className="border-b border-line">
                  <div
                    className={`group transition-opacity duration-500 ${on ? "opacity-100" : "pointer-events-none opacity-25"}`}
                    onMouseEnter={() => on && setActive(p.slug)}
                  >
                    <button
                      type="button"
                      onFocus={() => on && setActive(p.slug)}
                      onClick={() => (isActive || window.matchMedia("(min-width: 1024px)").matches ? openProduct(p) : setActive(p.slug))}
                      aria-expanded={isActive}
                      tabIndex={on ? 0 : -1}
                      className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 py-6 text-left lg:py-7"
                    >
                      <span>
                        <span className={`block text-h2 font-semibold transition-[color,transform] duration-500 ease-[var(--ease-arch)] ${isActive ? "translate-x-2 text-charcoal" : "text-charcoal/45 group-hover:text-charcoal/80"}`}>
                          {p.name}
                        </span>
                        <span className="mt-2 block text-sm font-medium text-grey">{materialLabel(p.slug)}</span>
                      </span>
                      <span className={`flex size-11 items-center justify-center border transition-all duration-500 ${isActive ? "border-charcoal bg-charcoal text-paper" : "border-charcoal/20 text-charcoal/50"}`}>
                        <ArrowUpRight className={`size-5 transition-transform duration-500 ${isActive ? "rotate-45" : ""}`} strokeWidth={1.5} aria-hidden />
                      </span>
                    </button>

                    {/* Mobile / tablet: inline preview */}
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          className="overflow-hidden lg:hidden"
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          transition={{ duration: 0.6, ease }}
                        >
                          <div className="pb-8">
                            <div className="relative aspect-[4/3] overflow-hidden bg-silver/30">
                              <Image src={p.image.src} alt={p.image.alt} fill sizes="100vw" className="object-cover" />
                            </div>
                            <p className="mt-5 text-[0.95rem] text-charcoal/70">{p.summary}</p>
                            <button type="button" onClick={() => openProduct(p)} className="mt-4 inline-flex items-center gap-2 text-sm font-medium">
                              Explore product <span className="h-px w-8 bg-bronze" />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Desktop: sticky large preview */}
          <div className="relative col-span-6 col-start-7 hidden lg:block">
            <div className="sticky top-28 pt-8">
              <button type="button" onClick={() => openProduct(current)} className="group relative block aspect-[5/6] max-h-[calc(100svh-9rem)] w-full overflow-hidden bg-silver/30 text-left" aria-label={`Open ${current.name} details`}>
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.div
                    key={current.slug}
                    className="absolute inset-0"
                    initial={{ clipPath: "inset(100% 0 0 0)" }}
                    animate={{ clipPath: "inset(0% 0 0 0)" }}
                    exit={{ opacity: 1 }}
                    transition={{ duration: 0.9, ease }}
                  >
                    <motion.div className="h-full w-full" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}>
                      <Image src={current.image.src} alt={current.image.alt} fill sizes="45vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-arch)] group-hover:scale-[1.04]" />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgb(22_26_28/0.85),transparent)] p-8 pt-24 text-paper">
                  <AnimatePresence mode="wait">
                    <motion.div key={current.slug} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45 }}>
                      <p className="max-w-md text-lead">{current.summary}</p>
                      <ul className="mt-5 space-y-1.5 text-sm text-paper/80">
                        {current.points.map((pt) => (
                          <li key={pt} className="flex gap-3">
                            <span className="mt-[0.6em] h-px w-3 shrink-0 bg-bronze" />
                            {pt}
                          </li>
                        ))}
                      </ul>
                      <span className="mt-6 inline-flex items-center gap-3 text-sm font-medium">
                        Explore product
                        <span className="h-px w-8 bg-bronze transition-all duration-500 group-hover:w-14" />
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <span className="absolute left-5 top-5 bg-paper/90 px-2.5 py-1 text-sm font-medium text-grey">Illustrative image</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <ProductDialog product={open} onClose={() => setOpen(null)} />
    </section>
  );
}
