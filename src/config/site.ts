/**
 * MAPTECH — site-wide configuration.
 *
 * Everything company-specific lives here so it can be replaced without
 * touching components. Values marked `placeholder: true` are NOT real
 * MAPTECH details; replace them before launch.
 */

export type ContactValue = {
  /** What visitors see. */
  display: string;
  /** Machine value used in links (tel:, mailto:, wa.me). Empty = not set yet. */
  value: string;
  /** True while the value is a stand-in, so the UI can mark it. */
  placeholder: boolean;
};

export const site = {
  name: "MAPTECH",
  tagline: "Aluminium & uPVC Windows and Doors",
  description:
    "MAPTECH supplies and installs aluminium and uPVC windows and doors, combining modern aesthetics with practical, everyday functionality.",
  /** Set to the production URL, e.g. https://www.maptech.com */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  contact: {
    phone: {
      display: "Business phone — to be added",
      value: process.env.NEXT_PUBLIC_BUSINESS_PHONE ?? "",
      placeholder: !process.env.NEXT_PUBLIC_BUSINESS_PHONE,
    },
    whatsapp: {
      display: "WhatsApp — to be added",
      /** International format, digits only, e.g. 441234567890 */
      value: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
      placeholder: !process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
    },
    email: {
      display: "Email — to be added",
      value: process.env.NEXT_PUBLIC_BUSINESS_EMAIL ?? "",
      placeholder: !process.env.NEXT_PUBLIC_BUSINESS_EMAIL,
    },
    address: {
      display: "Showroom / office address — to be added",
      value: "",
      placeholder: true,
    },
    hours: {
      display: "Operating hours — to be added",
      value: "",
      placeholder: true,
    },
  } satisfies Record<string, ContactValue>,

  /**
   * Google Maps embed URL for the business location.
   * Leave empty until a real address exists — no map is shown while empty.
   */
  mapEmbedUrl: "",

  socials: [
    { label: "Instagram", href: "" },
    { label: "Facebook", href: "" },
    { label: "LinkedIn", href: "" },
  ] as { label: string; href: string }[],

  whatsappMessage:
    "Hello MAPTECH, I would like to enquire about your aluminium and uPVC windows and doors.",

  nav: [
    { label: "Home", href: "#top" },
    { label: "About", href: "#about" },
    { label: "Products", href: "#products" },
    { label: "3D House", href: "#house" },
    { label: "3D Showcase", href: "#showcase" },
    // Projects (#projects) and Why MAPTECH (#why) are added back once those sections are built.
    { label: "Contact", href: "#contact" },
  ],
} as const;

/** Helper for display text that uses the real value when configured. */
export function contactText(c: ContactValue, real?: string) {
  return c.placeholder ? c.display : real ?? c.value;
}
