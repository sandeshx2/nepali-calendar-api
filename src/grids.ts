import {
  ApiError, tithiAtSunrise, daysInBsMonth, daysInBsYear, bsToAdDays,
  civilFromDays, fmtAd, MONTHS_EN, MONTHS_NE,
} from "./calendar.ts";
import { BS_MIN_YEAR, BS_MAX_YEAR, BS_PUBLISHED_MAX_YEAR, MONTH_LENGTHS } from "./bs-data.ts";
import { holidaysForBsYear } from "./holidays.ts";

export interface CalendarCell {
  tithi: ReturnType<typeof tithiAtSunrise>;
  day: number;
  bs: string;
  ad: string;
  isSaturday: boolean;
  holidays?: string[];
}
export interface MonthCalendar {
  bsYear: number;
  bsMonth: number;
  monthEn: string;
  monthNe: string;
  daysInMonth: number;
  weekStart: number;
  startsAd: string;
  endsAd: string;
  isProvisional: boolean;
  weeks: Array<Array<CalendarCell | null>>;
}

export function monthCalendar(year: number, month: number, weekStart = 0): MonthCalendar {
  if (!Number.isInteger(weekStart) || weekStart < 0 || weekStart > 6) throw new ApiError("INVALID_PARAMETER", "weekStart must be an integer from 0 to 6");
  const dim = daysInBsMonth(year, month);
  const firstAdDays = bsToAdDays(year, month, 1);
  const firstWd = (((firstAdDays + 4) % 7) + 7) % 7;
  const holByBs = new Map<string, string[]>();
  try {
    for (const h of holidaysForBsYear(year).holidays) {
      const existing = holByBs.get(h.bs);
      if (existing) existing.push(h.name);
      else holByBs.set(h.bs, [h.name]);
    }
  } catch { /* year already validated by daysInBsMonth above */ }
  const cells: Array<CalendarCell | null> = [];
  const pad = (firstWd - weekStart + 7) % 7;
  for (let i = 0; i < pad; i++) cells.push(null);
  for (let d = 1; d <= dim; d++) {
    const adDays = firstAdDays + d - 1;
    const bs = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const cell: CalendarCell = {
      tithi: tithiAtSunrise(adDays),
      day: d, bs, ad: fmtAd(civilFromDays(adDays)),
      isSaturday: (((adDays + 4) % 7) + 7) % 7 === 6,
    };
    const hs = holByBs.get(bs);
    if (hs) cell.holidays = hs;
    cells.push(cell);
  }
  while (cells.length % 7) cells.push(null);
  const weeks: Array<Array<CalendarCell | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return {
    bsYear: year, bsMonth: month, monthEn: MONTHS_EN[month - 1]!, monthNe: MONTHS_NE[month - 1]!,
    daysInMonth: dim, weekStart,
    startsAd: fmtAd(civilFromDays(firstAdDays)), endsAd: fmtAd(civilFromDays(firstAdDays + dim - 1)),
    isProvisional: year > BS_PUBLISHED_MAX_YEAR, weeks,
  };
}

export interface MonthInfo {
  month: number;
  monthEn: string;
  monthNe: string;
  days: number;
  startsAd: string;
  endsAd: string;
}
export interface YearCalendar {
  bsYear: number;
  daysInYear: number;
  isProvisional: boolean;
  startsAd: string;
  endsAd: string;
  months: MonthInfo[];
}

export function yearCalendar(year: number): YearCalendar {
  const row = MONTH_LENGTHS[year - BS_MIN_YEAR];
  if (row === undefined) throw new ApiError("OUT_OF_RANGE", `BS year must be ${BS_MIN_YEAR}-${BS_MAX_YEAR}, got ${year}`);
  const months: MonthInfo[] = row.map((days, i) => {
    const s = bsToAdDays(year, i + 1, 1);
    return { month: i + 1, monthEn: MONTHS_EN[i]!, monthNe: MONTHS_NE[i]!, days, startsAd: fmtAd(civilFromDays(s)), endsAd: fmtAd(civilFromDays(s + days - 1)) };
  });
  return {
    bsYear: year, daysInYear: daysInBsYear(year), isProvisional: year > BS_PUBLISHED_MAX_YEAR,
    startsAd: months[0]!.startsAd, endsAd: months[11]!.endsAd, months,
  };
}
