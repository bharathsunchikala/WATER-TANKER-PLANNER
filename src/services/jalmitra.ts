import type { paths } from "../types/v1";
import type { Order, Schema, Settings } from "../types";
import { vendor } from "../utils/model";
import { api } from "./client";

export const connected = import.meta.env.VITE_DATA_MODE === "api";
type Session = Schema["SessionOut"];
type Method = "get" | "post" | "patch";
type Body<T> = T extends { requestBody: { content: { "application/json": infer D } } } ? D : undefined;
type Result<T> = T extends { responses: infer R }
  ? R[keyof R & (200 | 201)] extends { content: { "application/json": infer D } }
    ? D
    : never
  : never;

// Tab-scoped demo credentials survive reloads. Never persist them in mock data or URLs.
const key = "jalmitra.session." + api.defaults.baseURL;
let session: Session | undefined;
try {
  if (connected) session = JSON.parse(sessionStorage.getItem(key) || "null") ?? undefined;
} catch {
  /* Storage may be disabled. */
}

export class RequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<M extends Method, P extends keyof paths>(
  method: M,
  path: P & (paths[P][M] extends undefined ? never : unknown),
  data: Body<paths[P][M]>,
  options: { supplier?: boolean; booking?: string; idempotency?: string } = {},
): Promise<Result<paths[P][M]>> {
  const headers: Record<string, string> = {};
  if (session && path !== "/api/v1/demo/session") {
    headers.Authorization = "Bearer " + session.session_token;
    if (options.supplier) headers["X-Supplier-Token"] = session.supplier_token;
  }
  if (options.idempotency) headers["Idempotency-Key"] = options.idempotency;
  const url = path.replace("{booking_id}", options.booking ?? "");
  const res = await api.request({ method, url, headers, data });
  if (res.status >= 400 || !res.data || typeof res.data !== "object")
    throw new RequestError(res.status, typeof res.data?.detail === "string" ? res.data.detail : "");
  return res.data;
}

export async function start(reset = false) {
  session =
    reset && session
      ? await request("post", "/api/v1/demo/reset", undefined)
      : await request("post", "/api/v1/demo/session", undefined);
  try {
    sessionStorage.setItem(key, JSON.stringify(session));
  } catch {
    /* In-memory only. */
  }
}

export const interpret = (body: Schema["Command"]) => request("post", "/api/v1/nlp/interpret", body);
export const reading = (available_litres: number) =>
  request("post", "/api/v1/readings", { available_litres });
export const simulate = (body: Schema["Simulation"]) =>
  request("post", "/api/v1/simulator/update", body, { supplier: body.scenario === "tanker_delivery" });
export const confirm = (quote_id: string, idempotency: string) =>
  request("post", "/api/v1/bookings", { quote_id, confirmed: true }, { idempotency });
export const transition = (booking: string, status: Schema["Transition"]["status"]) =>
  request(
    "patch",
    "/api/v1/bookings/{booking_id}/status",
    { status },
    { booking, supplier: status !== "cancelled" },
  );

const stages = { pending: 0, accepted: 1, en_route: 3, delivered: 4, rejected: -1, cancelled: -2 };
export async function snapshot() {
  if (!session) await start();
  const [home, bookings, recommendation, analytics, alerts, ml] = await Promise.all([
    request("get", "/api/v1/home", undefined),
    request("get", "/api/v1/bookings", undefined),
    request("post", "/api/v1/recommendations", undefined),
    request("get", "/api/v1/analytics", undefined),
    request("get", "/api/v1/anomalies", undefined),
    request("get", "/api/v1/predictions", undefined),
  ]);
  const suppliers = recommendation.suppliers;
  const orders: Order[] = bookings.map((b) => {
    const supplier = suppliers.find((s) => s.supplier_id === b.supplier_id);
    if (!supplier) throw new Error("Booking supplier missing");
    return {
      ...vendor(supplier),
      quote: undefined,
      price: b.price_paise / 100,
      litres: b.litres,
      id: b.booking_id,
      created: Date.parse(b.created_at),
      changed: Date.parse(b.history.at(-1)?.changed_at ?? b.created_at),
      stage: stages[b.status],
      saving: 0,
    };
  });
  const settings: Settings = {
    remote: { home, recommendation, analytics, alerts, ml },
    water: home.available_litres,
    capacity: home.capacity_litres,
    reserve: home.reserve_litres,
    residents: home.residents,
    rate: home.hourly_litres,
    budget: home.budget_paise / 100,
    threshold: 30,
    delay: 0,
    leak: 0,
    approved: suppliers.filter((s) => s.suitable).map((s) => s.name),
    offline: suppliers.filter((s) => !s.available).map((s) => s.name),
  };
  return { settings, orders };
}
