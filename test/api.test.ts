import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.ts";
import type { DateDescription, ApiErrorBody } from "../src/calendar.ts";
import type { HolidaysPage, CalendarCell } from "../src/index.ts";

interface CalendarBody {
  daysInMonth: number;
  startsAd: string;
  weeks: Array<Array<CalendarCell | null>>;
}
interface YearBody {
  daysInYear: number;
  months: Array<{ days: number }>;
}
type ConvertBody = DateDescription & { npDateTime?: string | null };
type ConversionItem =
  | { ok: true; data: DateDescription }
  | { ok: false; error: ApiErrorBody["error"] };

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  worker.fetch(new Request(`https://api.test${path}`, init));

async function getJson<T>(path: string, init?: RequestInit): Promise<{ r: Response; body: T }> {
  const r = await call(path, init);
  return { r, body: (await r.json()) as T };
}

test("GET /v1/conversions bs and ad", async () => {
  const a = await getJson<ConvertBody>("/v1/conversions?bs=2081-01-01");
  assert.equal(a.r.status, 200);
  assert.equal(a.body.ad, "2024-04-13");
  assert.equal(a.body.weekdayEn, "Saturday");
  const b = await getJson<ConvertBody>("/v1/conversions?ad=2025-04-14");
  assert.equal(b.body.bs, "2082-01-01");
  const c = await getJson<ConvertBody>("/v1/conversions?year=2081&month=2&day=32");
  assert.equal(c.body.ad, "2024-06-14");
});

test("GET /v1/dates/{calendar}/{date} both calendars agree", async () => {
  const a = await getJson<ConvertBody>("/v1/dates/bs/2082-06-16");
  assert.equal(a.body.ad, "2025-10-02");
  const b = await getJson<ConvertBody>("/v1/dates/ad/2025-10-02");
  assert.equal(b.body.bs, "2082-06-16");
  const bad = await getJson<ApiErrorBody>("/v1/dates/xx/2025-10-02");
  assert.equal(bad.r.status, 400);
  assert.equal(bad.body.error.code, "INVALID_PARAMETER");
});

test("POST batch conversion: discriminated results, per-item errors isolated", async () => {
  const r = await call("/v1/conversions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ requests: [{ bs: "2081-01-01" }, { ad: "2025-04-14" }, { bs: "2081-01-99" }] }),
  });
  const body = (await r.json()) as { count: number; results: ConversionItem[] };
  assert.equal(r.status, 200);
  assert.equal(body.count, 3);
  const r0 = body.results[0]!;
  const r1 = body.results[1]!;
  const r2 = body.results[2]!;
  assert.ok(r0.ok && r0.data.ad === "2024-04-13");
  assert.ok(r1.ok && r1.data.bs === "2082-01-01");
  assert.ok(!r2.ok && r2.error.code === "INVALID_DATE");
});

test("POST oversized body rejected with 413 regardless of Content-Length", async () => {
  const r = await call("/v1/conversions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ requests: [{ bs: "2081-01-01", pad: "x".repeat(70000) }] }),
  });
  assert.equal(r.status, 413);
  const body = (await r.json()) as ApiErrorBody;
  assert.equal(body.error.code, "PAYLOAD_TOO_LARGE");
});

test("calendar month grid: Baisakh 2082 starts Monday 2025-04-14, 31 days", async () => {
  const { body } = await getJson<CalendarBody>("/v1/calendars/2082/1");
  assert.equal(body.daysInMonth, 31);
  assert.equal(body.startsAd, "2025-04-14");
  const flat: CalendarCell[] = body.weeks.flat().filter((c): c is CalendarCell => c !== null);
  assert.equal(flat.length, 31);
  assert.equal(flat[0]!.day, 1);
  assert.equal(flat[0]!.holidays?.[0], "Nepali New Year");
  assert.ok(flat.every((c) => c.isSaturday === (new Date(`${c.ad}T00:00:00Z`).getUTCDay() === 6)));
});

test("year calendar, holidays + pagination, date-shifts, date-differences", async () => {
  const y = await getJson<YearBody>("/v1/calendars/2082");
  assert.equal(y.body.daysInYear, 365);
  assert.equal(y.body.months[1]!.days, 31);
  const h = await getJson<HolidaysPage>("/v1/holidays?year=2082&type=public");
  assert.ok(h.body.holidays.some((x) => x.name.startsWith("Vijaya Dashami")));
  assert.ok(h.body.holidays.every((x) => x.type === "public"));
  assert.equal(h.body.pagination.offset, 0);
  assert.equal(h.body.pagination.totalItems, h.body.holidays.length);
  const page = await getJson<HolidaysPage>("/v1/holidays/2082?limit=3&offset=2");
  assert.equal(page.body.holidays.length, 3);
  assert.equal(page.body.count, 3);
  assert.equal(page.body.pagination.limit, 3);
  assert.equal(page.body.pagination.offset, 2);
  assert.ok(page.body.pagination.totalItems > 3);
  const badLimit = await getJson<ApiErrorBody>("/v1/holidays/2082?limit=0");
  assert.equal(badLimit.r.status, 400);
  assert.equal(badLimit.body.error.code, "INVALID_PARAMETER");
  const shift = await getJson<{ result: DateDescription }>("/v1/date-shifts?bs=2081-01-01&days=366");
  assert.equal(shift.body.result.bs, "2082-01-01");
  const diff = await getJson<{ days: number }>("/v1/date-differences?fromBs=2081-01-01&toBs=2082-01-01");
  assert.equal(diff.body.days, 366);
});

test("errors: one shape, UPPER_SNAKE codes, 400/404/405", async () => {
  const inv = await getJson<ApiErrorBody>("/v1/conversions?bs=2081-01-32");
  assert.equal(inv.r.status, 400);
  assert.equal(inv.body.error.code, "INVALID_DATE");
  assert.ok(inv.body.error.details !== undefined);
  assert.equal((await getJson<ApiErrorBody>("/v1/conversions")).body.error.code, "MISSING_PARAMETER");
  assert.equal((await call("/nope")).status, 404);
  assert.equal((await call("/v1/nope")).status, 404);
  const mna = await call("/v1/today", { method: "POST" });
  assert.equal(mna.status, 405);
  assert.equal((await getJson<ApiErrorBody>("/v1/conversions?ad=2023-02-29")).body.error.code, "INVALID_DATE");
  // removed verb endpoints are gone, not aliased
  assert.equal((await call("/v1/convert?bs=2081-01-01")).status, 404);
  assert.equal((await call("/v1/add?bs=2081-01-01&days=1")).status, 404);
});

test("today has Nepal time; caches and ETag/304 work", async () => {
  const { r, body } = await getJson<ConvertBody>("/v1/today");
  assert.match(body.bs, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(body.npDateTime ?? "", /\+05:45$/);
  const etag = r.headers.get("etag");
  assert.ok(etag !== null);
  const first = await getJson<ConvertBody>("/v1/conversions?bs=2081-01-01");
  const cached = await call("/v1/conversions?bs=2081-01-01", { headers: { "if-none-match": first.r.headers.get("etag") ?? "" } });
  assert.equal(cached.status, 304);
  assert.match(first.r.headers.get("cache-control") ?? "", /immutable/);
});

const getDocs = () => call("/", { headers: { accept: "text/html" } });

// Decode only the markup emitted by the static code highlighter.
const snippetText = (html: string): string => html.replace(/<\/?span[^>]*>/g, "")
  .replaceAll("&quot;", '"').replaceAll("&#39;", "'")
  .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

test("GET / serves linked docs to browsers and service metadata to API clients", async () => {
  const r = await getDocs();
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type") ?? "", /text\/html/);
  assert.equal(r.headers.get("vary"), "Accept");
  const html = await r.text();
  const { body } = await getJson<{ name: string; version: string }>("/");
  assert.equal(body.name, "Nepali Calendar API");
  assert.ok(html.includes("v" + body.version));
  assert.match(html, /class="skip-link"/);
  assert.match(html, /:focus-visible/);
  assert.match(html, /prefers-reduced-motion/);
  assert.match(html, /<h1 [^>]*>Nepali Calendar API<\/h1>/);
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(html.includes(`id="${target}"`), `Missing anchor for #${target}`);
  }
  assert.match(html, /BS 1970–2090/);
  assert.match(html, /April 13, 2027/);
  assert.match(html, /400 OUT_OF_RANGE/);
  assert.match(html, /If-None-Match/);
});

test("Quickstart shows runnable examples and the actual conversion response", async () => {
  const html = await (await getDocs()).text();
  const path = html.match(/class="example" data-path="([^"]+)"/)?.[1];
  assert.ok(path);
  assert.match(html, /aria-controls="example-javascript" aria-pressed="true"/);
  assert.match(html, /<span class="tok-k">const<\/span>/);
  assert.match(html, /<span class="tok-p">&quot;bs&quot;<\/span>/);
  assert.match(html, /&amp;conversion/);
  for (const lang of ["javascript", "typescript", "python", "go", "curl"]) {
    const sample = html.match(new RegExp(`id="example-${lang}"[^>]*><code[^>]*>(.*?)</code>`, "s"))?.[1];
    assert.ok(sample, lang);
    assert.ok(snippetText(sample).includes("https://api.test" + path), lang);
    assert.ok(html.includes(`aria-controls="example-${lang}"`));
  }
  const response = html.match(/aria-label="JSON response"><code[^>]*>(.*?)<\/code>/s)?.[1];
  assert.ok(response);
  assert.deepEqual(JSON.parse(snippetText(response)), (await getJson(path)).body);
});

test("each endpoint example in the HTML works against the Worker", async () => {
  const html = await (await getDocs()).text();
  const forms = [...html.matchAll(/<form class="request" method="(get|post)">(.*?)<\/form>/gs)];
  assert.equal(forms.length, 10);
  for (const [, method, form] of forms) {
    assert.ok(form);
    const path = form.match(/name="path"[^>]*>(.*?)<\/textarea>/)?.[1];
    assert.ok(path);
    const payload = form.match(/name="body"[^>]*>(.*?)<\/textarea>/s)?.[1];
    const { r, body } = await getJson<{ results?: ConversionItem[] }>(snippetText(path), {
      method,
      body: payload,
      headers: payload ? { "content-type": "application/json" } : {},
    });
    assert.equal(r.status, 200, path);
    if (method === "post") assert.ok(body.results?.every(item => item.ok));
  }
});

test("CORS preflight and headers", async () => {
  const r = await call("/v1/conversions?bs=2081-01-01", { method: "OPTIONS" });
  assert.equal(r.status, 204);
  assert.equal(r.headers.get("access-control-allow-origin"), "*");
});

test("Kathmandu sunrise tithi agrees across date and month lookups", async () => {
  const { body: month } = await getJson<CalendarBody>("/v1/calendars/2081/12");
  for (const [day, number, nameEn, nameNe, pakshaEn, pakshaNe] of [
    [13, 14, "Chaturdashi", "चतुर्दशी", "Shukla", "शुक्ल"],
    [14, 15, "Purnima", "पूर्णिमा", "Shukla", "शुक्ल"],
    [28, 14, "Chaturdashi", "चतुर्दशी", "Krishna", "कृष्ण"],
    [29, 15, "Ausi", "औँसी", "Krishna", "कृष्ण"],
  ] as const) {
    const ad = `2025-03-${day}`;
    const { body } = await getJson<ConvertBody>(`/v1/today?date=${ad}`);
    assert.deepEqual(body.tithi, { number, nameEn, nameNe, pakshaEn, pakshaNe });
    const converted = await getJson<ConvertBody>(`/v1/conversions?bs=${body.bs}`);
    assert.deepEqual(converted.body.tithi, body.tithi);
    if (day >= 28) assert.deepEqual(month.weeks.flat().find(cell => cell?.ad === ad)?.tithi, body.tithi);
  }
});

test("cached calendars isolate variants and honor conditional requests", async () => {
  const path = "/v1/calendars/2082/1";
  const first = await getJson<CalendarBody>(path);
  const headers = { "if-none-match": first.r.headers.get("etag")! };
  assert.equal((await call(path, { headers })).status, 304);
  const monday = await getJson<CalendarBody>(path + "?weekStart=1", { headers });
  assert.equal(monday.r.status, 200);
  assert.notDeepEqual(monday.body.weeks, first.body.weeks);
  assert.deepEqual((await getJson(path)).body, first.body);
  const holidays = "/v1/holidays/2082";
  const full = await getJson<HolidaysPage>(holidays);
  assert.ok(full.body.count > 1);
  assert.equal((await getJson<HolidaysPage>(holidays + "?limit=1")).body.count, 1);
  assert.equal((await call(holidays + "?type=invalid")).status, 400);
  assert.deepEqual((await getJson(holidays)).body, full.body);
});

test("HTTP routes return the offline package results", async () => {
  const api = await import("../src/package.ts");
  const ad = "2025-03-29";
  assert.deepEqual((await getJson("/v1/today?date=" + ad)).body, api.todayInNepal(ad));
  assert.deepEqual((await getJson("/v1/date-shifts?ad=" + ad + "&days=2")).body, api.shiftDate({ ad }, 2));
  const fromBs = "2082-01-01", toBs = "2082-01-11";
  assert.deepEqual((await getJson(`/v1/date-differences?fromBs=${fromBs}&toBs=${toBs}`)).body,
    { fromBs, toBs, ...api.dateDifference({ bs: fromBs }, { bs: toBs }) });
  assert.deepEqual((await getJson("/v1/calendars/2082/1")).body, api.monthCalendar(2082, 1));
  assert.deepEqual((await getJson("/v1/calendars/2082")).body, api.yearCalendar(2082));
  const page = (await getJson<HolidaysPage>("/v1/holidays/2082")).body;
  assert.deepEqual(page.holidays, api.holidaysForBsYear(2082).holidays);
});
