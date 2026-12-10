<img src="assets/icon.svg" width="64" height="64" alt="">

# Nepali Calendar API

Fast, accurate BS ↔ AD dates, calendars, and Nepal holidays — one Cloudflare Worker, zero runtime dependencies.

Live: https://nepali-calendar-api.mercurial-parent.workers.dev

## Quick start

```sh
pnpm install && pnpm dev    # local dev
pnpm test                   # tests
pnpm wrangler login && pnpm deploy
```

Requires Node ≥ 22.

## Endpoints

| Endpoint | What it does |
| --- | --- |
| `GET /v1/today` | Today's date in Nepal (Asia/Kathmandu) |
| `GET /v1/dates/{bs\|ad}/{YYYY-MM-DD}` | Convert one date |
| `GET /v1/conversions?bs=2081-01-01` | Convert via query (`bs`, `ad`, or `year&month&day`) |
| `POST /v1/conversions` | Convert 1–200 dates at once |
| `GET /v1/calendars/{bsYear}/{bsMonth}` | Month calendar |
| `GET /v1/calendars/{bsYear}` | Year calendar |
| `GET /v1/holidays/{bsYear}` | Holidays for a BS year |
| `GET /v1/date-shifts?bs=2081-01-01&days=365` | Add/subtract days |
| `GET /v1/date-differences?fromBs=…&toBs=…` | Days between two dates |
| `GET /health` | Health check |

Full reference with TypeScript, Python, Go, and curl examples: open `/` in a browser.

```sh
curl "https://nepali-calendar-api.mercurial-parent.workers.dev/v1/conversions?bs=2081-01-01"
# {"bs":"2081-01-01","ad":"2024-04-13","weekdayEn":"Saturday","formattedEn":"1 Baishakh 2081",...}
```

## Notes

- Supported range: BS 1970–2090 (AD 1913-04-13 – 2034-04-13); years after BS 2083 are `isProvisional`.
- Lunar festivals (Dashain, Tihar, …) are verified for AD 2025–2027 only.
- Errors: `{ "error": { "code", "message", "details?" } }` — details in [PERF.md](PERF.md) and the `/` reference page.
- Pure integer math, no database or external calls — conversions take microseconds.

## License

Apache-2.0 — see [LICENSE](LICENSE). The BS month-length table derives from OSN.NepaliCalendar (MIT).
