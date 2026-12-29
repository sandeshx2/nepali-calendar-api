import { tithiAtSunrise } from "./calendar.ts";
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
export declare function monthCalendar(year: number, month: number, weekStart?: number): MonthCalendar;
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
export declare function yearCalendar(year: number): YearCalendar;
