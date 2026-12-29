import { TITHIS } from "./tithi-data.ts";
// Pure-integer BS <-> AD conversion. No Date parsing on the hot path: every date is a
// day count, so results are identical in every timezone and cost O(log n).
import { BS_MIN_YEAR, BS_MAX_YEAR, BS_PUBLISHED_MAX_YEAR, MONTH_LENGTHS } from "./bs-data.ts";

export const MONTHS_EN = ["Baishakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"] as const;
export const MONTHS_NE = ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मङ्सिर", "पुस", "माघ", "फागुन", "चैत"] as const;
export const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const WEEKDAYS_NE = ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहिबार", "शुक्रबार", "शनिबार"] as const;

export interface CalendarDate {
  year: number;
  month: number; // 1-12
  day: number;
}
export type BsDate = CalendarDate;
export type AdDate = CalendarDate;


const tithiNames = [
  ["Pratipada", "प्रतिपदा"], ["Dwitiya", "द्वितीया"], ["Tritiya", "तृतीया"],
  ["Chaturthi", "चतुर्थी"], ["Panchami", "पञ्चमी"], ["Shashthi", "षष्ठी"],
  ["Saptami", "सप्तमी"], ["Ashtami", "अष्टमी"], ["Navami", "नवमी"],
  ["Dashami", "दशमी"], ["Ekadashi", "एकादशी"], ["Dwadashi", "द्वादशी"],
  ["Trayodashi", "त्रयोदशी"], ["Chaturdashi", "चतुर्दशी"], ["Purnima", "पूर्णिमा"],
  ["Ausi", "औँसी"],
] as const;

export function tithiAtSunrise(adDays: number) {
  const index = parseInt(TITHIS[adDays - ANCHOR_AD_DAYS]!, 30);
  const [nameEn, nameNe] = tithiNames[index === 29 ? 15 : index % 15]!;
  return {
    number: index % 15 + 1, nameEn, nameNe,
    pakshaEn: index < 15 ? "Shukla" : "Krishna",
    pakshaNe: index < 15 ? "शुक्ल" : "कृष्ण",
  };
}

export interface DateDescription {
  tithi: ReturnType<typeof tithiAtSunrise>;
  bs: string;
  bsDate: { year: number; month: number; day: number; monthEn: string; monthNe: string };
  ad: string;
  weekday: number; // 0 = Sunday
  weekdayEn: string;
  weekdayNe: string;
  formattedEn: string;
  formattedNe: string;
  isSaturday: boolean;
  isProvisional: boolean;
}

/** The one error shape returned by every endpoint (see README "API contract"). */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// Days from civil date (Howard Hinnant's algorithm); epoch 1970-01-01.
export function daysFromCivil(y: number, m: number, d: number): number {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor((y >= 0 ? y : y - 399) / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
export function civilFromDays(zIn: number): AdDate {
  let z = zIn;
  z += 719468;
  const era = Math.floor((z >= 0 ? z : z - 146096) / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  return { year: y + (m <= 2 ? 1 : 0), month: m, day: d };
}

// Precomputed at module load (121 years, negligible) and frozen in the isolate.
const YEAR_STARTS: number[] = [];
const YEAR_LENGTHS: number[] = [];
const MONTH_STARTS: number[] = [];
let dayCount = 0;
for (const months of MONTH_LENGTHS) {
  const start = dayCount;
  YEAR_STARTS.push(start);
  for (const length of months) {
    MONTH_STARTS.push(dayCount);
    dayCount += length;
  }
  YEAR_LENGTHS.push(dayCount - start);
}
export const TOTAL_DAYS = dayCount;
export const ANCHOR_AD_DAYS: number = daysFromCivil(1913, 4, 13); // BS 1970-01-01
export const AD_MIN = "1913-04-13";
export const AD_MAX: string = fmtAd(civilFromDays(ANCHOR_AD_DAYS + TOTAL_DAYS - 1));

export class ApiError extends Error {
  readonly code: string;
  status: number;
  allow?: string;
  details?: unknown;
  constructor(code: string, message: string, details?: unknown) {
    super(message);
    this.code = code;
    this.status = 400;
    if (details !== undefined) this.details = details;
  }
}

export const isSupportedBsYear = (y: number): boolean => Number.isInteger(y) && y >= BS_MIN_YEAR && y <= BS_MAX_YEAR;

function monthLengthsFor(y: number): readonly number[] {
  if (!isSupportedBsYear(y)) throw new ApiError("OUT_OF_RANGE", `BS year must be ${BS_MIN_YEAR}-${BS_MAX_YEAR}, got ${y}`);
  const row = MONTH_LENGTHS[y - BS_MIN_YEAR];
  if (row === undefined) throw new ApiError("OUT_OF_RANGE", `BS year must be ${BS_MIN_YEAR}-${BS_MAX_YEAR}, got ${y}`);
  return row;
}

export function daysInBsMonth(y: number, m: number): number {
  if (!Number.isInteger(m) || m < 1 || m > 12) throw new ApiError("INVALID_DATE", `BS month must be 1-12, got ${m}`);
  const dim = monthLengthsFor(y)[m - 1];
  if (dim === undefined) throw new ApiError("INVALID_DATE", `BS month must be 1-12, got ${m}`);
  return dim;
}
export function daysInBsYear(y: number): number {
  if (!isSupportedBsYear(y)) throw new ApiError("OUT_OF_RANGE", `BS year must be ${BS_MIN_YEAR}-${BS_MAX_YEAR}, got ${y}`);
  const len = YEAR_LENGTHS[y - BS_MIN_YEAR];
  if (len === undefined) throw new ApiError("OUT_OF_RANGE", `BS year must be ${BS_MIN_YEAR}-${BS_MAX_YEAR}, got ${y}`);
  return len;
}

function assertBs(y: number, m: number, d: number): void {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) throw new ApiError("INVALID_DATE", "BS year/month/day must be integers");
  const dim = daysInBsMonth(y, m);
  if (d < 1 || d > dim) throw new ApiError("INVALID_DATE", `${y}-${String(m).padStart(2, "0")} has ${dim} days, got day ${d}`, { calendar: "BS", year: y, month: m, day: d, daysInMonth: dim });
}
const AD_MONTH_DAYS: readonly number[] = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function assertAd(y: number, m: number, d: number): void {
  if (![y, m, d].every(Number.isInteger) || m < 1 || m > 12 || d < 1) throw new ApiError("INVALID_DATE", `Invalid AD date ${y}-${m}-${d}`);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const dim = m === 2 && leap ? 29 : AD_MONTH_DAYS[m - 1];
  if (dim === undefined || d > dim) throw new ApiError("INVALID_DATE", `Invalid AD date ${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, { calendar: "AD", year: y, month: m, day: d });
}

export function bsToDayNumber(y: number, m: number, d: number): number {
  assertBs(y, m, d);
  return MONTH_STARTS[(y - BS_MIN_YEAR) * 12 + m - 1]! + d - 1;
}
export function dayNumberToBs(n: number): BsDate {
  const lastRow = MONTH_LENGTHS[MONTH_LENGTHS.length - 1]!;
  if (!Number.isInteger(n) || n < 0 || n >= TOTAL_DAYS) throw new ApiError("OUT_OF_RANGE", `Date is outside ${AD_MIN}..${AD_MAX} AD (BS ${BS_MIN_YEAR}-01-01..${BS_MAX_YEAR}-12-${lastRow[11]!})`);
  let lo = 0;
  let hi = YEAR_STARTS.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (YEAR_STARTS[mid]! <= n) lo = mid; else hi = mid - 1; }
  let rem = n - YEAR_STARTS[lo]!;
  const months = MONTH_LENGTHS[lo]!;
  let m = 0;
  while (rem >= months[m]!) { rem -= months[m]!; m++; }
  return { year: BS_MIN_YEAR + lo, month: m + 1, day: rem + 1 };
}
export const bsToAdDays = (y: number, m: number, d: number): number => ANCHOR_AD_DAYS + bsToDayNumber(y, m, d);
export function adToBs(y: number, m: number, d: number): BsDate {
  assertAd(y, m, d);
  return dayNumberToBs(daysFromCivil(y, m, d) - ANCHOR_AD_DAYS);
}
export const bsToAd = (y: number, m: number, d: number): AdDate => civilFromDays(bsToAdDays(y, m, d));

export const weekdayOfAdDays = (adDays: number): number => (((adDays + 4) % 7) + 7) % 7; // 1970-01-01 = Thursday; 0 = Sunday
export function fmtAd({ year, month, day }: AdDate): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
export const fmtBs = ({ year, month, day }: BsDate): string => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
export const DATE_RE: RegExp = /^(\d{4})-(\d{2})-(\d{2})$/;
export function parseDateString(s: unknown, kind: "BS" | "AD"): CalendarDate {
  const m = typeof s === "string" ? DATE_RE.exec(s) : null;
  if (m === null) throw new ApiError("INVALID_DATE", `Expected ${kind} date as YYYY-MM-DD, got ${JSON.stringify(s)}`, { calendar: kind, expectedFormat: "YYYY-MM-DD", received: s });
  return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
}
export const toNepaliDigits = (s: string | number): string => String(s).replace(/[0-9]/g, (c) => "०१२३४५६७८९"[Number(c)]!);

const nepaliDays = Array.from({ length: 33 }, (_, day) => toNepaliDigits(day));
const nepaliYears = MONTH_LENGTHS.map((_, i) => toNepaliDigits(BS_MIN_YEAR + i));

export function describeBs(bs: BsDate, adDays: number): DateDescription {
  const wd = weekdayOfAdDays(adDays);
  const monthEn = MONTHS_EN[bs.month - 1]!;
  const monthNe = MONTHS_NE[bs.month - 1]!;
  return {
    bs: fmtBs(bs),
    bsDate: { year: bs.year, month: bs.month, day: bs.day, monthEn, monthNe },
    ad: fmtAd(civilFromDays(adDays)),
    tithi: tithiAtSunrise(adDays),
    weekday: wd,
    weekdayEn: WEEKDAYS_EN[wd]!,
    weekdayNe: WEEKDAYS_NE[wd]!,
    formattedEn: `${bs.day} ${monthEn} ${bs.year}`,
    formattedNe: `${nepaliDays[bs.day]} ${monthNe} ${nepaliYears[bs.year - BS_MIN_YEAR]}`,
    isSaturday: wd === 6,
    isProvisional: bs.year > BS_PUBLISHED_MAX_YEAR,
  };
}
export function convertBs(y: number, m: number, d: number): DateDescription { return describeBs({ year: y, month: m, day: d }, bsToAdDays(y, m, d)); }
export function convertAd(y: number, m: number, d: number): DateDescription {
  assertAd(y, m, d);
  const adDays = daysFromCivil(y, m, d);
  return describeBs(dayNumberToBs(adDays - ANCHOR_AD_DAYS), adDays);
}

export const NPT_OFFSET_MS: number = (5 * 60 + 45) * 60 * 1000; // Asia/Kathmandu: UTC+5:45, no DST since 1986
export interface NepalNow {
  ad: AdDate;
  time: string;
  dateTime: string;
}
export function nowInNepal(now: Date = new Date()): NepalNow {
  const shifted = new Date(now.getTime() + NPT_OFFSET_MS);
  const ad: AdDate = { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() };
  const pad = (n: number): string => String(n).padStart(2, "0");
  const time = `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}:${pad(shifted.getUTCSeconds())}`;
  return { ad, time, dateTime: `${fmtAd(ad)}T${time}+05:45` };
}
