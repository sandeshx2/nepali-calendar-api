// Nepal holidays. Three kinds, kept strictly apart so nothing is guessed:
//  1. bs-fixed   - fixed Bikram Sambat dates, exact for every supported year.
//  2. ad-fixed   - fixed Gregorian dates (e.g. 8 March), exact for every year.
//  3. lunar      - Dashain/Tihar/etc. follow the lunar panchang, so they are stored
//     per AD date ONLY for years verified against published calendars
//     (AD 2025-2027, checked against timeanddate's Nepal lists, the official
//     2082/2083 BS holiday lists, and Nepali panchang sites). Their BS date is
//     derived by the converter at runtime. Years outside that range simply do not
//     claim lunar festivals - see `coverage` in the response.
import { bsToAdDays, daysFromCivil, civilFromDays, adToBs, daysInBsMonth, fmtAd, parseDateString, ApiError, WEEKDAYS_EN } from "./calendar.ts";

export type HolidayType = "public" | "optional" | "local";
export type HolidayBasis = "bs-fixed" | "ad-fixed" | "lunar";

export interface Holiday {
  name: string;
  nameNe: string;
  type: HolidayType;
  dateBasis: HolidayBasis;
  sightingDependent?: boolean;
  isProvisional?: boolean;
  bs: string;
  ad: string;
  weekdayEn: string;
}
interface PendingHoliday extends Holiday {
  _adDays: number;
}
interface FixedHoliday {
  name: string;
  nameNe: string;
  month: number;
  day: number;
  type: HolidayType;
}
type LunarEntry = readonly [ad: string, name: string, nameNe: string, type: HolidayType, sighting?: boolean];

export interface HolidaysResult {
  bsYear: number;
  period: { fromAd: string; toAd: string };
  coverage: { lunarFestivals: string; note: string; isInRange: boolean };
  count: number;
  holidays: Holiday[];
}

const BS_FIXED: readonly FixedHoliday[] = [
  { name: "Nepali New Year", nameNe: "नव वर्ष", month: 1, day: 1, type: "public" },
  { name: "Republic Day", nameNe: "गणतन्त्र दिवस", month: 2, day: 15, type: "public" },
  { name: "Constitution Day", nameNe: "संविधान दिवस", month: 6, day: 3, type: "public" },
  { name: "Prithvi Jayanti", nameNe: "पृथ्वी जयन्ती", month: 9, day: 27, type: "public" },
  { name: "Maghe Sankranti", nameNe: "माघे सङ्क्रान्ति", month: 10, day: 1, type: "public" },
  { name: "Martyrs' Memorial Day", nameNe: "शहीद दिवस", month: 10, day: 16, type: "public" },
  { name: "National Democracy Day", nameNe: "प्रजातन्त्र दिवस", month: 11, day: 7, type: "public" },
  { name: "Tamu Lhosar", nameNe: "तमु ल्होसार", month: 9, day: 15, type: "optional" },
];
const AD_FIXED: readonly FixedHoliday[] = [
  { name: "International Women's Day", nameNe: "अन्तर्राष्ट्रिय महिला दिवस", month: 3, day: 8, type: "public" },
  { name: "International Workers' Day", nameNe: "अन्तर्राष्ट्रिय श्रमिक दिवस", month: 5, day: 1, type: "public" },
  { name: "Christmas Day", nameNe: "क्रिसमस", month: 12, day: 25, type: "optional" },
];

// [adDate, name, nameNe, type, sightingDependent?]
const LUNAR: readonly LunarEntry[] = [
  ["2025-01-30", "Sonam Losar", "सोनम ल्होसार", "public"],
  ["2025-02-26", "Maha Shivaratri", "महाशिवरात्रि", "public"],
  ["2025-03-13", "Holi (Hill region)", "होली", "local"],
  ["2025-03-14", "Holi (Terai region)", "होली", "local"],
  ["2025-03-31", "Eid-ul-Fitr", "इद-उल-फित्र", "optional", true],
  ["2025-04-06", "Ram Navami", "राम नवमी", "public"],
  ["2025-05-12", "Buddha Jayanti", "बुद्ध जयन्ती", "public"],
  ["2025-06-07", "Eid-ul-Adha (Bakrid)", "बकर इद", "public", true],
  ["2025-08-09", "Janai Purnima", "जनै पूर्णिमा", "public"],
  ["2025-08-16", "Krishna Janmashtami", "कृष्ण जन्माष्टमी", "public"],
  ["2025-08-26", "Hartalika Teej", "हरितालिका तीज", "optional"],
  ["2025-09-22", "Ghatasthapana", "घटस्थापना", "public"],
  ["2025-09-29", "Phulpati", "फूलपाती", "public"],
  ["2025-09-30", "Maha Astami", "महाअष्टमी", "public"],
  ["2025-10-01", "Maha Navami", "महानवमी", "public"],
  ["2025-10-02", "Vijaya Dashami (Dashain Tika)", "विजया दशमी", "public"],
  ["2025-10-20", "Laxmi Puja (Tihar)", "लक्ष्मी पूजा", "public"],
  ["2025-10-21", "Gai Tihar", "गाई तिहार", "public"],
  ["2025-10-22", "Gobhardan Puja", "गोवर्धन पूजा", "public"],
  ["2025-10-22", "Mha Puja (Nepal Sambat New Year)", "म्ह पूजा", "public"],
  ["2025-10-23", "Bhai Tika (Tihar)", "भाइ टीका", "public"],
  ["2025-10-27", "Chhath", "छठ", "public"],
  ["2026-01-19", "Sonam Losar", "सोनम ल्होसार", "public"],
  ["2026-02-15", "Maha Shivaratri", "महाशिवरात्रि", "public"],
  ["2026-02-18", "Gyalpo Losar", "ग्याल्पो ल्होसार", "optional"],
  ["2026-03-19", "Holi (Hill region)", "होली", "local"],
  ["2026-03-20", "Holi (Terai region)", "होली", "local"],
  ["2026-03-21", "Eid-ul-Fitr", "इद-उल-फित्र", "optional", true],
  ["2026-05-01", "Buddha Jayanti", "बुद्ध जयन्ती", "public"],
  ["2026-05-28", "Eid-ul-Adha (Bakrid)", "बकर इद", "public", true],
  ["2026-08-28", "Janai Purnima", "जनै पूर्णिमा", "public"],
  ["2026-09-04", "Krishna Janmashtami", "कृष्ण जन्माष्टमी", "public"],
  ["2026-09-14", "Hartalika Teej", "हरितालिका तीज", "optional"],
  ["2026-10-11", "Ghatasthapana", "घटस्थापना", "public"],
  ["2026-10-17", "Phulpati", "फूलपाती", "public"],
  ["2026-10-19", "Maha Astami", "महाअष्टमी", "public"],
  ["2026-10-20", "Maha Navami", "महानवमी", "public"],
  ["2026-10-21", "Vijaya Dashami (Dashain Tika)", "विजया दशमी", "public"],
  ["2026-01-23", "Saraswati Puja (Basant Panchami)", "सरस्वती पूजा", "optional"],
  ["2026-11-08", "Laxmi Puja (Tihar)", "लक्ष्मी पूजा", "public"],
  ["2026-11-09", "Gai Tihar", "गाई तिहार", "public"],
  ["2026-11-10", "Gobhardan Puja", "गोवर्धन पूजा", "public"],
  ["2026-11-10", "Mha Puja (Nepal Sambat New Year)", "म्ह पूजा", "public"],
  ["2026-11-11", "Bhai Tika (Tihar)", "भाइ टीका", "public"],
  ["2026-11-15", "Chhath", "छठ", "public"],
  ["2026-12-24", "Dhanya Purnima (Yomari Punhi)", "धान्य पूर्णिमा", "public"],
  // BS 2083 tail (Jan-Apr 2027), per Ministry of Home Affairs 2083 list.
  ["2027-02-07", "Sonam Losar", "सोनम ल्होसार", "public"],
  ["2027-02-11", "Saraswati Puja (Basant Panchami)", "सरस्वती पूजा", "optional"],
  ["2027-03-06", "Maha Shivaratri", "महाशिवरात्रि", "public"],
  ["2027-03-09", "Gyalpo Losar", "ग्याल्पो ल्होसार", "public"],
  ["2027-03-21", "Holi (Hill region)", "होली", "local"],
  ["2027-03-22", "Holi (Terai region)", "होली", "local"],
  ["2027-04-06", "Ghode Jatra", "घोडे जात्रा", "local"],
];
const LUNAR_FROM: number = daysFromCivil(2025, 1, 1);
const LUNAR_TO: number = daysFromCivil(2027, 4, 13);

// Per-isolate memo: holiday data for a BS year never changes at runtime, and the
// entry count is bounded by the supported range (121 years). Callers must treat
// the returned object as read-only (index.ts spreads/slices, never mutates it).
const holidayCache = new Map<number, HolidaysResult>();

export function holidaysForBsYear(bsYear: number): HolidaysResult {
  if (!Number.isInteger(bsYear)) throw new ApiError("INVALID_DATE", "BS year must be an integer");
  const cached = holidayCache.get(bsYear);
  if (cached !== undefined) return cached;
  const start = bsToAdDays(bsYear, 1, 1); // throws OUT_OF_RANGE for bad years
  const end = bsToAdDays(bsYear, 12, daysInBsMonth(bsYear, 12));
  const out: PendingHoliday[] = [];
  const seen = new Set<string>();
  const push = (name: string, nameNe: string, type: HolidayType, adDays: number, basis: HolidayBasis, sighting: boolean | undefined): void => {
    const key = `${adDays}|${name}`;
    if (seen.has(key) || adDays < start || adDays > end) return;
    seen.add(key);
    const ad = civilFromDays(adDays);
    const wd = (((adDays + 4) % 7) + 7) % 7;
    out.push({
      name, nameNe, type, dateBasis: basis,
      ...(sighting === true ? { sightingDependent: true, isProvisional: true } : {}),
      bs: "", ad: fmtAd(ad), weekdayEn: WEEKDAYS_EN[wd]!,
      _adDays: adDays,
    });
  };
  for (const h of BS_FIXED) push(h.name, h.nameNe, h.type, bsToAdDays(bsYear, h.month, h.day), "bs-fixed", undefined);
  const y0 = civilFromDays(start).year, y1 = civilFromDays(end).year;
  for (let y = y0; y <= y1; y++) for (const h of AD_FIXED) push(h.name, h.nameNe, h.type, daysFromCivil(y, h.month, h.day), "ad-fixed", undefined);
  for (const [adStr, name, nameNe, type, sighting] of LUNAR) {
    const { year, month, day } = parseDateString(adStr, "AD");
    push(name, nameNe, type, daysFromCivil(year, month, day), "lunar", !!sighting);
  }
  out.sort((a, b) => a._adDays - b._adDays || a.name.localeCompare(b.name));
  // Attach the BS date using the converter itself, so the two calendars can never disagree.
  const holidays: Holiday[] = out.map((h) => {
    const ad = civilFromDays(h._adDays);
    const bs = adToBs(ad.year, ad.month, ad.day);
    const { _adDays: _ignored, ...rest } = h;
    return { ...rest, bs: `${bs.year}-${String(bs.month).padStart(2, "0")}-${String(bs.day).padStart(2, "0")}` };
  });
  const result: HolidaysResult = {
    bsYear,
    period: { fromAd: fmtAd(civilFromDays(start)), toAd: fmtAd(civilFromDays(end)) },
    coverage: {
      lunarFestivals: "AD 2025-01-01..2027-04-13 (verified per-year dates)",
      note: "Lunar festivals (Dashain, Tihar, Teej, Chhath, ...) change every year and are only listed for the verified AD range above. Fixed BS/AD holidays are exact for all supported years.",
      isInRange: end >= LUNAR_FROM && start <= LUNAR_TO,
    },
    count: holidays.length,
    holidays,
  };
  holidayCache.set(bsYear, result);
  return result;
}
