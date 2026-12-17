"use client";

import { useEffect, useState } from "react";
import { useInterest } from "@/lib/interest";
import { whatsappUrl } from "@/lib/whatsapp";

/** Floating WhatsApp CTA. Includes the product the visitor last opened, if any. */
export function WhatsAppButton() {
  const { productLabel } = useInterest();
  const [visible, setVisible] = useState(false);
  // Hide while an element that has its own WhatsApp action is on screen, so the
  // floating button never covers it.
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll("[data-hide-whatsapp]"));
    if (!targets.length) return;
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target));
        setCovered(onScreen.size > 0);
      },
      { threshold: 0 },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      // Appear once the visitor has scrolled past the interactive hero.
      const hero = document.getElementById("top");
      const end = hero ? hero.offsetHeight - window.innerHeight * 0.5 : window.innerHeight * 0.6;
      setVisible(window.scrollY > end);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href={whatsappUrl(productLabel)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={productLabel ? `Ask about ${productLabel} on WhatsApp` : "Chat with MAPTECH on WhatsApp"}
      className={`group fixed bottom-5 right-5 z-40 flex h-14 items-center gap-0 overflow-hidden bg-charcoal pl-4 pr-4 text-paper shadow-[0_10px_30px_-10px_rgb(0_0_0/0.5)] transition-all duration-500 ease-[var(--ease-arch)] hover:bg-ink sm:bottom-8 sm:right-8 ${
        visible && !covered ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0 text-[#25D366]" fill="currentColor">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.24 8.24 0 0 1 8.24 8.25c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.06 0 1.22.88 2.39 1 2.56.13.17 1.74 2.65 4.2 3.72.59.25 1.05.41 1.4.52.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
      </svg>
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-medium transition-all duration-500 ease-[var(--ease-arch)] group-hover:ml-3 group-hover:max-w-[12rem] group-focus-visible:ml-3 group-focus-visible:max-w-[12rem]">
        Chat on WhatsApp
      </span>
    </a>
  );
}
