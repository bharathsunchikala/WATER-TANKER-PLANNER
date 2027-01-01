import type { components } from "./v1";
export type Schema = components["schemas"];
export type Remote = {
  home: Schema["Home"];
  recommendation: Schema["Recommendation"];
  analytics: Schema["Analytics"];
  alerts: Schema["Alert"][];
  ml: Schema["Forecast"];
};
export type Lang = "en" | "te" | "hi";
export type Role = "caretaker" | "admin" | "supplier";
export type Settings = {
  remote?: Remote;
  capacity: number;
  water: number;
  reserve: number;
  rate: number;
  residents: number;
  leak: number;
  delay: number;
  budget: number;
  threshold: number;
  approved: string[];
  offline: string[];
};
export type Vendor = {
  quote?: Schema["Option"];
  name: string;
  price: number;
  hours: number;
  driver: string;
  vehicle: string;
  rating?: number;
  litres: number;
};
export type Order = Vendor & {
  id: string;
  created: number;
  changed: number;
  stage: number;
  saving: number;
};
export type Chat = { question: string; reply: string; lang: Lang };
