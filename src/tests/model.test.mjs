import test from "node:test";
import assert from "node:assert/strict";
import { defaults, scenarios, suppliers } from "../mocks/data.ts";
import { predict, progress, usageSeries } from "../utils/model.ts";
import { intent } from "../utils/intent.ts";

test("default reserve and cheapest timely quote", () => {
  const p = predict(defaults);
  assert.equal(p.hours, 8);
  assert.equal(p.percent, 25);
  assert.equal(p.best.price, 1500);
  assert.equal(p.cheapest.price, 1200);
  assert.equal(p.saving(p.best.price), 200);
});
test("reservations respect budget, approval, availability and delay", () => {
  const quote = (overrides) => predict({ ...defaults, ...overrides }).best;
  assert.equal(quote({ budget: 1000 }), undefined);
  assert.equal(quote({ approved: [] }), undefined);
  assert.equal(quote({ water: 6000 }).price, 1200);
  assert.equal(quote(scenarios.normal), undefined);
  assert.equal(quote({ water: 7000 }).price, 1200);
  assert.equal(quote({ water: 7001 }), undefined);
  assert.equal(quote(scenarios.rejection).price, 1700);
  assert.equal(quote({ delay: 8 }).onTime, false);
  assert.equal(quote({ water: 0 }).price, 1700);
  assert.equal(predict({ ...defaults, residents: 400 }).hours, 4);
  assert.equal(predict({ ...defaults, leak: 500 }).hours, 4);
});
test("late tick credits a single delivery even after reloading at capacity", () => {
  const o = { ...suppliers[0], stage: 0, id: "test", changed: 1000 };
  const next = progress([o], { ...defaults, water: 19000 }, 51000, "auto");
  assert.equal(next.orders[0].stage, 4);
  assert.equal(next.settings.water, 20000);
  assert.equal(progress(next.orders, next.settings, 92000, "auto"), undefined);
  assert.equal(progress(next.orders, next.settings, 93000, "next"), undefined);
});
test("manual progression, rejected orders, and stale actions", () => {
  const o = { ...suppliers[0], stage: 0, id: "test", changed: 0 };
  assert.equal(progress([o], defaults, 300, "next", "different"), undefined);
  const accepted = progress([o], defaults, 7000, "next");
  assert.equal(progress(accepted.orders, defaults, 11000, "auto"), undefined);
  assert.equal(progress(accepted.orders, defaults, 11000, "reject"), undefined);
  const rejected = progress([o], defaults, 7000, "reject");
  assert.equal(rejected.orders[0].stage, -1);
  assert.equal(predict(rejected.settings).best.price, 1700);
  assert.equal(progress(rejected.orders, defaults, 50000, "auto"), undefined);
});
test("multilingual intents never include final confirmation", () => {
  for (const [text, key] of Object.entries({
    "వాటర్ ట్యాంకర్ బుక్ చేయి": "book",
    "నీళ్లు ఎంత ఉన్నాయి?": "water",
    "ట్యాంకర్ ఎక్కడ ఉంది?": "track",
    "సంపులో పావు వంతు నీళ్లు ఉన్నాయి": "quarter",
    "टंकी आधी भरी है": "half",
    "पानी का टैंकर बुक करो": "book",
    "मेरा टैंकर कहाँ है?": "track",
    "कितना पानी बचा है?": "water",
    "Show cheapest tanker": "cheap",
    "How much water is remaining?": "water",
    yes: "unknown",
  }))
    assert.equal(intent(text), key);
});
test("date filters change the chart series and readings change demand", () => {
  assert.equal(usageSeries(defaults, 1).length, 24);
  assert.equal(
    usageSeries(defaults, 1).reduce((total, row) => total + row.actual, 0),
    usageSeries(defaults, 7).at(-1).actual,
  );
  for (const n of [7, 30]) assert.equal(usageSeries(defaults, n).length, n);
  assert.ok(
    usageSeries({ ...defaults, residents: 300 }, 7)[0].predicted > usageSeries(defaults, 7)[0].predicted,
  );
});
