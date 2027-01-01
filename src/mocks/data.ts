import type { Settings, Vendor } from "../types/index.ts";

export const suppliers: Vendor[] = [
  {
    name: "AquaFlow Tankers",
    price: 1500,
    hours: 3,
    rating: 4.8,
    driver: "Ravi Kumar",
    vehicle: "TG 09 DM 2041",
    litres: 5000,
  },
  {
    name: "BlueSpring Water",
    price: 1200,
    hours: 10,
    rating: 4.6,
    driver: "Naveen Rao",
    vehicle: "TG 07 DM 3012",
    litres: 5000,
  },
  {
    name: "SwiftDrop Supply",
    price: 1700,
    hours: 2,
    rating: 4.9,
    driver: "Kiran Reddy",
    vehicle: "TG 10 DM 1033",
    litres: 5000,
  },
];
export const defaults: Settings = {
  capacity: 20000,
  water: 5000,
  reserve: 1000,
  rate: 500,
  residents: 200,
  leak: 0,
  delay: 0,
  budget: 1800,
  threshold: 30,
  approved: suppliers.map((s) => s.name),
  offline: [],
};
export const scenarios = {
  normal: { water: 16000 },
  summer: { water: 4500, rate: 680 },
  critical: { water: 1600 },
  leakage: { water: 9000, leak: 450 },
  demand: { delay: 4 },
  rejection: { offline: [suppliers[0].name] },
} satisfies Record<string, Partial<Settings>>;
export const stages = ["submitted", "accepted", "dispatched", "onWay", "delivered"] as const;
