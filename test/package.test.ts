import { test } from "node:test";
import assert from "node:assert/strict";
import { adToBs, bsToAd, convertBs, monthCalendar, yearCalendar, holidaysForBsYear, ApiError } from "../src/package.ts";

test("offline functions agree on New Year and reject invalid week starts", () => {
  assert.deepEqual(bsToAd(2082, 1, 1), { year: 2025, month: 4, day: 14 });
  assert.deepEqual(adToBs(2025, 4, 14), { year: 2082, month: 1, day: 1 });
  const date = convertBs(2082, 1, 1);
  assert.equal(date.formattedNe, "१ वैशाख २०८२");
  assert.equal(yearCalendar(2082).startsAd, date.ad);
  assert.deepEqual(monthCalendar(2082, 1, 1).weeks[0]![0]!.tithi, date.tithi);
  assert.throws(() => monthCalendar(2082, 1, Infinity), ApiError);
});

test("consumer edits cannot change the holiday cache", () => {
  const result = holidaysForBsYear(2082);
  result.holidays[0]!.name = "edited";
  result.period.fromAd = "";
  const fresh = holidaysForBsYear(2082);
  assert.notEqual(fresh.holidays[0]!.name, "edited");
  assert.equal(fresh.period.fromAd, "2025-04-14");
});
