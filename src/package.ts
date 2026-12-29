export {
  adToBs, bsToAd, convertAd, convertBs, daysInBsMonth, daysInBsYear,
  nowInNepal, toNepaliDigits, ApiError, AD_MIN, AD_MAX,
  type AdDate, type BsDate, type DateDescription, type NepalNow,
} from "./calendar.ts";
export { BS_MIN_YEAR, BS_MAX_YEAR, BS_PUBLISHED_MAX_YEAR } from "./bs-data.ts";
export {
  monthCalendar, yearCalendar, type CalendarCell, type MonthCalendar, type YearCalendar,
} from "./grids.ts";
import { holidaysForBsYear as cachedHolidays, type HolidaysResult } from "./holidays.ts";
export type { Holiday, HolidayType, HolidaysResult } from "./holidays.ts";

// Keep the internal holiday cache isolated from consumer edits.
export function holidaysForBsYear(year: number): HolidaysResult {
  const data = cachedHolidays(year);
  return {
    ...data, period: { ...data.period }, coverage: { ...data.coverage },
    holidays: data.holidays.map(holiday => ({ ...holiday })),
  };
}

import {
  ApiError, adToBs, bsToAdDays, civilFromDays, convertAd, daysFromCivil,
  nowInNepal, parseDateString,
} from "./calendar.ts";
export { parseDateString, type ApiErrorBody } from "./calendar.ts";
export type { MonthInfo } from "./grids.ts";

export type DateInput = { bs: string } | { ad: string };

function dayNumber(input: DateInput): number {
  if ("bs" in input) {
    const date = parseDateString(input.bs, "BS");
    return bsToAdDays(date.year, date.month, date.day);
  }
  const date = parseDateString(input.ad, "AD");
  adToBs(date.year, date.month, date.day); // Validate the Gregorian date and supported range.
  return daysFromCivil(date.year, date.month, date.day);
}

export function shiftDate(input: DateInput, days: number) {
  if (!Number.isSafeInteger(days) || Math.abs(days) > 100000) {
    throw new ApiError("INVALID_PARAMETER", "days must be between -100000 and 100000", { parameter: "days", received: days });
  }
  const date = civilFromDays(dayNumber(input) + days);
  return { input, daysAdded: days, result: convertAd(date.year, date.month, date.day) };
}

export function dateDifference(from: DateInput, to: DateInput) {
  const start = dayNumber(from);
  const days = dayNumber(to) - start;
  const weeks = Math.trunc(days / 7);
  return { days, weeks, remainderDays: days - weeks * 7 };
}

export function todayInNepal(date?: string) {
  const now = date === undefined ? nowInNepal() : null;
  const ad = now?.ad ?? parseDateString(date, "AD");
  return {
    ...convertAd(ad.year, ad.month, ad.day),
    npDateTime: now?.dateTime ?? null,
    timezone: "Asia/Kathmandu (UTC+05:45)",
  };
}
