import { test } from "node:test";
import assert from "node:assert/strict";
import {
  convertAd, convertBs, daysInBsMonth, daysInBsYear, adToBs, bsToAd,
  nowInNepal, toNepaliDigits, ApiError,
} from "../src/calendar.ts";
import { holidaysForBsYear } from "../src/holidays.ts";

test("known anchors: Nepali New Year dates", () => {
  assert.equal(convertBs(2081, 1, 1).ad, "2024-04-13");
  assert.equal(convertBs(2082, 1, 1).ad, "2025-04-14");
  assert.equal(convertBs(2083, 1, 1).ad, "2026-04-14");
  assert.equal(convertBs(2080, 1, 1).ad, "2023-04-14");
  assert.equal(convertBs(1970, 1, 1).ad, "1913-04-13");
});

test("AD -> BS on known dates", () => {
  assert.deepEqual(adToBs(2024, 4, 13), { year: 2081, month: 1, day: 1 });
  assert.deepEqual(adToBs(2025, 4, 14), { year: 2082, month: 1, day: 1 });
  assert.equal(convertAd(2024, 1, 1).bs, "2080-09-16"); // 16 Poush 2080 (Poush began 17 Dec 2023)
  assert.equal(convertAd(2025, 1, 1).bs, "2081-09-17");
});

test("weekdays are correct", () => {
  assert.equal(convertAd(2024, 4, 13).weekdayEn, "Saturday");
  assert.equal(convertAd(2025, 4, 14).weekdayEn, "Monday");
  assert.equal(convertAd(2024, 1, 1).weekdayEn, "Monday");
  assert.equal(convertAd(2000, 1, 1).weekdayEn, "Saturday");
});

test("month lengths: Jestha 2081 has 32 days, Baisakh 2081 has 31", () => {
  assert.equal(daysInBsMonth(2081, 1), 31);
  assert.equal(daysInBsMonth(2081, 2), 32);
  assert.equal(daysInBsYear(2081), 366);
  assert.equal(daysInBsYear(2082), 365);
  assert.throws(() => convertBs(2081, 1, 32), ApiError);
  assert.throws(() => convertBs(2081, 2, 33), ApiError);
});

test("round-trip every day of sample years both ways", () => {
  for (const y of [1970, 2000, 2043, 2080, 2081, 2082, 2083, 2090]) {
    for (let m = 1; m <= 12; m++) {
      for (let d = 1; d <= daysInBsMonth(y, m); d++) {
        const ad = bsToAd(y, m, d);
        assert.deepEqual(adToBs(ad.year, ad.month, ad.day), { year: y, month: m, day: d });
      }
    }
  }
});

test("invalid dates rejected", () => {
  assert.throws(() => convertAd(2023, 2, 29), ApiError); // 2023 not a leap year
  assert.equal(convertAd(2024, 2, 29).bs, "2080-11-17");
  assert.throws(() => convertAd(1900, 1, 1), ApiError); // before supported range
  assert.throws(() => convertBs(1969, 1, 1), ApiError);
  assert.throws(() => convertBs(2091, 1, 1), ApiError);
  assert.throws(() => convertBs(2081, 13, 1), ApiError);
  assert.throws(() => convertBs(2081, 1, 0), ApiError);
});

test("isProvisional flag only after published range", () => {
  assert.equal(convertBs(2083, 12, 30).isProvisional, false);
  assert.equal(convertBs(2084, 1, 1).isProvisional, true);
});

test("formatting incl. Nepali digits", () => {
  const r = convertBs(2081, 5, 15);
  assert.equal(r.formattedEn, "15 Bhadra 2081");
  assert.equal(r.formattedNe, "१५ भदौ २०८१");
  assert.equal(toNepaliDigits("2081-04-15"), "२०८१-०४-१५");
});

test("Nepal time is UTC+05:45 with no DST", () => {
  const n = nowInNepal(new Date("2024-01-01T00:00:00Z"));
  assert.equal(n.dateTime, "2024-01-01T05:45:00+05:45");
  const n2 = nowInNepal(new Date("2024-01-01T18:30:00Z")); // crosses midnight in Nepal
  assert.equal(n2.ad.day, 2);
});

test("holidays: fixed BS dates every year", () => {
  for (const y of [2081, 2090]) {
    const h = holidaysForBsYear(y).holidays;
    assert.ok(h.some((x) => x.name === "Nepali New Year" && x.bs === `${y}-01-01`));
    assert.ok(h.some((x) => x.name === "Constitution Day" && x.bs === `${y}-06-03`));
    assert.ok(h.some((x) => x.name === "National Democracy Day" && x.bs === `${y}-11-07`));
  }
});

test("holidays: lunar festivals for verified AD 2025/2026 (BS 2082/2083)", () => {
  const h82 = holidaysForBsYear(2082).holidays;
  const tika = h82.find((x) => x.name.startsWith("Vijaya Dashami"))!;
  assert.equal(tika.ad, "2025-10-02");
  assert.equal(tika.bs, "2082-06-16");
  assert.equal(h82.find((x) => x.name.startsWith("Bhai Tika"))!.ad, "2025-10-23");
  assert.equal(h82.find((x) => x.name.startsWith("Laxmi Puja"))!.ad, "2025-10-20");
  const h83 = holidaysForBsYear(2083).holidays;
  assert.equal(h83.find((x) => x.name.startsWith("Vijaya Dashami"))!.ad, "2026-10-21");
  // 2026 Tihar is shifted: Amavasya falls on 9 Nov, so Gobhardan/Mha Puja = 10 Nov, Bhai Tika = 11 Nov (Kartik 25).
  assert.equal(h83.find((x) => x.name.startsWith("Bhai Tika"))!.ad, "2026-11-11");
  assert.equal(h83.find((x) => x.name.startsWith("Bhai Tika"))!.bs, "2083-07-25");
  assert.equal(h83.find((x) => x.name === "Maha Shivaratri")!.ad, "2027-03-06");
  assert.equal(h83.find((x) => x.name === "Sonam Losar")!.ad, "2027-02-07");
  assert.equal(h83.find((x) => x.name === "Ghatasthapana")!.ad, "2026-10-11");
  // no duplicate (date,name) pairs
  const keys = h83.map((x) => `${x.ad}|${x.name}`);
  assert.equal(new Set(keys).size, keys.length);
  // every entry's bs must agree with the converter
  for (const x of h83) {
    const parts = x.ad.split("-").map(Number);
    const y = parts[0]!;
    const m = parts[1]!;
    const d = parts[2]!;
    const bs = adToBs(y, m, d);
    assert.equal(`${bs.year}-${String(bs.month).padStart(2, "0")}-${String(bs.day).padStart(2, "0")}`, x.bs);
  }
});

test("holidays: Eid flagged sighting-dependent; out-of-verified-range still has fixed days", () => {
  const h82 = holidaysForBsYear(2082).holidays;
  const eid = h82.find((x) => x.name.startsWith("Eid-ul-Adha"))!;
  assert.equal(eid.sightingDependent, true);
  const h90 = holidaysForBsYear(2090);
  assert.equal(h90.coverage.isInRange, false);
  assert.ok(h90.holidays.length >= 8); // fixed BS/AD holidays only
  assert.ok(!h90.holidays.some((x) => x.name.startsWith("Vijaya")));
});
