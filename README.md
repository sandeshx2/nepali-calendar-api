<img src="assets/icon.svg" width="64" height="64" alt="">

# Nepali Calendar API

A fast, accurate [Bikram Sambat (BS)](https://en.wikipedia.org/wiki/Vikram_Samvat) calendar API for Nepal, running as a single [Cloudflare Worker](https://developers.cloudflare.com/workers/). No database, no external calls, no dependencies at runtime.

- **BS ↔ AD conversion** — every day from BS 1970-01-01 (AD 1913-04-13) to BS 2090 (AD 2034-04-13)
- **Today in Nepal** — `Asia/Kathmandu` (UTC+05:45, no DST)
- **Month & year calendars** — week grids with Saturday (weekly day off) and holiday flags
- **Nepal holidays** — fixed-date holidays computed exactly for any year, plus Dashain/Tihar/Teej/Chhath etc. for verified years
- **Date arithmetic** — add days, diff two dates, batch conversion

## Live preview

Deployed as a temporary Cloudflare preview (claim/deploy permanently with the steps under [Deploy](#deploy)):

**https://nepali-calendar-api.mercurial-parent.workers.dev**

Try: [`/v1/today`](https://nepali-calendar-api.mercurial-parent.workers.dev/v1/today) ·
[`/v1/conversions?bs=2081-01-01`](https://nepali-calendar-api.mercurial-parent.workers.dev/v1/conversions?bs=2081-01-01) ·
[`/v1/holidays/2083`](https://nepali-calendar-api.mercurial-parent.workers.dev/v1/holidays/2083)

## Quick start

```sh
pnpm install
pnpm dev      # local: http://localhost:8787
pnpm test     # node:test suite (no network)
pnpm deploy   # requires `pnpm wrangler login` first
```

Requires Node ≥ 22 (tests run the `.ts` sources via Node's type stripping). The Worker itself is plain ES modules with zero runtime dependencies.

## Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /` | Service info (JSON) or the HTML API reference (`Accept: text/html`) |
| `GET /health` | `{ ok: true, … }` with current Nepal time |
| `GET /v1/today` | Today's BS + AD date in Nepal. `?date=YYYY-MM-DD` (AD) overrides the day |
| `GET /v1/dates/{bs\|ad}/{YYYY-MM-DD}` | Convert one date; `{bs\|ad}` selects the source calendar |
| `GET /v1/conversions?bs=2081-01-01` / `?ad=2024-04-13` / `?year=2081&month=1&day=1` | Convert one date (month/day default to 1) |
| `POST /v1/conversions` | `{"bs":"2081-01-01"}` or `{"ad":"2024-04-13"}` for one conversion; `{"requests":[{...},{...}]}` (max 200) for a batch — each item is `{ "ok": true, "data": … }` or `{ "ok": false, "error": … }` |
| `GET /v1/calendars/{bsYear}` | Year calendar: all 12 months with lengths and AD start/end dates |
| `GET /v1/calendars/{bsYear}/{bsMonth}` | Month grid (weeks start Sunday; `?weekStart=0..6`). Cells carry `holidays` when applicable, and `daysInMonth` gives that month's length |
| `GET /v1/holidays/{bsYear}` or `?year=2082` | Holidays for a BS year. Filters/pagination: `?type=public\|optional\|local`, `?limit=1..366`, `?offset=0..`. Defaults to the current BS year |
| `GET /v1/date-shifts?bs=2081-01-01&days=365` | Add/subtract days (`?ad=` also works) |
| `GET /v1/date-differences?fromBs=2081-01-01&toBs=2082-01-01` | Day difference (`fromAd/toAd` also works) |

API responses use JSON (`application/json; charset=utf-8`) with permissive CORS. Opening `/` with an HTML `Accept` header shows a dark-only API reference with endpoint details and TypeScript, Python, Go, and curl examples; other requests to `/` receive service metadata as JSON.

## API contract

The TypeScript types are the contract: `DateDescription`/`ApiErrorBody` in [src/calendar.ts](src/calendar.ts), `Holiday`/`HolidaysResult` in [src/holidays.ts](src/holidays.ts), and `MonthCalendar`/`YearCalendar`/`HolidaysPage` in [src/index.ts](src/index.ts). Conventions:

- **Resources are plural nouns, no verbs** (`/v1/conversions`, `/v1/calendars`, `/v1/date-shifts`). Query params and response fields are camelCase; booleans use the `is*` prefix (`isSaturday`, `isProvisional`, `isInRange`).
- **One error shape everywhere:** `{ "error": { "code": "INVALID_DATE", "message": "…", "details": { … } } }` (`details` is present when there is structured context, e.g. the offending parameter). Codes are UPPER_SNAKE: `INVALID_DATE`, `INVALID_PARAMETER`, `MISSING_PARAMETER`, `INVALID_JSON`, `INVALID_REQUEST`, `OUT_OF_RANGE`, `PAYLOAD_TOO_LARGE`, `NOT_FOUND`, `METHOD_NOT_ALLOWED`, `INTERNAL_ERROR`.
- **Status mapping:** `400` invalid client input (malformed or semantically impossible dates, bad parameters) · `404` unknown route · `405` wrong method (with `Allow`) · `413` body over 64 KiB · `500` internal error (message never leaks internals).
- **Validation happens at the boundary only** — handlers parse/validate query params and bodies before the pure conversion core trusts the values.
- **Pagination:** the only list endpoint is holidays. A BS year is domain-bounded (≤ 366 days, ~35 holidays in practice), and `?limit`/`?offset` plus `pagination: { limit, offset, totalItems }` are supported regardless, so the response contract won't change if the list grows.
- **Safety/idempotency:** every endpoint is safe and idempotent — the Worker is pure computation with no state, so retries (including `POST /v1/conversions`) are always safe and no `Idempotency-Key` is needed.
- **Stability:** within `/v1`, changes are additive only (new optional fields/parameters); breaking changes go to a new version prefix. `isProvisional: true` marks BS years after 2083, whose month lengths are projections until the official calendar is published.
- **Caching:** historical responses carry `Cache-Control: public, max-age=86400, immutable` and an `ETag` (`If-None-Match` → `304`); provisional years use `max-age=3600`.

### Example

```sh
curl "https://nepali-calendar-api.<your-subdomain>.workers.dev/v1/conversions?bs=2081-01-01"
```

```json
{
  "bs": "2081-01-01",
  "bsDate": { "year": 2081, "month": 1, "day": 1, "monthEn": "Baishakh", "monthNe": "वैशाख" },
  "ad": "2024-04-13",
  "weekday": 6, "weekdayEn": "Saturday", "weekdayNe": "शनिबार",
  "formattedEn": "1 Baishakh 2081", "formattedNe": "१ वैशाख २०८१",
  "isSaturday": true, "isProvisional": false
}
```

## Accuracy

- **Conversion** is day-count arithmetic (Howard Hinnant's civil-date algorithms) against a table of BS month lengths from the published Nepali panchang ([`src/bs-data.ts`](src/bs-data.ts), anchored at BS 1970-01-01 = AD 1913-04-13). The table was cross-checked against six open-source BS libraries and the solar sankranti computation in the source project; it was re-verified here against the Python `nepali-datetime` library (full agreement for published years except the Baisakh/Jestha 2062 split, where Mypatro's published 2062 calendar — Baisakh 30 days, Jestha 32 — agrees with this table) and against known dates such as 1 Baisakh 2081 = 13 Apr 2024, 2082 = 14 Apr 2025.
- **BS years after 2083 are projections**, not yet published by the official calendar. Responses for those years carry `"isProvisional": true`; treat them as estimates.
- **Holidays**: fixed BS/AD dates (New Year, Constitution Day, Democracy Day, …) are exact for every supported year. Lunar festivals (Dashain, Tihar, Teej, Chhath, Holi, …) move every year, so they are stored per AD date **only for AD 2025-01-01…2027-04-13**, where they were verified against the official 2082/2083 BS holiday lists (Ministry of Home Affairs) and published Nepali calendars — including tithi-shift years like Tihar 2026 (Laxmi Puja 8 Nov, Gobhardan/Mha Puja 10 Nov, Bhai Tika 11 Nov). Outside that range the API returns fixed holidays only and says so in `coverage`. Eid dates are moon-sighting dependent and flagged `sightingDependent: true`.
- **Saturday** is Nepal's weekly day off; cells expose `isSaturday` rather than guessing about Friday half-days or sector-specific schedules.
- Holiday `type` is `public` | `optional` | `local` (community/region-specific observances). Always confirm against the official Gazette notice for legal purposes.

## Speed

- Conversions are pure integer math with a binary search over 121 precomputed year starts — no `Date` parsing, no I/O, no database. Holiday lists are memoized per BS year (bounded to the 121 supported years).
- Measured end-to-end latency is dominated by network RTT/TLS (~60 ms fresh connection, ~19 ms persistent from the measurement machine); Worker compute is 0.03–0.09 ms per request. Baselines, attempted optimizations, and regression budgets (`pnpm bench`) are recorded in [PERF.md](PERF.md).
- Historical (immutable) responses are sent with `Cache-Control: public, max-age=86400, immutable` plus an `ETag`; revalidation with `If-None-Match` returns `304` with no body.
- The whole Worker (including the 121-year table) is a few KB.

## Project layout

```
src/index.ts     Worker entry: routing, caching, CORS, and API reference route
src/calendar.ts  BS <-> AD conversion, formatting (EN/NE), Nepal time
src/bs-data.ts   BS month-length table 1970-2090 (generated; see header comment)
src/holidays.ts  Fixed BS/AD holiday rules + verified lunar dates 2025-2027
test/            node:test suites (TypeScript) for the converter and the HTTP API
tsconfig.json    strict TypeScript config (strict + noUncheckedIndexedAccess)
wrangler.toml    Worker config
```

Written in strict TypeScript (`pnpm typecheck` runs `tsc --noEmit`); Wrangler bundles the `.ts` entry directly, and tests run on the TypeScript sources via Node's type stripping (`pnpm test`).

## Deploy

```sh
pnpm install
pnpm wrangler login   # once
pnpm deploy
```

Deploys to `https://nepali-calendar-api.<your-subdomain>.workers.dev`. Add a custom domain/`workers_dev = false` in `wrangler.toml` for production routing.

## License

MIT. The BS month-length table in `src/bs-data.ts` is derived from OSN.NepaliCalendar's `BsCalendarData.cs` (MIT); see the header comment in that file.
