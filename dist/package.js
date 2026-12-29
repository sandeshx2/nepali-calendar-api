export { adToBs, bsToAd, convertAd, convertBs, daysInBsMonth, daysInBsYear, nowInNepal, toNepaliDigits, ApiError, AD_MIN, AD_MAX, } from "./calendar.js";
export { BS_MIN_YEAR, BS_MAX_YEAR, BS_PUBLISHED_MAX_YEAR } from "./bs-data.js";
export { monthCalendar, yearCalendar, } from "./grids.js";
import { holidaysForBsYear as cachedHolidays } from "./holidays.js";
// Keep the internal holiday cache isolated from consumer edits.
export function holidaysForBsYear(year) {
    const data = cachedHolidays(year);
    return {
        ...data, period: { ...data.period }, coverage: { ...data.coverage },
        holidays: data.holidays.map(holiday => ({ ...holiday })),
    };
}
import { ApiError, adToBs, bsToAdDays, civilFromDays, convertAd, daysFromCivil, nowInNepal, parseDateString, } from "./calendar.js";
export { parseDateString } from "./calendar.js";
function dayNumber(input) {
    if ("bs" in input) {
        const date = parseDateString(input.bs, "BS");
        return bsToAdDays(date.year, date.month, date.day);
    }
    const date = parseDateString(input.ad, "AD");
    adToBs(date.year, date.month, date.day); // Validate the Gregorian date and supported range.
    return daysFromCivil(date.year, date.month, date.day);
}
export function shiftDate(input, days) {
    if (!Number.isSafeInteger(days) || Math.abs(days) > 100000) {
        throw new ApiError("INVALID_PARAMETER", "days must be between -100000 and 100000", { parameter: "days", received: days });
    }
    const date = civilFromDays(dayNumber(input) + days);
    return { input, daysAdded: days, result: convertAd(date.year, date.month, date.day) };
}
export function dateDifference(from, to) {
    const start = dayNumber(from);
    const days = dayNumber(to) - start;
    const weeks = Math.trunc(days / 7);
    return { days, weeks, remainderDays: days - weeks * 7 };
}
export function todayInNepal(date) {
    const now = date === undefined ? nowInNepal() : null;
    const ad = now?.ad ?? parseDateString(date, "AD");
    return {
        ...convertAd(ad.year, ad.month, ad.day),
        npDateTime: now?.dateTime ?? null,
        timezone: "Asia/Kathmandu (UTC+05:45)",
    };
}
