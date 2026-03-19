export interface FurnitureItem {
  id: string;
  name: string;
  category: "Sofa" | "Chair" | "Table" | "Bed" | "Storage" | "Lighting" | "Decor" | "Plant";
  emoji: string;
  primaryColor: string;
  width: number;
  depth: number;
  height: number;
  style: string[];
  priceRange: "$" | "$$" | "$$$" | "$$$$";
  description: string;
  modelUrl?: string;
}

export const FURNITURE_CATALOG: FurnitureItem[] = [
  {
    id: "local-bottle",
    name: "Aged Glass Vessel",
    category: "Decor",
    emoji: "🏺",
    primaryColor: "#a2b5a2",
    width: 25,
    depth: 25,
    height: 60,
    style: ["Industrial", "Vintage"],
    priceRange: "$$",
    description: "High-fidelity generated glass model from local assets.",
    modelUrl: "/models/local/bottle.glb"
  }
];
