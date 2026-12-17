import Image from "next/image";
import { images } from "@/data/images";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { whatsappUrl } from "@/lib/whatsapp";

export function CallToAction() {
  return (
    <section data-hide-whatsapp aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-ink text-paper">
      <Image src={images.terraceVilla.src} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-35" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(22_26_28/0.95)_0%,rgb(22_26_28/0.7)_60%,rgb(22_26_28/0.4)_100%)]" />
      <div className="container-x grid grid-cols-12 gap-x-5 gap-y-10 py-24 sm:py-32">
        <Reveal className="col-span-12 lg:col-span-8">
          <p className="eyebrow mb-8 flex items-center gap-3 text-silver">
            <span className="h-px w-8 bg-bronze" />
            Start a project
          </p>
          <h2 id="cta-title" className="text-h1 font-semibold text-balance">
            Planning new windows or doors? Let&apos;s talk measurements.
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="col-span-12 flex flex-col justify-end gap-6 lg:col-span-4">
          <p className="text-lead text-paper/70">Tell us about your project and we&apos;ll help you choose a suitable aluminium or uPVC solution.</p>
          <div className="flex flex-col items-start gap-3 sm:flex-row lg:flex-col">
            <ButtonLink href="#contact" variant="primary">Get a Free Quote</ButtonLink>
            <ButtonLink href={whatsappUrl()} target="_blank" rel="noopener noreferrer" variant="outline-light" icon={false}>
              Message on WhatsApp
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
