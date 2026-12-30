# Nepali Calendar API

Convert dates between Bikram Sambat (BS) and Gregorian (AD), check the tithi, and look up holidays in Nepal.

Use the [HTTP API](https://calender.sandeshx2.com/) without an API key, or [install the JavaScript package](#install-from-github) to work offline.

## Convert a date

Use `bs` for a Nepali date or `ad` for a Gregorian date. Write both as `YYYY-MM-DD`.

```sh
curl "https://calender.sandeshx2.com/v1/conversions?bs=2082-01-01"
```

In this excerpt, `ad` gives the Gregorian date for Nepali New Year 2082.

```json
{
  "bs": "2082-01-01",
  "ad": "2025-04-14",
  "weekdayEn": "Monday",
  "formattedEn": "1 Baishakh 2082",
  "formattedNe": "१ वैशाख २०८२"
}
```

To convert back, [send `ad=2025-04-14`](https://calender.sandeshx2.com/v1/conversions?ad=2025-04-14) and read `bs`.

See examples in [JavaScript](https://calender.sandeshx2.com/?lang=javascript#quickstart), [TypeScript](https://calender.sandeshx2.com/?lang=typescript#quickstart), [Python](https://calender.sandeshx2.com/?lang=python#quickstart), or [Go](https://calender.sandeshx2.com/?lang=go#quickstart).

## Install from GitHub

The JavaScript package includes the calendar data and TypeScript types. It works offline and has no runtime dependencies.

```sh
npm install github:sandeshx2/nepali-calendar-api#v1.0.0
```

You can also install the [release tarball](https://github.com/sandeshx2/nepali-calendar-api/releases/tag/v1.0.0).

Use `bsToAd` or `adToBs` for numeric dates. Months start at 1 in both calendars.

```js
import { bsToAd, adToBs, convertBs } from "nepali-calendar-api";

bsToAd(2082, 1, 1);  // { year: 2025, month: 4, day: 14 }
adToBs(2025, 4, 14); // { year: 2082, month: 1, day: 1 }

const date = convertBs(2082, 1, 1);
console.log(date.formattedNe);  // १ वैशाख २०८२
console.log(date.tithi.nameEn); // Pratipada
```

Use `convertBs` or `convertAd` for the [full response](https://calender.sandeshx2.com/#response). Invalid dates throw `ApiError`. Update the package to get calendar corrections.

### In a browser

Import the module from a CDN or serve the [dist](dist/) directory yourself.

```html
<script type="module">
  import { convertBs } from "https://cdn.jsdelivr.net/gh/sandeshx2/nepali-calendar-api@v1.0.0/dist/package.js";
  console.log(convertBs(2082, 1, 1).ad); // 2025-04-14
</script>
```

## Calendar examples

Use `https://calender.sandeshx2.com` as the base URL. Select a task to edit and run the request. For offline use, import the matching function from `nepali-calendar-api`.

| Task | HTTP request | JavaScript |
| --- | --- | --- |
| [Today in Nepal](https://calender.sandeshx2.com/#today) | `GET /v1/today` | `todayInNepal()` |
| [Convert an AD date](https://calender.sandeshx2.com/#convert-date) | `GET /v1/dates/ad/2025-04-14` | `convertAd(2025, 4, 14)` |
| [Month grid](https://calender.sandeshx2.com/#month) | `GET /v1/calendars/2082/1` | `monthCalendar(2082, 1)` |
| [Year summary](https://calender.sandeshx2.com/#year) | `GET /v1/calendars/2082` | `yearCalendar(2082)` |
| [Holidays](https://calender.sandeshx2.com/#holidays) | `GET /v1/holidays/2082` | `holidaysForBsYear(2082)` |
| [Add a week](https://calender.sandeshx2.com/#date-shifts) | `GET /v1/date-shifts?bs=2082-01-01&days=7` | `shiftDate({ bs: "2082-01-01" }, 7)` |
| [Days between dates](https://calender.sandeshx2.com/#date-differences) | `GET /v1/date-differences?fromAd=2025-04-14&toAd=2025-04-24` | `dateDifference({ ad: "2025-04-14" }, { ad: "2025-04-24" })` |

## Convert multiple dates

Send 1–200 dates per [batch](https://calender.sandeshx2.com/#batch). You can mix BS and AD dates.

```sh
curl "https://calender.sandeshx2.com/v1/conversions" \
  -H "Content-Type: application/json" \
  -d '{"requests":[{"bs":"2082-01-01"},{"ad":"2025-10-02"}]}'
```

`results` follows the input order. Check each item's `ok` field even on HTTP 200. Read `data` for a successful conversion or [`error.code` and `error.message`](https://calender.sandeshx2.com/#errors) for a failed one.

## Supported dates and holidays

- **Dates** span BS 1970–2090 (April 13, 1913 through April 13, 2034). Dates from BS 2084 onward are estimates. Look for `isProvisional: true`.
- **Tithi** is the lunar day at sunrise in Kathmandu. A date keeps that value even if the tithi changes later in the day. [See an example](https://calender.sandeshx2.com/v1/conversions?ad=2025-03-29).
- **Fixed holidays** cover all supported years. Lunar festival dates, including Dashain and Tihar, cover January 1, 2025 through April 13, 2027. [Check coverage](https://calender.sandeshx2.com/#holidays) for years that overlap this period.

## Run locally

You’ll need Node.js 22 or newer and pnpm. Run these commands from the project directory.

```sh
pnpm install
pnpm dev
```

Open the URL Wrangler prints. Requests from the docs go to your local Worker.

- Run `pnpm test` and `pnpm typecheck` to check your changes. See [performance tests](PERF.md) for benchmarks.
- Run `pnpm generate:tithi` to rebuild the sunrise table with Astronomy Engine.
- To deploy the Worker to Cloudflare, run `pnpm wrangler login` and then `pnpm deploy`.

## Release a new version

Update the version in [package.json](package.json), [the Worker](src/index.ts), and the examples. Run `pnpm build` and commit the source and `dist/` together. Push a matching tag such as `v1.0.1`. [GitHub Actions](.github/workflows/package.yml) checks the build and attaches the package to the GitHub release. Deploy the Worker separately.

## License

[Apache-2.0](LICENSE). The BS month lengths come from OSN.NepaliCalendar (MIT).
