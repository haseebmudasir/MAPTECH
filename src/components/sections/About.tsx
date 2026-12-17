import Image from "next/image";
import { images } from "@/data/images";
import { ButtonLink } from "@/components/ui/Button";
import { MaskReveal, Reveal } from "@/components/ui/Reveal";

const scope = [
  { k: "Materials", v: "Aluminium and uPVC" },
  { k: "Products", v: "Windows and doors" },
  { k: "Service", v: "Consultation to installation" },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative py-24 sm:py-32 lg:py-40">
      <div className="container-x grid grid-cols-12 gap-x-5 gap-y-14">
        <div className="col-span-12 lg:col-span-6">
          <MaskReveal className="aspect-[4/5] bg-paper-2 sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image src={images.livingSliding.src} alt={images.livingSliding.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </MaskReveal>
          <p className="mt-4 flex justify-between text-xs text-grey">
            <span>Slim-frame sliding doors opening onto a terrace</span>
            <span>Illustrative image</span>
          </p>
        </div>

        <div className="col-span-12 flex flex-col justify-center lg:col-span-5 lg:col-start-8">
          <Reveal>
            <p className="eyebrow mb-8 flex items-center gap-3 text-grey">
              <span className="h-px w-10 bg-bronze" />
              About MAPTECH
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 id="about-title" className="text-h2 font-semibold text-balance">
              Built Around Quality. <span className="text-grey">Designed for Life.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-8 max-w-xl text-lead text-charcoal/75">
              At MAPTECH, we specialize in aluminium and uPVC window and door solutions that combine modern aesthetics with practical functionality. Our focus is on quality materials, precision craftsmanship, and solutions designed for everyday living.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <dl className="mt-12 grid grid-cols-1 border-t border-line sm:grid-cols-3">
              {scope.map((s) => (
                <div key={s.k} className="border-b border-line py-5 sm:border-b-0 sm:pr-4">
                  <dt className="eyebrow text-grey">{s.k}</dt>
                  <dd className="mt-3 text-[0.95rem] font-semibold">{s.v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.24} className="mt-12">
            <ButtonLink href="#products" variant="text">
              Discover MAPTECH
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
