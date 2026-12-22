<p align="center">
  <img src="assets/icon.svg" width="96" height="96" alt="">
</p>

<h1 align="center">Nepali Calendar API</h1>

<p align="center">
  Convert dates between Bikram Sambat (BS) and Gregorian (AD), build calendars, and find holidays in Nepal.
</p>

<p align="center">
  <a href="https://calender.sandeshx2.com/"><strong>Interactive docs</strong></a>
  · <a href="https://calender.sandeshx2.com/v1/today">Today in Nepal</a>
  · <a href="#run-locally">Run locally</a>
</p>

## Convert a date

**No API key required.** Use `bs` for a Nepali date or `ad` for a Gregorian date. Both use `YYYY-MM-DD`.

To convert Nepali New Year (2082-01-01 BS), [open this request](https://calender.sandeshx2.com/v1/conversions?bs=2082-01-01) or run it with cURL.

```sh
curl "https://calender.sandeshx2.com/v1/conversions?bs=2082-01-01"
```

The `ad` field in this response excerpt gives the Gregorian date, **April 14, 2025**.

```json
{
  "bs": "2082-01-01",
  "ad": "2025-04-14",
  "weekdayEn": "Monday",
  "formattedEn": "1 Baishakh 2082",
  "formattedNe": "१ वैशाख २०८२"
}
```

To convert back, [send `?ad=2025-04-14`](https://calender.sandeshx2.com/v1/conversions?ad=2025-04-14) and read `bs`. Both directions return the same fields.

## Find an endpoint

All endpoints return JSON and allow cross-origin browser requests. Append the path after `GET` or `POST` to this base URL.

```text
https://calender.sandeshx2.com
```

| Task | Example request |
| :--- | :--- |
| Get today’s date in Nepal | `GET /v1/today` |
| Convert a date in the path | `GET /v1/dates/ad/2025-04-14` |
| Convert a date by query | `GET /v1/conversions?bs=2082-01-01` |
| [Convert up to 200 dates](#convert-multiple-dates) | `POST /v1/conversions` |
| Get a month grid | `GET /v1/calendars/2082/1` |
| Get all 12 months of a BS year | `GET /v1/calendars/2082` |
| List public holidays | `GET /v1/holidays/2082?type=public` |
| Subtract 7 days | `GET /v1/date-shifts?bs=2082-01-01&days=-7` |
| Count days between dates | `GET /v1/date-differences?fromBs=2081-01-01&toBs=2082-01-01` |
| Check service health | `GET /health` |

The [interactive docs](https://calender.sandeshx2.com/) let you edit and run requests. The quickstart includes JavaScript, TypeScript, Python, Go, and cURL examples.

## Convert multiple dates

Send 1–200 dates in a single POST request. You can mix BS and AD dates in the same batch.

```sh
curl "https://calender.sandeshx2.com/v1/conversions" \
  -H "Content-Type: application/json" \
  -d '{"requests":[{"bs":"2082-01-01"},{"ad":"2025-10-02"}]}'
```

The `results` array follows the order of your inputs. **Check each item’s `ok` field**, even when the request returns HTTP 200.

- If `ok` is `true`, read the converted date from `data.bs` or `data.ad`.
- If `ok` is `false`, read `error.code` and `error.message` for that date.

## Supported dates and holidays

- The API supports **BS 1970–2090**, from April 13, 1913 through April 13, 2034 AD.
- Dates from **BS 2084 onward** are provisional. The API marks them with `isProvisional: true` because the published calendar may differ.
- **Fixed holidays** cover the full date range. The API lists **lunar festivals** such as Dashain and Tihar only from January 1, 2025 through April 13, 2027. Check `coverage` in the holiday response.

## Handle errors

For failed requests, use `error.code` in your application and `error.message` to understand what went wrong. Some errors include `error.details`.

| HTTP status | What to check |
| --- | --- |
| 400 | Check the date format, supported range, and required parameters. |
| 404 | Check the path, including the `/v1` prefix for calendar endpoints. |
| 405 | Use the HTTP method listed in the `Allow` header. |
| 413 | Split the request into smaller batches of at most 64 KiB each. |
| 500 | Retry later or [check service health](https://calender.sandeshx2.com/health). |

## Run locally

The API runs on a single Cloudflare Worker with no runtime dependencies. For local development, install **Node.js 22 or newer** and **pnpm**, then run these commands from the project directory.

```sh
pnpm install
pnpm dev
```

Open the URL that Wrangler prints. The docs and example requests use your local Worker.

| Command | Purpose |
| --- | --- |
| `pnpm test` | Run the calendar and API tests |
| `pnpm typecheck` | Check TypeScript types |
| `pnpm wrangler login` | Sign in to Cloudflare |
| `pnpm deploy` | Publish the Worker to your Cloudflare account |

## License

[Apache-2.0](LICENSE). The BS month-length table comes from OSN.NepaliCalendar (MIT).
