import { Reveal } from "./Reveal";

type Props = {
  /** Kept for API compatibility; sections are not numbered. */
  index?: string;
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  tone?: "light" | "dark";
  aside?: React.ReactNode;
  id?: string;
};

/** Editorial section header: index + eyebrow on a rule, big heading left, intro right. */
export function SectionHeader({ eyebrow, title, intro, tone = "light", aside, id }: Props) {
  const muted = tone === "dark" ? "text-silver" : "text-grey";
  return (
    <div className="grid grid-cols-12 gap-x-5 gap-y-8">
      <Reveal className="col-span-12">
        <div className={`flex items-center gap-4 ${muted}`}>
          <span className="h-px w-10 bg-bronze" />
          <span className="eyebrow">{eyebrow}</span>
        </div>
      </Reveal>
      <Reveal className="col-span-12 lg:col-span-7" delay={0.05}>
        <h2 id={id} className="text-h1 font-semibold text-balance">
          {title}
        </h2>
      </Reveal>
      {(intro || aside) && (
        <Reveal className="col-span-12 flex flex-col justify-end gap-6 lg:col-span-4 lg:col-start-9" delay={0.12}>
          {intro && <p className={`text-lead ${tone === "dark" ? "text-paper/70" : "text-charcoal/70"}`}>{intro}</p>}
          {aside}
        </Reveal>
      )}
    </div>
  );
}
