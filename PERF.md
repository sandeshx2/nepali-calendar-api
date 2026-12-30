# Performance tests

Run `pnpm bench` to check the calendar functions and HTTP handlers. The [benchmark](scripts/bench.ts) warms up each operation, runs five trials and fails if the median exceeds the limit. It runs in Node.js, so the times exclude network delays and Worker startup.

| Operation | Median on Node.js 24.22.0 | Limit |
| --- | ---: | ---: |
| Convert a BS date and serialize the result | 1.8 µs | 20 µs |
| Read and serialize a cached holiday list | 4.8 µs | 50 µs |
| Convert one date over HTTP | 17.8 µs | 300 µs |
| Get a cached month | 26.8 µs | 500 µs |
| Cycle through 240 months | 66.0 µs | 500 µs |
| Get a cached holiday list over HTTP | 22.0 µs | 500 µs |
| Convert 200 dates in one request | 0.88 ms | 10 ms |

If a check fails, repeat it on the same machine and Node.js version before changing the code or the limit.

Run `pnpm bench:package` to compare the offline functions. In five trials of 300,000 calls each, the median was 16.6 ms for `bsToAd` and 52.5 ms for `convertBs`. Use `bsToAd` if you need only the year, month and day.

## Caching

The Worker keeps one holiday list per BS year, up to 121 lists. In the original Node.js 22 tests, caching these lists cut the median time for a month request from 88 to 45 µs and a holiday request from 89 to 46 µs.

Each Worker instance also keeps up to 128 calendar and holiday responses as JSON and headers. New instances start empty. The oldest entry drops out first. Requests with holiday filters or pagination skip this cache.

With tithi data included, caching the JSON cut repeated month requests from 73.8 to 27.1 µs and holiday requests from 38.1 to 21.7 µs in the original Node.js 24 tests. The 240-month test exceeds the cache capacity.

## Live requests

The original test used 25 requests per endpoint on `workers.dev`, each with a new TLS connection and a unique URL. These figures predate the addition of tithi data.

| Endpoint | Median | 95th percentile | Response size |
| --- | ---: | ---: | ---: |
| `GET /v1/conversions` | 65.5 ms | 77.7 ms | 315 B |
| `GET /v1/today` | 62.9 ms | 73.9 ms | 410 B |
| `GET /v1/calendars/{year}/{month}` | 62.1 ms | 72.0 ms | 2,357 B |
| `GET /v1/holidays/{year}` | 64.4 ms | 69.1 ms | 2,401 B |
| `GET /health` | 57.7 ms | 71.9 ms | 66 B |

Most of the time went into the connection and network round trip. Caching holiday lists reduced CPU time without a measurable change in live latency. Cloudflare’s Brotli compression reduced the month response to 530 bytes on the wire.

Check the live API and bundle size separately. The targets are under 200 ms at the 95th percentile and under 50 KiB for the gzipped Worker. Run `pnpm wrangler deploy --dry-run` to check the bundle size without deploying.
