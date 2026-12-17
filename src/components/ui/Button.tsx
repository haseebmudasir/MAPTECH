import { ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "dark" | "outline" | "outline-light" | "text" | "text-light";

const base =
  "group/btn relative inline-flex items-center justify-center gap-3 whitespace-nowrap text-[0.9375rem] font-semibold tracking-[-0.005em] transition-[background-color,color,border-color,transform] duration-300 ease-[var(--ease-arch)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "h-12 px-6 bg-bronze text-ink hover:bg-paper",
  dark: "h-12 px-6 bg-charcoal text-paper hover:bg-bronze hover:text-ink",
  outline: "h-12 px-6 border border-charcoal/30 text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-paper",
  "outline-light": "h-12 px-6 border border-paper/40 text-paper hover:border-paper hover:bg-paper hover:text-charcoal",
  text: "h-auto px-0 text-charcoal",
  "text-light": "h-auto px-0 text-paper",
};

function Inner({ children, icon }: { children: ReactNode; icon: boolean }) {
  return (
    <>
      <span>{children}</span>
      {icon && (
        <ArrowUpRight
          aria-hidden
          className="size-4 transition-transform duration-300 ease-[var(--ease-arch)] group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
          strokeWidth={1.75}
        />
      )}
    </>
  );
}

type Common = { variant?: Variant; icon?: boolean; className?: string; children: ReactNode };

export function ButtonLink({ variant = "primary", icon = false, className = "", children, ...rest }: Common & ComponentProps<"a">) {
  const underline = variant.startsWith("text")
    ? "after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-100 after:bg-current after:transition-transform after:duration-500 hover:after:scale-x-0 pb-1"
    : "";
  return (
    <a className={`${base} ${variants[variant]} ${underline} ${className}`} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </a>
  );
}

export function Button({ variant = "primary", icon = false, className = "", children, ...rest }: Common & ComponentProps<"button">) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </button>
  );
}
