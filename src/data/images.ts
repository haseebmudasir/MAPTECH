/**
 * Temporary photography (Unsplash, free licence). These are stock images,
 * NOT MAPTECH installations. Swap `src` for real MAPTECH photography
 * (e.g. "/images/projects/villa-01.jpg" in /public) when available.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export type Img = { src: string; alt: string; width: number; height: number };

export const images = {
  heroHouse: {
    src: u("1600585154340-be6161a56a0c"),
    alt: "Contemporary two-storey house at dusk with tall dark-framed glazing lit from within",
    width: 3000,
    height: 2000,
  },
  livingSliding: {
    src: u("1600607687939-ce8a6c25118c"),
    alt: "Open-plan living room opening onto a terrace through slim black-framed sliding glass doors",
    width: 3000,
    height: 2040,
  },
  whiteVilla: {
    src: u("1512917774080-9991f1c4c750"),
    alt: "White single-storey villa with dark aluminium-framed sliding glazing facing a pool",
    width: 3000,
    height: 2000,
  },
  terraceVilla: {
    src: u("1613490493576-7fde63acd811"),
    alt: "Two-storey modern house with full-height glazed openings behind an infinity pool",
    width: 3000,
    height: 2000,
  },
  towers: {
    src: u("1486406146926-c627a92ad1ab"),
    alt: "Looking up at glass curtain-wall office towers against a pale sky",
    width: 3000,
    height: 2000,
  },
  timberHouse: {
    src: u("1600047509807-ba8f99d2cdde"),
    alt: "Modern family home with timber cladding, a dark entrance door and framed windows",
    width: 3000,
    height: 2514,
  },
  brightInterior: {
    src: u("1600210492486-724fe5c67fb0"),
    alt: "Sunlit living room with a large white-framed multi-pane window",
    width: 3000,
    height: 2250,
  },
  apartments: {
    src: u("1545324418-cc1a3fa10c00"),
    alt: "Apartment building façade with rows of framed windows and glass balconies",
    width: 2250,
    height: 3000,
  },
  poolVilla: {
    src: u("1580587771525-78b9dba3b914"),
    alt: "Modern villa with large horizontal window bands and sliding doors to a pool deck",
    width: 3000,
    height: 2250,
  },
  office: {
    src: u("1497366216548-37526070297c"),
    alt: "Commercial office interior with a corridor of black-framed glass partitions",
    width: 3000,
    height: 2004,
  },
  darkFacade: {
    src: u("1600585154526-990dced4db0d"),
    alt: "Dark panelled façade with a glazed entrance door and slim ribbon windows at dusk",
    width: 2000,
    height: 3000,
  },
  cubicVilla: {
    src: u("1600596542815-ffad4c1539a9"),
    alt: "Cubic white villa with frameless glass balustrades and large dark-framed windows",
    width: 3000,
    height: 1992,
  },
  bathroom: {
    src: u("1600566752355-35792bedcfea"),
    alt: "Dark tiled bathroom lit by a long horizontal high-level window",
    width: 2000,
    height: 3000,
  },
} satisfies Record<string, Img>;
