/** Temporary text wordmark — replace with the official MAPTECH logo when supplied. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg aria-hidden viewBox="0 0 20 20" className="size-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="1" y="1" width="18" height="18" />
        <path d="M10 1v18M1 10h9" />
        <rect x="12.2" y="3.2" width="4.6" height="4.6" fill="#c58b45" stroke="none" />
      </svg>
      <span className="text-[1.05rem] font-extrabold tracking-[0.22em]">MAPTECH</span>
    </span>
  );
}
