import { images, type Img } from "./images";
import type { ModelId } from "./models";

export type ProductCategory =
  | "Aluminium Windows"
  | "uPVC Windows"
  | "Aluminium Doors"
  | "uPVC Doors"
  | "Other";

export type Product = {
  slug: string;
  index: string;
  name: string;
  /** Used to prefill the quote form's product type. */
  category: ProductCategory;
  summary: string;
  description: string;
  /** Short, factual points — describe the product type, not test results. */
  points: string[];
  image: Img;
  /** Related interactive 3D models (only ones that exist in data/models.ts). */
  models: ModelId[];
};

export const products: Product[] = [
  {
    slug: "aluminium-windows",
    index: "01",
    name: "Aluminium Windows",
    category: "Aluminium Windows",
    summary: "Slim sightlines and large glass areas for contemporary façades.",
    description:
      "Aluminium is strong enough to hold large glass panes in very slim profiles, which keeps frames visually light and lets more daylight in. It suits modern homes and commercial buildings where clean lines matter.",
    points: [
      "Slim frame profiles with generous glass area",
      "Sliding and casement opening styles",
      "Powder-coated or anodised finishes",
    ],
    image: images.whiteVilla,
    models: ["alu-sliding-window", "alu-casement-window"],
  },
  {
    slug: "upvc-windows",
    index: "02",
    name: "uPVC Windows",
    category: "uPVC Windows",
    summary: "Multi-chamber frames for comfortable, low-maintenance rooms.",
    description:
      "uPVC frames are made from rigid, multi-chambered profiles that are easy to keep clean and do not need repainting. A practical, cost-conscious choice for homes and renovations.",
    points: [
      "Multi-chamber profiles with rounded edges",
      "Wipe-clean surface, no repainting",
      "White and coloured finishes",
    ],
    image: images.brightInterior,
    models: ["upvc-sliding-window", "upvc-casement-window"],
  },
  {
    slug: "aluminium-doors",
    index: "03",
    name: "Aluminium Doors",
    category: "Aluminium Doors",
    summary: "Entrance, hinged and sliding doors with a precise, modern finish.",
    description:
      "Aluminium doors combine rigidity with slim frames, making them a natural fit for wide openings, glazed entrances and sliding patio systems.",
    points: [
      "Sliding patio and hinged entrance configurations",
      "Large glazed panels in slim frames",
      "Finishes matched to aluminium windows",
    ],
    image: images.darkFacade,
    models: ["alu-sliding-door"],
  },
  {
    slug: "upvc-doors",
    index: "04",
    name: "uPVC Doors",
    category: "uPVC Doors",
    summary: "Solid, practical doors for entrances, kitchens and gardens.",
    description:
      "uPVC doors use reinforced multi-chamber profiles with glazed or panelled infills. They are a dependable, easy-care option for residential entrances and back doors.",
    points: [
      "Hinged doors with glazed or panelled infill",
      "Lever handles with multi-point locking hardware",
      "Easy-care surfaces",
    ],
    image: images.timberHouse,
    models: ["upvc-door"],
  },
  {
    slug: "sliding-windows",
    index: "05",
    name: "Sliding Windows",
    category: "Aluminium Windows",
    summary: "Panels glide along a track — no swing space needed.",
    description:
      "Sliding windows open horizontally along a track, so they never project into the room or outside. Ideal for wide openings, balconies and spaces next to walkways.",
    points: [
      "Horizontal sliding sash on a dual track",
      "No inward or outward swing",
      "Available in aluminium and uPVC",
    ],
    image: images.livingSliding,
    models: ["alu-sliding-window", "upvc-sliding-window", "alu-sliding-door"],
  },
  {
    slug: "casement-windows",
    index: "06",
    name: "Casement Windows",
    category: "uPVC Windows",
    summary: "Side-hinged sashes that open fully for ventilation.",
    description:
      "A casement window is hinged on one side and swings open like a door, giving a full, unobstructed opening for fresh air and easy cleaning.",
    points: [
      "Side-hung sash on concealed or butt hinges",
      "Lever handle with locking mechanism",
      "Available in aluminium and uPVC",
    ],
    image: images.apartments,
    models: ["alu-casement-window", "upvc-casement-window"],
  },
];
