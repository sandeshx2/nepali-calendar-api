import { ApiError, tithiAtSunrise, daysInBsMonth, daysInBsYear, bsToAdDays, civilFromDays, fmtAd, MONTHS_EN, MONTHS_NE, } from "./calendar.js";
import { BS_MIN_YEAR, BS_MAX_YEAR, BS_PUBLISHED_MAX_YEAR, MONTH_LENGTHS } from "./bs-data.js";
import { holidaysForBsYear } from "./holidays.js";
export function monthCalendar(year, month, weekStart = 0) {
    if (!Number.isInteger(weekStart) || weekStart < 0 || weekStart > 6)
        throw new ApiError("INVALID_PARAMETER", "weekStart must be an integer from 0 to 6");
    const dim = daysInBsMonth(year, month);
    const firstAdDays = bsToAdDays(year, month, 1);
    const firstWd = (((firstAdDays + 4) % 7) + 7) % 7;
    const holByBs = new Map();
    try {
        for (const h of holidaysForBsYear(year).holidays) {
            const existing = holByBs.get(h.bs);
            if (existing)
                existing.push(h.name);
            else
                holByBs.set(h.bs, [h.name]);
        }
    }
    catch { /* year already validated by daysInBsMonth above */ }
    const cells = [];
    const pad = (firstWd - weekStart + 7) % 7;
    for (let i = 0; i < pad; i++)
        cells.push(null);
    for (let d = 1; d <= dim; d++) {
        const adDays = firstAdDays + d - 1;
        const bs = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const cell = {
            tithi: tithiAtSunrise(adDays),
            day: d, bs, ad: fmtAd(civilFromDays(adDays)),
            isSaturday: (((adDays + 4) % 7) + 7) % 7 === 6,
        };
        const hs = holByBs.get(bs);
        if (hs)
            cell.holidays = hs;
        cells.push(cell);
    }
    while (cells.length % 7)
        cells.push(null);
    const weeks = [];
    for (let i = 0; i < cells.length; i += 7)
        weeks.push(cells.slice(i, i + 7));
    return {
        bsYear: year, bsMonth: month, monthEn: MONTHS_EN[month - 1], monthNe: MONTHS_NE[month - 1],
        daysInMonth: dim, weekStart,
        startsAd: fmtAd(civilFromDays(firstAdDays)), endsAd: fmtAd(civilFromDays(firstAdDays + dim - 1)),
        isProvisional: year > BS_PUBLISHED_MAX_YEAR, weeks,
    };
}
export function yearCalendar(year) {
    const row = MONTH_LENGTHS[year - BS_MIN_YEAR];
    if (row === undefined)
        throw new ApiError("OUT_OF_RANGE", `BS year must be ${BS_MIN_YEAR}-${BS_MAX_YEAR}, got ${year}`);
    const months = row.map((days, i) => {
        const s = bsToAdDays(year, i + 1, 1);
        return { month: i + 1, monthEn: MONTHS_EN[i], monthNe: MONTHS_NE[i], days, startsAd: fmtAd(civilFromDays(s)), endsAd: fmtAd(civilFromDays(s + days - 1)) };
    });
    return {
        bsYear: year, daysInYear: daysInBsYear(year), isProvisional: year > BS_PUBLISHED_MAX_YEAR,
        startsAd: months[0].startsAd, endsAd: months[11].endsAd, months,
    };
}
