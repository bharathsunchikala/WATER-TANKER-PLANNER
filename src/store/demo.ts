import { create } from "zustand";
import { defaults } from "../mocks/data";
import { predict, progress, stepTime } from "../utils/model";
import { recall, remember } from "../storage";
import type { Chat, Lang, Order, Role, Schema, Settings } from "../types";
import * as server from "../services/jalmitra";

type Data = { settings: Settings; orders: Order[]; role: Role; lang: Lang; dark: boolean; chat: Chat[] };
type Action = "auto" | "next" | "reject" | "cancel";
type Store = Data & {
  set: (patch: Pick<Partial<Data>, "role" | "lang" | "dark" | "chat">) => void;
  configure: (changes: Partial<Settings>) => void;
  book: (name: string) => Promise<boolean>;
  advance: (action: Action, id?: string) => void;
  simulate: (body: Schema["Simulation"]) => void;
  reset: (expired?: boolean) => Promise<boolean>;
  busy: boolean;
  error?: { kind: "expired" | "network" | "conflict"; detail: string; retry?: () => Promise<boolean> };
  refresh: () => Promise<boolean>;
};
const initial: Data = {
  settings: defaults,
  orders: [],
  role: "caretaker",
  lang: "en",
  dark: false,
  chat: [],
};
const key = "jalmitra.v1";
export const active = (o?: Order) => !!o && o.stage >= 0 && o.stage < 4;
export const useDemo = create<Store>((set, get) => {
  // Serialize writes and publish one complete snapshot. A lost response to a
  // non-idempotent simulation is resolved by reading state, never by replay.
  async function sync(write?: () => Promise<unknown>, booking = false) {
    if (get().busy) return false;
    set({ busy: true, error: undefined });
    try {
      await write?.();
      const next = await server.snapshot();
      set({ ...next, busy: false });
      return true;
    } catch (e) {
      const status = e instanceof server.RequestError ? e.status : 0;
      const kind = status === 401 ? "expired" : status >= 400 && status < 500 ? "conflict" : "network";
      set({
        busy: false,
        error: {
          kind,
          detail: kind === "conflict" && e instanceof Error ? e.message : "",
          retry: booking && kind === "network" ? () => sync(write, true) : undefined,
        },
      });
      return false;
    }
  }
  return {
    ...initial,
    ...(server.connected
      ? recall("jalmitra.preferences", { lang: initial.lang, dark: false })
      : recall<Data>(key, initial)),
    set,
    busy: false,
    refresh: () => sync(),
    simulate: (body) => {
      if (server.connected) void sync(() => server.simulate(body));
    },
    configure(changes) {
      if (server.connected) {
        const water = changes.water;
        if (water !== undefined) void sync(() => server.reading(water));
        return;
      }
      const settings = { ...get().settings, ...changes };
      settings.water = Math.min(settings.water, settings.capacity);
      settings.reserve = Math.min(settings.reserve, settings.capacity - 1);
      set({ settings });
    },
    async book(name) {
      const { settings, orders, busy, error } = get();
      const p = predict(settings);
      const v = p.offers.find((o) => o.name === name && o.available && o.affordable);
      if (
        !v ||
        busy ||
        error ||
        !p.best ||
        active(orders[0]) ||
        settings.water + v.litres > settings.capacity
      )
        return false;
      if (server.connected) {
        const quote = v.quote?.quote_id;
        if (!quote) return false;
        const idempotency = crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join("-");
        return sync(() => server.confirm(quote, idempotency), true);
      }
      const now = Date.now();
      const order = {
        ...v,
        id: "JM-" + now.toString(36).slice(-6).toUpperCase(),
        created: now,
        changed: now,
        stage: 0,
        saving: p.saving(v.price),
      };
      set({ orders: [order, ...orders] });
      return true;
    },
    advance(action, id) {
      const { orders, settings, busy, error } = get();
      const o = orders[0];
      if (busy || error || !active(o) || (id && id !== o.id) || document.hidden) return;
      if (action === "auto" && Date.now() - o.changed < stepTime) return;
      if (server.connected) {
        if (action === "auto" && o.stage === 3 && settings.water + o.litres > settings.capacity) return;
        if (action === "cancel") void sync(() => server.transition(o.id, "cancelled"));
        else if (action === "reject") void sync(() => server.transition(o.id, "rejected"));
        else if (o.stage === 3) void sync(() => server.simulate({ scenario: "tanker_delivery" }));
        else void sync(() => server.transition(o.id, o.stage === 0 ? "accepted" : "en_route"));
        return;
      }
      if (action === "cancel") return;
      const next = progress(orders, settings, Date.now(), action, id);
      if (next) set(next);
    },
    async reset(expired = false) {
      const clear = () => set({ ...initial, lang: get().lang, dark: get().dark });
      if (server.connected)
        return sync(async () => {
          await server.start(!expired);
          clear();
        });
      clear();
      return true;
    },
  };
});
useDemo.subscribe(({ settings, orders, lang, role, dark, chat }) => {
  if (server.connected) remember("jalmitra.preferences", { lang, dark });
  else remember(key, { settings, orders, lang, role, dark, chat });
});
