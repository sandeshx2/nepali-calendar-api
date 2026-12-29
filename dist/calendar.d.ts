export declare const MONTHS_EN: readonly ["Baishakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
export declare const MONTHS_NE: readonly ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मङ्सिर", "पुस", "माघ", "फागुन", "चैत"];
export declare const WEEKDAYS_EN: readonly ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export declare const WEEKDAYS_NE: readonly ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहिबार", "शुक्रबार", "शनिबार"];
export interface CalendarDate {
    year: number;
    month: number;
    day: number;
}
export type BsDate = CalendarDate;
export type AdDate = CalendarDate;
export declare function tithiAtSunrise(adDays: number): {
    number: number;
    nameEn: "Pratipada" | "Dwitiya" | "Tritiya" | "Chaturthi" | "Panchami" | "Shashthi" | "Saptami" | "Ashtami" | "Navami" | "Dashami" | "Ekadashi" | "Dwadashi" | "Trayodashi" | "Chaturdashi" | "Purnima" | "Ausi";
    nameNe: "प्रतिपदा" | "द्वितीया" | "तृतीया" | "चतुर्थी" | "पञ्चमी" | "षष्ठी" | "सप्तमी" | "अष्टमी" | "नवमी" | "दशमी" | "एकादशी" | "द्वादशी" | "त्रयोदशी" | "चतुर्दशी" | "पूर्णिमा" | "औँसी";
    pakshaEn: string;
    pakshaNe: string;
};
export interface DateDescription {
    tithi: ReturnType<typeof tithiAtSunrise>;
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
}
/** The one error shape returned by every endpoint (see README "API contract"). */
export interface ApiErrorBody {
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
}
export declare function daysFromCivil(y: number, m: number, d: number): number;
export declare function civilFromDays(zIn: number): AdDate;
export declare const TOTAL_DAYS: number;
export declare const ANCHOR_AD_DAYS: number;
export declare const AD_MIN = "1913-04-13";
export declare const AD_MAX: string;
export declare class ApiError extends Error {
    readonly code: string;
    status: number;
    allow?: string;
    details?: unknown;
    constructor(code: string, message: string, details?: unknown);
}
export declare const isSupportedBsYear: (y: number) => boolean;
export declare function daysInBsMonth(y: number, m: number): number;
export declare function daysInBsYear(y: number): number;
export declare function bsToDayNumber(y: number, m: number, d: number): number;
export declare function dayNumberToBs(n: number): BsDate;
export declare const bsToAdDays: (y: number, m: number, d: number) => number;
export declare function adToBs(y: number, m: number, d: number): BsDate;
export declare const bsToAd: (y: number, m: number, d: number) => AdDate;
export declare const weekdayOfAdDays: (adDays: number) => number;
export declare function fmtAd({ year, month, day }: AdDate): string;
export declare const fmtBs: ({ year, month, day }: BsDate) => string;
export declare const DATE_RE: RegExp;
export declare function parseDateString(s: unknown, kind: "BS" | "AD"): CalendarDate;
export declare const toNepaliDigits: (s: string | number) => string;
export declare function describeBs(bs: BsDate, adDays: number): DateDescription;
export declare function convertBs(y: number, m: number, d: number): DateDescription;
export declare function convertAd(y: number, m: number, d: number): DateDescription;
export declare const NPT_OFFSET_MS: number;
export interface NepalNow {
    ad: AdDate;
    time: string;
    dateTime: string;
}
export declare function nowInNepal(now?: Date): NepalNow;
