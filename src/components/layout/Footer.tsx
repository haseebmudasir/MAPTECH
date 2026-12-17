import { site, type ContactValue } from "@/config/site";
import { products } from "@/data/products";
import { Wordmark } from "@/components/ui/Wordmark";
import { whatsappUrl } from "@/lib/whatsapp";

function ContactLine({ label, c, href }: { label: string; c: ContactValue; href?: string }) {
  return (
    <li className="flex flex-col gap-1">
      <span className="eyebrow text-grey">{label}</span>
      {c.placeholder ? (
        <span className="text-paper/45 italic">{c.display}</span>
      ) : href ? (
        <a href={href} className="text-paper/85 transition-colors hover:text-bronze">{c.value}</a>
      ) : (
        <span className="text-paper/85">{c.value}</span>
      )}
    </li>
  );
}

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  const { contact } = site;
  return (
    <footer id="contact" aria-labelledby="footer-title" className="bg-charcoal text-paper">
      <h2 id="footer-title" className="sr-only">Contact and site information</h2>
      <div className="container-x py-20 sm:py-24">
        <div className="grid grid-cols-12 gap-x-5 gap-y-14">
          <div className="col-span-12 lg:col-span-4">
            <Wordmark className="text-paper" />
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-paper/60">{site.description}</p>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-3 border border-paper/25 px-5 py-3 text-sm font-medium transition-colors hover:border-bronze hover:text-bronze"
            >
              Chat on WhatsApp
            </a>
          </div>

          <nav aria-label="Footer" className="col-span-6 sm:col-span-4 lg:col-span-2 lg:col-start-6">
            <p className="eyebrow text-grey">Navigate</p>
            <ul className="mt-6 space-y-3 text-[0.95rem]">
              {site.nav.map((n) => (
                <li key={n.href}><a href={n.href} className="text-paper/80 transition-colors hover:text-bronze">{n.label}</a></li>
              ))}
            </ul>
          </nav>

          <div className="col-span-6 sm:col-span-4 lg:col-span-2">
            <p className="eyebrow text-grey">Products</p>
            <ul className="mt-6 space-y-3 text-[0.95rem]">
              {products.map((p) => (
                <li key={p.slug}><a href="#products" className="text-paper/80 transition-colors hover:text-bronze">{p.name}</a></li>
              ))}
            </ul>
          </div>

          <div className="col-span-12 sm:col-span-4 lg:col-span-3">
            <p className="eyebrow text-grey">Contact</p>
            <ul className="mt-6 space-y-5 text-[0.95rem]">
              <ContactLine label="Phone" c={contact.phone} href={`tel:${contact.phone.value}`} />
              <ContactLine label="Email" c={contact.email} href={`mailto:${contact.email.value}`} />
              <ContactLine label="Address" c={contact.address} />
              <ContactLine label="Hours" c={contact.hours} />
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-6 border-t border-line-light pt-8 text-sm text-paper/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© <CopyrightYear /> MAPTECH. All rights reserved.</p>
          <ul className="flex gap-6">
            {site.socials.map((s) => (
              <li key={s.label}>
                {s.href ? (
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-bronze">{s.label}</a>
                ) : (
                  <span title="Link to be added" className="cursor-default">{s.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
