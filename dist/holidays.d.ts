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
export interface HolidaysResult {
    bsYear: number;
    period: {
        fromAd: string;
        toAd: string;
    };
    coverage: {
        lunarFestivals: string;
        note: string;
        isInRange: boolean;
    };
    count: number;
    holidays: Holiday[];
}
export declare function holidaysForBsYear(bsYear: number): HolidaysResult;
