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

test("API reference page: dark-only with endpoint and client examples", async () => {
  const r = await call("/", { headers: { accept: "text/html" } });
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /color-scheme:dark/);
  assert.match(html, /name="theme-color" content="#0b0e13"/);
  assert.match(html, /class="skip-link"/);
  assert.match(html, /<h1 id="page-title">API Reference<\/h1>/);
  assert.match(html, /\/v1\/conversions/);
  assert.match(html, /\/v1\/calendars/);
  assert.match(html, /\/v1\/holidays/);
  assert.match(html, /Date response/);
  assert.match(html, /Errors &amp; caching/);
  assert.match(html, /<h3 id="example-typescript-title">TypeScript<\/h3>/);
  assert.match(html, /<h3 id="example-python-title">Python<\/h3>/);
  assert.match(html, /<h3 id="example-go-title">Go<\/h3>/);
  assert.match(html, /<h3 id="example-curl-title">curl<\/h3>/);
  // Code stays hidden until its language button is clicked.
  assert.equal((html.match(/<section class="example"[^>]*\bhidden\b/g) ?? []).length, 4);
  assert.equal((html.match(/class="lang-tab"[^>]*aria-expanded="false"/g) ?? []).length, 4);
  assert.match(html, /aria-controls="example-typescript"/);
  assert.match(html, /aria-controls="example-python"/);
  assert.match(html, /aria-controls="example-go"/);
  assert.match(html, /aria-controls="example-curl"/);
  // Syntax highlighting: keywords, strings, and JSON properties get token spans.
  assert.match(html, /<span class="tok-k">const<\/span>/);
  assert.match(html, /<span class="tok-k">import<\/span>/);
  assert.match(html, /<span class="tok-p">&quot;bs&quot;<\/span>/);
  assert.match(html, /<span class="tok-s">/);
  assert.match(html, /prefers-reduced-motion/);
  assert.match(html, /:focus-visible/);
  assert.doesNotMatch(html, /mini-calendar|Today in Nepal|Upcoming Holidays/);
  // Go snippet's &conversion must be HTML-escaped in the served markup.
  assert.match(html, /&amp;conversion/);
});

test("CORS preflight and headers", async () => {
  const r = await call("/v1/conversions?bs=2081-01-01", { method: "OPTIONS" });
  assert.equal(r.status, 204);
  assert.equal(r.headers.get("access-control-allow-origin"), "*");
});
