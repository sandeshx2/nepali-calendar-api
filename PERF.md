# Performance ledger

Measured with the workflow in the performance-optimization skill: baseline → identify → fix one thing → re-measure the same way → guard. Numbers below are from this machine (Node 22, `wrangler dev`/live workers.dev); re-run `pnpm bench` for the synthetic gate.

## Baseline (before any optimization work)

Live, fresh TLS connection per request, n=25 per endpoint, cache-busting URLs:

| Endpoint | Median | p95 | Payload |
| --- | --- | --- | --- |
| `GET /v1/conversions` | 65.5 ms | 77.7 ms | ~315 B |
| `GET /v1/today` | 62.9 ms | 73.9 ms | ~410 B |
| `GET /v1/calendars/{y}/{m}` | 62.1 ms | 72.0 ms | ~2,357 B |
| `GET /v1/holidays/{y}` | 64.4 ms | 69.1 ms | ~2,401 B |
| `GET /health` | 57.7 ms | 71.9 ms | ~66 B |

In-process (same code via the fetch handler):

| Operation | Baseline |
| --- | --- |
| `convertBs` (pure) | ~2.5 µs/op |
| `holidaysForBsYear(y)` | ~33 µs/op |
| `GET /v1/calendars` month handler | ~88 µs/op |
| `GET /v1/holidays` handler | ~89 µs/op |
| `POST /v1/conversions` batch of 200 | ~0.83 ms/req |

**Bottleneck identified:** network connection setup + RTT. Response time is identical for a 66-byte and a 2,401-byte payload, and compute is ≤ 0.5% of end-to-end latency. Edge Brotli compression is already active (2,357 B → 530 B on the wire for a month calendar). Bundle: 44 KiB upload / 10.9 KiB gzip, 1 ms startup.

## Attempts ledger

| Idea | Baseline → Result | Verdict | Why |
| --- | --- | --- | --- |
| Memoize `holidaysForBsYear` per BS year (bounded `Map`, ≤121 entries, data immutable at runtime) | calendars handler 88 µs → ~45 µs median (5 runs); holidays handler 89 µs → ~46 µs; `holidaysForBsYear` 33 µs → ~6 µs. Live latency unchanged (within noise, as expected — compute is <0.5% of it) | **kept** | ~2× CPU reduction on the heaviest endpoints; tests green; memory bounded by supported range. Win is CPU-quota headroom, not user latency |
| Manual gzip/Brotli inside the Worker | Calendar payload already 2,357 B → 530 B via edge `content-encoding: br` | rejected (not attempted) | Edge already compresses; in-Worker compression would add CPU to save transfer that is already saved |
| Trim response fields to shrink payloads | 66 B (`/health`) and 2,401 B (holidays) have the same median latency | rejected | Payload size is not the bottleneck at these sizes; trimming would break the API contract for no measurable gain |
| Cloudflare Cache API for responses | Compute per request is 0.03–0.09 ms; repeat clients already get `immutable` cache headers + ETag/304 | rejected (not attempted) | `workers.dev` has no zone cache to use, and caching an already-microsecond computation buys nothing |

## Guard (regression budgets)

`pnpm bench` ([scripts/bench.ts](scripts/bench.ts)) runs each operation 5× after warm-up and compares the **median** trial to a generous budget (catch order-of-magnitude regressions, not noise):

| Operation | Budget (median) | Observed |
| --- | --- | --- |
| `convertBs` | < 20 µs/op | ~2 µs |
| `holidaysForBsYear` (memoized) | < 50 µs/op | ~4–6 µs |
| `GET /v1/conversions` handler | < 300 µs/op | ~16–36 µs |
| `GET /v1/calendars` month handler | < 500 µs/op | ~38–46 µs |
| `GET /v1/holidays` handler | < 500 µs/op | ~44–54 µs |
| `POST /v1/conversions` batch=200 | < 10 ms/req | ~0.8 ms |

Other budgets: bundle < 50 KiB gzipped (`pnpm wrangler deploy --dry-run`, currently ~11 KiB); live API p95 < 200 ms (observed < 80 ms). If a budget fires, return to Step 1 and re-baseline before changing code — and record the attempt above, kept or reverted.

## Serialized calendar cache with tithi data

Node 24.22.0, five trials per case, median handler time including response reads. Repeated month requests fell from 73.8 to 27.1 µs and unfiltered holiday requests from 38.1 to 21.7 µs. Rotating through 240 months to exceed the cache took 67.2 µs per request. The Worker dry run produced a 37.26 KiB gzipped bundle.

Each Worker isolate retains up to 128 calendar and holiday results in insertion order. Entries contain serialized JSON and headers. Filtered and paginated holidays bypass the cache. New isolates start empty. These local measurements exclude network and Worker startup time.
