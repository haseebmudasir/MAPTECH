"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ProductCategory } from "@/data/products";
import type { ModelId } from "@/data/models";

/**
 * Shared "what is the visitor looking at" state. Lets the product grid,
 * the 3D showcase, the quote form and the WhatsApp button stay in sync.
 */
type Interest = {
  /** Human-readable product the visitor last engaged with. */
  productLabel: string | null;
  productCategory: ProductCategory | null;
  modelId: ModelId | null;
  /** Increments on every showModel call, so asking for the same model twice still works. */
  modelRequest: number;
  setInterest: (p: { label: string; category?: ProductCategory | null; modelId?: ModelId | null }) => void;
  showModel: (id: ModelId) => void;
};

const Ctx = createContext<Interest | null>(null);

export function InterestProvider({ children }: { children: React.ReactNode }) {
  const [productLabel, setLabel] = useState<string | null>(null);
  const [productCategory, setCategory] = useState<ProductCategory | null>(null);
  const [modelId, setModelId] = useState<ModelId | null>(null);
  const [modelRequest, setModelRequest] = useState(0);

  const setInterest = useCallback<Interest["setInterest"]>((p) => {
    setLabel(p.label);
    if (p.category !== undefined) setCategory(p.category);
    if (p.modelId !== undefined) setModelId(p.modelId);
  }, []);

  const showModel = useCallback((id: ModelId) => {
    setModelId(id);
    setModelRequest((n) => n + 1);
    document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const value = useMemo(
    () => ({ productLabel, productCategory, modelId, modelRequest, setInterest, showModel }),
    [productLabel, productCategory, modelId, modelRequest, setInterest, showModel],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useInterest() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useInterest must be used inside <InterestProvider>");
  return v;
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
