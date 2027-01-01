import { create } from "zustand";
import { defaults } from "../mocks/data";
import { predict, progress } from "../utils/model";
import { recall, remember } from "../storage";
import type { Chat, Lang, Order, Role, Settings } from "../types";

type Data = { settings: Settings; orders: Order[]; role: Role; lang: Lang; dark: boolean; chat: Chat[] };
type Store = Data & {
  set: (patch: Partial<Data>) => void;
  configure: (changes: Partial<Settings>) => void;
  book: (name: string) => boolean;
  advance: (action: "auto" | "next" | "reject", id?: string) => void;
  reset: () => void;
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
export const useDemo = create<Store>((set, get) => ({
  ...initial,
  ...recall<Data>(key, initial),
  set,
  configure(changes) {
    const settings = { ...get().settings, ...changes };
    settings.water = Math.min(settings.water, settings.capacity);
    settings.reserve = Math.min(settings.reserve, settings.capacity - 1);
    set({ settings });
  },
  book(name) {
    const { settings, orders } = get();
    const p = predict(settings);
    const v = p.offers.find((o) => o.name === name && o.available && o.affordable);
    if (!v || active(orders[0]) || settings.water === settings.capacity) return false;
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
    const { orders, settings } = get();
    const next = progress(orders, settings, Date.now(), action, id);
    if (next) set(next);
  },
  reset() {
    set({ ...initial, lang: get().lang, dark: get().dark });
  },
}));
useDemo.subscribe(({ settings, orders, lang, role, dark, chat }) =>
  remember(key, { settings, orders, lang, role, dark, chat }),
);
