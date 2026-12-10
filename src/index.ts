// Nepali Calendar API - Cloudflare Worker.
// Zero dependencies, no I/O on the request path: conversions are integer day-counts
// (see calendar.ts), so a request is a few hundred arithmetic ops at the edge.
//
// API contract (see README "API contract"):
// - Resources are plural nouns; all endpoints are safe and idempotent (pure computation).
// - Every error uses one shape: { error: { code, message, details? } } with UPPER_SNAKE codes.
// - 400 = invalid client input, 404 = unknown route, 405 = wrong method, 413 = body too large, 500 = internal.
import {
  ApiError, convertAd, convertBs, daysInBsMonth, daysInBsYear, parseDateString,
  bsToAdDays, daysFromCivil, civilFromDays, fmtAd, MONTHS_EN, MONTHS_NE, AD_MIN, AD_MAX, nowInNepal,
  type DateDescription, type ApiErrorBody,
} from "./calendar.ts";
import { BS_MIN_YEAR, BS_MAX_YEAR, BS_PUBLISHED_MAX_YEAR, MONTH_LENGTHS } from "./bs-data.ts";
import { holidaysForBsYear, type Holiday, type HolidayType, type HolidaysResult } from "./holidays.ts";
import { docsPage } from "./docs.ts";

const VERSION = "1.0.0";
const DAY = 86400;

const intParam = (v: string | null, name: string): number => {
  if (v === null || !/^-?\d+$/.test(v)) throw new ApiError("INVALID_PARAMETER", `Parameter ${name} must be an integer, got ${JSON.stringify(v)}`, { parameter: name, received: v });
  const n = Number(v);
  if (!Number.isSafeInteger(n)) throw new ApiError("INVALID_PARAMETER", `Parameter ${name} is out of range`, { parameter: name, received: v });
  return n;
};
const cacheFor = (isProvisional: boolean): number => (isProvisional ? 3600 : DAY);
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const asInt = (v: unknown): number => (typeof v === "number" ? v : Number.NaN);

interface JsonResult {
  body: string;
  headers: Record<string, string>;
  status: number;
}

function json(data: unknown, opts: { status?: number; maxAge?: number } = {}): JsonResult {
  const status = opts.status ?? 200;
  const maxAge = opts.maxAge ?? 60;
  const body = JSON.stringify(data);
  const etag = `"${fnv(body)}"`;
  const headers: Record<string, string> = {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type, if-none-match",
    "access-control-max-age": "86400",
    "vary": "Accept",
    "cache-control": `public, max-age=${maxAge}${maxAge >= DAY ? ", immutable" : ""}`,
    etag,
  };
  return { body, headers, status };
}
function fnv(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}
function respond(req: Request, r: JsonResult): Response {
  if (req.headers.get("if-none-match") === r.headers["etag"] && r.status === 200) {
    return new Response(null, { status: 304, headers: { etag: r.headers["etag"]!, "cache-control": r.headers["cache-control"]!, "access-control-allow-origin": "*" } });
  }
  return new Response(r.body, { status: r.status, headers: r.headers });
}
const errBody = (code: string, message: string, details?: unknown): ApiErrorBody =>
  details === undefined ? { error: { code, message } } : { error: { code, message, details } };
const notFound = (path: string): ApiError => {
  const e = new ApiError("NOT_FOUND", `No route for ${path}`);
  e.status = 404;
  return e;
};

function convertOne(item: unknown): DateDescription {
  if (!isRecord(item)) throw new ApiError("INVALID_DATE", "Expected {bs:\"YYYY-MM-DD\"} or {ad:\"YYYY-MM-DD\"}", { received: item });
  if (item["bs"] !== undefined) {
    const bs: unknown = item["bs"];
    if (isRecord(bs)) return convertBs(asInt(bs["year"]), asInt(bs["month"]), asInt(bs["day"]));
    const p = parseDateString(bs, "BS");
    return convertBs(p.year, p.month, p.day);
  }
  if (item["ad"] !== undefined) {
    const ad: unknown = item["ad"];
    if (isRecord(ad)) return convertAd(asInt(ad["year"]), asInt(ad["month"]), asInt(ad["day"]));
    const p = parseDateString(ad, "AD");
    return convertAd(p.year, p.month, p.day);
  }
  if (item["year"] !== undefined) {
    return convertBs(asInt(item["year"]), item["month"] === undefined ? 1 : asInt(item["month"]), item["day"] === undefined ? 1 : asInt(item["day"]));
  }
  throw new ApiError("MISSING_PARAMETER", "Provide bs, ad, or year/month/day", { oneOf: ["bs", "ad", "year"] });
}

type ConversionResultItem =
  | { ok: true; data: DateDescription }
  | { ok: false; error: ApiErrorBody["error"] };

async function handleConversions(req: Request, url: URL): Promise<JsonResult> {
  if (req.method === "POST") {
    // Read the body as text and enforce the limit on what actually arrived:
    // Content-Length is client-supplied and absent on chunked requests.
    const bodyText = await req.text();
    if (bodyText.length > 65536) { const e = new ApiError("PAYLOAD_TOO_LARGE", "Body exceeds 64 KiB"); e.status = 413; throw e; }
    let payload: unknown;
    try { payload = JSON.parse(bodyText); } catch { throw new ApiError("INVALID_JSON", "Request body must be valid JSON"); }
    const isBatchArray = Array.isArray(payload);
    const requestsField: unknown = isRecord(payload) ? payload["requests"] : undefined;
    const items: unknown[] = Array.isArray(payload) ? payload : Array.isArray(requestsField) ? requestsField : [payload];
    if (items.length === 0 || items.length > 200) throw new ApiError("INVALID_REQUEST", "Provide 1-200 conversion requests", { minItems: 1, maxItems: 200, receivedItems: items.length });
    if (items.length === 1 && !isBatchArray && requestsField === undefined) {
      const r = convertOne(items[0]);
      return json(r, { maxAge: cacheFor(r.isProvisional) });
    }
    const results: ConversionResultItem[] = items.map((it) => {
      try { return { ok: true, data: convertOne(it) }; }
      catch (e) {
        return e instanceof ApiError
          ? { ok: false, error: errBody(e.code, e.message, e.details).error }
          : { ok: false, error: errBody("INVALID_DATE", "Invalid date").error };
      }
    });
    return json({ count: results.length, results }, { maxAge: 0 });
  }
  const q = url.searchParams;
  let r: DateDescription;
  if (q.has("bs")) { const p = parseDateString(q.get("bs"), "BS"); r = convertBs(p.year, p.month, p.day); }
  else if (q.has("ad")) { const p = parseDateString(q.get("ad"), "AD"); r = convertAd(p.year, p.month, p.day); }
  else if (q.has("year")) r = convertBs(intParam(q.get("year"), "year"), q.has("month") ? intParam(q.get("month"), "month") : 1, q.has("day") ? intParam(q.get("day"), "day") : 1);
  else throw new ApiError("MISSING_PARAMETER", "Provide ?bs=YYYY-MM-DD, ?ad=YYYY-MM-DD, or ?year=&month=&day=", { oneOf: ["bs", "ad", "year"] });
  return json(r, { maxAge: cacheFor(r.isProvisional) });
}

export interface CalendarCell {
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

function monthCalendar(year: number, month: number, weekStart = 0): MonthCalendar {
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

function yearCalendar(year: number): YearCalendar {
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

export interface HolidaysPage extends HolidaysResult {
  holidays: Holiday[];
  pagination: { limit: number; offset: number; totalItems: number };
}

const HOLIDAY_TYPES: readonly HolidayType[] = ["public", "optional", "local"];
function holidaysResponse(year: number, q: URLSearchParams): { body: HolidaysPage; maxAge: number } {
  const r = holidaysForBsYear(year);
  const typeFilter = q.get("type");
  let filtered: Holiday[] = r.holidays;
  if (typeFilter !== null) {
    if (!(HOLIDAY_TYPES as readonly string[]).includes(typeFilter)) throw new ApiError("INVALID_PARAMETER", `type must be public, optional, or local, got ${typeFilter}`, { parameter: "type", received: typeFilter, allowed: [...HOLIDAY_TYPES] });
    const t = typeFilter as HolidayType;
    filtered = filtered.filter((h) => h.type === t);
  }
  const totalItems = filtered.length;
  const limitRaw = q.get("limit");
  const limit = limitRaw === null ? 366 : intParam(limitRaw, "limit");
  if (limit < 1 || limit > 366) throw new ApiError("INVALID_PARAMETER", "limit must be between 1 and 366", { parameter: "limit", received: limit });
  const offsetRaw = q.get("offset");
  const offset = offsetRaw === null ? 0 : intParam(offsetRaw, "offset");
  if (offset < 0) throw new ApiError("INVALID_PARAMETER", "offset must be >= 0", { parameter: "offset", received: offset });
  const page = filtered.slice(offset, offset + limit);
  const body: HolidaysPage = {
    ...r,
    holidays: page,
    count: page.length,
    pagination: { limit: limitRaw === null ? totalItems : limit, offset, totalItems },
  };
  return { body, maxAge: cacheFor(year > BS_PUBLISHED_MAX_YEAR) };
}

const ENDPOINTS: readonly string[] = [
  "GET /v1/today",
  "GET /v1/dates/{bs|ad}/{YYYY-MM-DD}",
  "GET /v1/conversions?bs=2081-01-01 | ?ad=2024-04-13 | ?year=2081&month=1&day=1",
  "POST /v1/conversions  {\"bs\":\"2081-01-01\"} or {\"requests\":[{...},{...}]} (max 200)",
  "GET /v1/calendars/{bsYear} | /v1/calendars/{bsYear}/{bsMonth}?weekStart=0",
  "GET /v1/holidays/{bsYear}?type=public|optional|local&limit=&offset=",
  "GET /v1/date-shifts?bs=2081-01-01&days=365  (or ?ad=...&days=-30)",
  "GET /v1/date-differences?fromBs=2081-01-01&toBs=2082-01-01  (or fromAd/toAd)",
  "GET /health",
];

function landingHtml(baseUrl: string): string {
  return docsPage(baseUrl);
}

async function route(req: Request, url: URL): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const seg: string[] = path.split("/").filter(Boolean);
  const segAt = (i: number): string => seg[i]!;
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type, if-none-match", "access-control-max-age": "86400" } });
  }
  const methodGuard = (allowed: readonly string[]): void => {
    if (!allowed.includes(req.method)) {
      const e = new ApiError("METHOD_NOT_ALLOWED", `Method ${req.method} not allowed here`);
      e.status = 405;
      e.allow = allowed.join(", ");
      throw e;
    }
  };

  if (path === "/") {
    methodGuard(["GET"]);
    if ((req.headers.get("accept") || "").includes("text/html")) {
      return new Response(landingHtml(url.origin), { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" } });
    }
    return respond(req, json({
      name: "Nepali Calendar API", version: VERSION, calendar: "Bikram Sambat (BS) <-> Gregorian (AD)",
      timezone: "Asia/Kathmandu (UTC+05:45)",
      supported: { bs: `${BS_MIN_YEAR}-01-01..${BS_MAX_YEAR}-12-30`, ad: `${AD_MIN}..${AD_MAX}`, publishedThroughBsYear: BS_PUBLISHED_MAX_YEAR },
      endpoints: ENDPOINTS,
    }, { maxAge: 3600 }));
  }
  if (path === "/health") {
    methodGuard(["GET"]);
    const npt = nowInNepal();
    return respond(req, json({ ok: true, version: VERSION, timeNp: npt.dateTime }, { maxAge: 0 }));
  }
  if (segAt(0) !== "v1") throw notFound(path);

  if (segAt(1) === "today") {
    methodGuard(["GET"]);
    const q = url.searchParams;
    if (q.has("date")) { const p = parseDateString(q.get("date"), "AD"); const r = convertAd(p.year, p.month, p.day); return respond(req, json({ ...r, npDateTime: null, timezone: "Asia/Kathmandu (UTC+05:45)" }, { maxAge: cacheFor(r.isProvisional) })); }
    const npt = nowInNepal();
    const r = convertAd(npt.ad.year, npt.ad.month, npt.ad.day);
    return respond(req, json({ ...r, npDateTime: npt.dateTime, timezone: "Asia/Kathmandu (UTC+05:45)" }, { maxAge: 60 }));
  }
  if (segAt(1) === "conversions" && seg.length === 2) return respond(req, await handleConversions(req, url));
  if (segAt(1) === "dates" && seg.length === 4) {
    methodGuard(["GET"]);
    const calendar = segAt(2);
    if (calendar !== "bs" && calendar !== "ad") {
      throw new ApiError("INVALID_PARAMETER", `Calendar segment must be "bs" or "ad", got ${JSON.stringify(calendar)}`, { parameter: "calendar", received: calendar, allowed: ["bs", "ad"] });
    }
    const p = parseDateString(segAt(3), calendar === "bs" ? "BS" : "AD");
    const r = calendar === "bs" ? convertBs(p.year, p.month, p.day) : convertAd(p.year, p.month, p.day);
    return respond(req, json(r, { maxAge: cacheFor(r.isProvisional) }));
  }
  if (segAt(1) === "calendars" && (seg.length === 3 || seg.length === 4)) {
    methodGuard(["GET"]);
    const year = intParam(segAt(2), "year");
    const wsRaw = url.searchParams.get("weekStart");
    const weekStart = wsRaw === null ? 0 : intParam(wsRaw, "weekStart");
    if (weekStart < 0 || weekStart > 6) throw new ApiError("INVALID_PARAMETER", "weekStart must be 0 (Sunday) .. 6 (Saturday)", { parameter: "weekStart", received: weekStart });
    if (seg.length === 3) { const y = yearCalendar(year); return respond(req, json(y, { maxAge: cacheFor(y.isProvisional) })); }
    const c = monthCalendar(year, intParam(segAt(3), "month"), weekStart);
    return respond(req, json(c, { maxAge: cacheFor(c.isProvisional) }));
  }
  if (segAt(1) === "holidays" && (seg.length === 2 || seg.length === 3)) {
    methodGuard(["GET"]);
    let year: number;
    if (seg.length === 3) year = intParam(segAt(2), "year");
    else if (url.searchParams.has("year")) year = intParam(url.searchParams.get("year"), "year");
    else { const npt = nowInNepal(); year = convertAd(npt.ad.year, npt.ad.month, npt.ad.day).bsDate.year; }
    const { body, maxAge } = holidaysResponse(year, url.searchParams);
    return respond(req, json(body, { maxAge }));
  }
  if (segAt(1) === "date-shifts") {
    methodGuard(["GET"]);
    const q = url.searchParams;
    const days = intParam(q.get("days"), "days");
    if (Math.abs(days) > 100000) throw new ApiError("INVALID_PARAMETER", "days must be between -100000 and 100000", { parameter: "days", received: days });
    let baseDays: number;
    let input: Record<string, string>;
    if (q.has("bs")) { const p = parseDateString(q.get("bs"), "BS"); baseDays = bsToAdDays(p.year, p.month, p.day); input = { bs: q.get("bs")! }; }
    else if (q.has("ad")) { const p = parseDateString(q.get("ad"), "AD"); convertAd(p.year, p.month, p.day); baseDays = daysFromCivil(p.year, p.month, p.day); input = { ad: q.get("ad")! }; }
    else throw new ApiError("MISSING_PARAMETER", "Provide ?bs=YYYY-MM-DD or ?ad=YYYY-MM-DD, plus ?days=N", { oneOf: ["bs", "ad"], parameter: "days" });
    const ad = civilFromDays(baseDays + days);
    const r = convertAd(ad.year, ad.month, ad.day);
    return respond(req, json({ input, daysAdded: days, result: r }, { maxAge: cacheFor(r.isProvisional) }));
  }
  if (segAt(1) === "date-differences") {
    methodGuard(["GET"]);
    const q = url.searchParams;
    let from: number;
    let to: number;
    let label: Record<string, string>;
    if (q.has("fromBs") && q.has("toBs")) {
      const a = parseDateString(q.get("fromBs"), "BS");
      const b = parseDateString(q.get("toBs"), "BS");
      from = bsToAdDays(a.year, a.month, a.day);
      to = bsToAdDays(b.year, b.month, b.day);
      label = { fromBs: q.get("fromBs")!, toBs: q.get("toBs")! };
    } else if (q.has("fromAd") && q.has("toAd")) {
      const a = parseDateString(q.get("fromAd"), "AD");
      const b = parseDateString(q.get("toAd"), "AD");
      convertAd(a.year, a.month, a.day);
      convertAd(b.year, b.month, b.day);
      from = daysFromCivil(a.year, a.month, a.day);
      to = daysFromCivil(b.year, b.month, b.day);
      label = { fromAd: q.get("fromAd")!, toAd: q.get("toAd")! };
    } else throw new ApiError("MISSING_PARAMETER", "Provide ?fromBs=&toBs= or ?fromAd=&toAd=", { oneOf: ["fromBs+toBs", "fromAd+toAd"] });
    const days = to - from;
    return respond(req, json({ ...label, days, weeks: Math.trunc(days / 7), remainderDays: days - Math.trunc(days / 7) * 7 }, { maxAge: DAY }));
  }
  throw notFound(path);
}

const worker = {
  async fetch(req: Request): Promise<Response> {
    try {
      const url = new URL(req.url);
      return await route(req, url);
    } catch (e) {
      const apiErr = e instanceof ApiError ? e : null;
      const status = apiErr !== null ? apiErr.status : 500;
      const headers: Record<string, string> = {
        "content-type": "application/json; charset=utf-8",
        "access-control-allow-origin": "*",
        ...(apiErr !== null && apiErr.allow !== undefined ? { allow: apiErr.allow } : {}),
      };
      const body: ApiErrorBody = apiErr !== null
        ? errBody(apiErr.code, apiErr.message, apiErr.details)
        : errBody("INTERNAL_ERROR", "Internal error");
      return new Response(JSON.stringify(body), { status, headers });
    }
  },
};

export default worker;
