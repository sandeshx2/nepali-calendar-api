export { adToBs, bsToAd, convertAd, convertBs, daysInBsMonth, daysInBsYear, nowInNepal, toNepaliDigits, ApiError, AD_MIN, AD_MAX, type AdDate, type BsDate, type DateDescription, type NepalNow, } from "./calendar.ts";
export { BS_MIN_YEAR, BS_MAX_YEAR, BS_PUBLISHED_MAX_YEAR } from "./bs-data.ts";
export { monthCalendar, yearCalendar, type CalendarCell, type MonthCalendar, type YearCalendar, } from "./grids.ts";
import { type HolidaysResult } from "./holidays.ts";
export type { Holiday, HolidayType, HolidaysResult } from "./holidays.ts";
export declare function holidaysForBsYear(year: number): HolidaysResult;
export { parseDateString, type ApiErrorBody } from "./calendar.ts";
export type { MonthInfo } from "./grids.ts";
export type DateInput = {
    bs: string;
} | {
    ad: string;
};
export declare function shiftDate(input: DateInput, days: number): {
    input: DateInput;
    daysAdded: number;
    result: import("./calendar.ts").DateDescription;
};
export declare function dateDifference(from: DateInput, to: DateInput): {
    days: number;
    weeks: number;
    remainderDays: number;
};
export declare function todayInNepal(date?: string): {
    npDateTime: string | null;
    timezone: string;
    tithi: ReturnType<typeof import("./calendar.ts").tithiAtSunrise>;
    bs: string;
    bsDate: {
        year: number;
        month: number;
        day: number;
        monthEn: string;
        monthNe: string;
    };
    ad: string;
    weekday: number;
    weekdayEn: string;
    weekdayNe: string;
    formattedEn: string;
    formattedNe: string;
    isSaturday: boolean;
    isProvisional: boolean;
};
