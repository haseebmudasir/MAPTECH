import { images, type Img } from "./images";

export type ProjectCategory = "Residential" | "Commercial" | "Modern Architecture";

/**
 * Illustrative product applications using stock photography.
 * These are NOT completed MAPTECH projects. When real project photos are
 * available, replace entries and set `isMaptechProject: true`.
 */
export type Project = {
  id: string;
  title: string;
  category: ProjectCategory;
  application: string;
  image: Img;
  /** Grid shape hint for the editorial layout. */
  shape: "tall" | "wide" | "square";
  isMaptechProject: boolean;
};

export const projectCategories: ProjectCategory[] = ["Residential", "Commercial", "Modern Architecture"];

export const projects: Project[] = [
  { id: "p1", title: "Dusk-lit family house", category: "Modern Architecture", application: "Tall fixed and opening aluminium glazing", image: images.heroHouse, shape: "wide", isMaptechProject: false },
  { id: "p2", title: "Apartment façade", category: "Residential", application: "Repeated casement windows with balcony doors", image: images.apartments, shape: "tall", isMaptechProject: false },
  { id: "p3", title: "Office towers", category: "Commercial", application: "Glazed curtain-wall façades", image: images.towers, shape: "square", isMaptechProject: false },
  { id: "p4", title: "Poolside villa", category: "Residential", application: "Aluminium sliding doors onto a terrace", image: images.whiteVilla, shape: "square", isMaptechProject: false },
  { id: "p5", title: "Black-clad townhouse", category: "Modern Architecture", application: "Glazed entrance door and ribbon windows", image: images.darkFacade, shape: "tall", isMaptechProject: false },
  { id: "p6", title: "Open-plan office", category: "Commercial", application: "Framed glass partitions and internal doors", image: images.office, shape: "wide", isMaptechProject: false },
  { id: "p7", title: "Two-storey terrace house", category: "Modern Architecture", application: "Full-height glazed openings on both floors", image: images.terraceVilla, shape: "wide", isMaptechProject: false },
  { id: "p8", title: "Timber-clad home", category: "Residential", application: "Entrance door with side windows", image: images.timberHouse, shape: "square", isMaptechProject: false },
  { id: "p9", title: "Cubic white villa", category: "Modern Architecture", application: "Large dark-framed windows and sliding doors", image: images.cubicVilla, shape: "square", isMaptechProject: false },
  { id: "p10", title: "Coastal villa", category: "Residential", application: "Horizontal window bands and sliding doors", image: images.poolVilla, shape: "wide", isMaptechProject: false },
];
