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

## Install from GitHub

The Cloudflare Worker serves the same calendar functions over HTTP. Python, Go and other HTTP clients can [call the API](#call-the-http-api) without installing the JavaScript package. For offline use in JavaScript or TypeScript, pick one installer.

```sh
npm install github:sandeshx2/nepali-calendar-api#v1.0.0
# or
pnpm add github:sandeshx2/nepali-calendar-api#v1.0.0
```

The [GitHub release](https://github.com/sandeshx2/nepali-calendar-api/releases/tag/v1.0.0) also provides a tarball. The ESM package includes compiled JavaScript and TypeScript declarations. It has no runtime dependencies and requires no npm publication or install scripts.

```js
import {
  bsToAd, adToBs, convertBs, convertAd, monthCalendar, yearCalendar, holidaysForBsYear,
  todayInNepal, shiftDate, dateDifference
} from "nepali-calendar-api";

bsToAd(2082, 1, 1);          // { year: 2025, month: 4, day: 14 }
adToBs(2025, 4, 14);         // { year: 2082, month: 1, day: 1 }
convertBs(2082, 1, 1).formattedNe; // "१ वैशाख २०८२"
convertAd(2025, 3, 29).tithi.nameEn; // "Ausi"
monthCalendar(2082, 1, 1);   // Monday first, defaults to Sunday
yearCalendar(2082);
holidaysForBsYear(2082);
todayInNepal();
shiftDate({ bs: "2082-01-01" }, 7).result.ad; // "2025-04-21"
dateDifference({ ad: "2025-04-14" }, { ad: "2025-04-24" }).days; // 10
```

Use `bsToAd` and `adToBs` for numeric results in loops. The `convert` functions also format dates and look up tithi. Dates use 1-based months. Invalid dates throw `ApiError`. Calendar data ships with the package, so install updated versions to receive corrections.

For a browser without a build step, load the tagged ESM files directly. The browser needs network access to download them. You can also serve the entire `dist/` directory yourself.

```html
<script type="module">
  import { convertBs } from "https://cdn.jsdelivr.net/gh/sandeshx2/nepali-calendar-api@v1.0.0/dist/package.js";
  console.log(convertBs(2082, 1, 1).ad);
</script>
```

## Call the HTTP API

Send a request to the Worker from any language. The examples below print `2025-04-14`. The [interactive docs](https://calender.sandeshx2.com/#quickstart) include runnable HTTP examples.

### Python

```python
import json
from urllib.request import urlopen

url = "https://calender.sandeshx2.com/v1/conversions?bs=2082-01-01"
with urlopen(url, timeout=10) as response:
    print(json.load(response)["ad"])
```

### Go

```go
package main

import (
    "encoding/json"
    "fmt"
    "log"
    "net/http"
    "time"
)

func main() {
    client := http.Client{Timeout: 10 * time.Second}
    res, err := client.Get("https://calender.sandeshx2.com/v1/conversions?bs=2082-01-01")
    if err != nil { log.Fatal(err) }
    defer res.Body.Close()
    if res.StatusCode != http.StatusOK { log.Fatal(res.Status) }
    var date struct{ AD string `json:"ad"` }
    if err := json.NewDecoder(res.Body).Decode(&date); err != nil { log.Fatal(err) }
    fmt.Println(date.AD)
}
```

### cURL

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

## Look up a tithi

Date responses and month grid cells include the lunar day at **sunrise in Kathmandu**. For example, `GET /v1/today?date=2025-03-29` includes this field.

```json
{
  "tithi": {
    "number": 15,
    "nameEn": "Ausi",
    "nameNe": "औँसी",
    "pakshaEn": "Krishna",
    "pakshaNe": "कृष्ण"
  }
}
```

Each paksha runs from 1 to 15. Chaturdashi is day 14 in both halves. Day 15 is Purnima in Shukla and Ausi in Krishna.

The value stays fixed for the civil date even if the tithi changes later that day. It can differ from a published panchang near sunrise. Run `pnpm generate:tithi` to rebuild the lookup table with Astronomy Engine.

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

## Release a new version

The Worker imports the package source from `src/package.ts`. It handles HTTP routing, input parsing, caching, pagination and response headers. Git and browser consumers use the compiled files in `dist/`.

Update the package version and examples, run `pnpm build`, and commit the source and compiled files together. Push a matching tag such as `v1.0.1`. GitHub Actions rebuilds the package, checks that the committed files match, runs the tests, and attaches the tarball to a GitHub release. Worker deployment is separate.

## License

[Apache-2.0](LICENSE). The BS month-length table comes from OSN.NepaliCalendar (MIT).
