import assert from "node:assert/strict";
import test from "node:test";
import data from "../src/tankerData.json" with { type: "json" };

test("the public tanker data matches the published snapshot", () => {
  const { name, booked, delivered } = data.sections[0];
  assert.deepEqual([name, booked, delivered], ["KONDAPUR (DIV 15)", 339508, 339397]);
  assert.equal(data.sections.length, 4);
  assert.equal(data.copied_on, "2026-11-03");

  const months = data.months.filter(row => row.booked);
  const share = row => row.delivered / row.booked * 100;
  assert.equal(months.length, 57);
  assert.ok(months.filter(row => row.month <= "2026-05").every(row => share(row) >= 98));
  const late = months.filter(row => row.month >= "2026-06");
  assert.equal(late.length, 5);
  assert.ok(late.every(row => share(row) >= 88.5 && share(row) < 94.5));
});
