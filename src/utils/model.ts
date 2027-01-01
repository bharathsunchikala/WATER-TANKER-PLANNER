import type { Settings, Order } from "../types/index.ts";
import { suppliers } from "../mocks/data.ts";

export const format = (n: number) => Math.round(n).toLocaleString("en-IN");
export const money = (n: number) => "₹" + format(n);
export const short = (n: number) => Number(n.toFixed(1));
export const stepTime = 10000;
export function predict(s: Settings) {
  const usage = (s.rate * s.residents) / 200 + s.leak;
  const hours = Math.max(0, (s.water - s.reserve) / usage);
  const percent = (100 * s.water) / s.capacity;
  const offers = suppliers.map((v) => {
    const eta = v.hours + s.delay;
    const available = s.approved.includes(v.name) && !s.offline.includes(v.name);
    return { ...v, hours: eta, available, onTime: eta <= hours, affordable: v.price <= s.budget };
  });
  const eligible = offers.filter((v) => v.available && v.affordable);
  const cheapest = eligible.slice().sort((a, b) => a.price - b.price)[0];
  const best =
    eligible.filter((v) => v.onTime).sort((a, b) => a.price - b.price)[0] ??
    eligible.sort((a, b) => a.hours - b.hours || a.price - b.price)[0];
  const saving = (price: number) => Math.max(0, ...eligible.map((o) => o.price - price));
  return {
    usage,
    hours,
    percent,
    offers,
    best,
    cheapest,
    saving,
    low: percent <= s.threshold || hours <= 8,
    unusual: s.leak > 0 || usage > 650,
  };
}

export function progress(
  orders: Order[],
  settings: Settings,
  now: number,
  action: "auto" | "next" | "reject",
  id?: string,
) {
  const first = orders[0];
  if (!first || (id && id !== first.id) || first.stage < 0 || first.stage >= 4) return;
  if (action === "reject" && first.stage !== 0) return;
  const steps = action === "auto" ? Math.floor((now - first.changed) / stepTime) : 1;
  if (steps <= 0) return;
  const stage = action === "reject" ? -1 : Math.min(4, first.stage + steps);
  const changed = action === "auto" ? first.changed + (stage - first.stage) * stepTime : now;
  const next = { ...first, stage, changed };
  const updated = { ...settings };
  if (stage === 4) updated.water = Math.min(settings.capacity, settings.water + first.litres);
  if (stage === -1) updated.offline = [...new Set([...settings.offline, first.name])];
  return { orders: [next, ...orders.slice(1)], settings: updated };
}

export function usageSeries(s: Settings, days: number) {
  const hourly = days === 1;
  const baseline = (s.rate * s.residents) / 200;
  function reading(back: number, hour: number) {
    const pattern = 1 + 0.52 * Math.cos(((hour - 8) * Math.PI) / 6) - 0.26 * Math.cos((hour * Math.PI) / 12);
    const predicted = Math.round(baseline * pattern * (1 + 0.11 * Math.cos(back * 1.7)));
    const actual = Math.round(
      predicted * (1 + 0.08 * Math.sin(back * 2.4 + hour * 0.23)) + (back === 0 ? s.leak : 0),
    );
    return { actual, predicted };
  }
  return Array.from({ length: hourly ? 24 : days }, (_, i) => {
    const date = new Date();
    const back = days - i - 1;
    if (!hourly) date.setDate(date.getDate() - back);
    const { actual, predicted } = hourly
      ? reading(0, i)
      : Array.from({ length: 24 }, (_, hour) => reading(back, hour)).reduce((sum, r) => ({
          actual: sum.actual + r.actual,
          predicted: sum.predicted + r.predicted,
        }));
    return {
      label: hourly ? i + ":00" : date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      actual,
      predicted,
    };
  });
}
