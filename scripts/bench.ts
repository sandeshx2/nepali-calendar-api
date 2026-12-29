// Synthetic performance gate (see PERF.md). Runs each operation several times and
// compares the *median* trial against a generous budget: the point is to catch
// order-of-magnitude regressions, not to chase noise. Exit code 1 on breach.
import worker from "../src/index.ts";
import { convertBs } from "../src/calendar.ts";
import { holidaysForBsYear } from "../src/holidays.ts";

interface BenchCase {
  name: string;
  budgetUsPerOp: number;
  run: (i: number) => Promise<void> | void;
  iterations: number;
}

const cases: BenchCase[] = [
  {
    name: "convertBs (pure)",
    budgetUsPerOp: 20,
    iterations: 20_000,
    run: (i) => { JSON.stringify(convertBs(1970 + (i % 120), 1 + (i % 12), 1 + (i % 28))); },
  },
  {
    name: "holidaysForBsYear (memoized)",
    budgetUsPerOp: 50,
    iterations: 5_000,
    run: (i) => { JSON.stringify(holidaysForBsYear(1970 + (i % 121))); },
  },
  {
    name: "GET /v1/conversions handler",
    budgetUsPerOp: 300,
    iterations: 3_000,
    run: async (i) => {
      const d = `bs=${1970 + (i % 120)}-${String(1 + (i % 12)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}`;
      await worker.fetch(new Request(`https://bench.test/v1/conversions?${d}`)).then((r) => r.text());
    },
  },
  {
    name: "GET /v1/calendars month handler (warm)",
    budgetUsPerOp: 500,
    iterations: 2_000,
    run: async (i) => {
      await worker.fetch(new Request(`https://bench.test/v1/calendars/${2080 + (i % 4)}/${1 + (i % 12)}`)).then((r) => r.text());
    },
  },
  {
    name: "GET /v1/calendars month handler (rotating 240 months)",
    budgetUsPerOp: 500,
    iterations: 1920,
    run: async (i) => {
      const year = 2070 + Math.floor((i % 240) / 12);
      await worker.fetch(new Request(`https://bench.test/v1/calendars/${year}/${1 + i % 12}`)).then((r) => r.text());
    },
  },
  {
    name: "GET /v1/holidays handler (warm)",
    budgetUsPerOp: 500,
    iterations: 2_000,
    run: async (i) => {
      await worker.fetch(new Request(`https://bench.test/v1/holidays/${2080 + (i % 4)}`)).then((r) => r.text());
    },
  },
  {
    name: "POST /v1/conversions batch=200",
    budgetUsPerOp: 10_000,
    iterations: 200,
    run: async () => {
      const body = JSON.stringify({ requests: Array.from({ length: 200 }, (_, j) => ({ bs: `2081-01-${String(1 + (j % 28)).padStart(2, "0")}` })) });
      await worker.fetch(new Request("https://bench.test/v1/conversions", { method: "POST", headers: { "content-type": "application/json" }, body })).then((r) => r.text());
    },
  },
];

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)]!;
}

let failures = 0;
for (const c of cases) {
  await c.run(0); // warm-up (JIT + holiday cache)
  const trialsUs: number[] = [];
  for (let t = 0; t < 5; t++) {
    const start = performance.now();
    for (let i = 0; i < c.iterations; i++) await c.run(i);
    trialsUs.push(((performance.now() - start) / c.iterations) * 1000);
  }
  const med = median(trialsUs);
  const ok = med <= c.budgetUsPerOp;
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}: median ${med.toFixed(1)}µs/op (budget ${c.budgetUsPerOp}µs, trials ${trialsUs.map((v) => v.toFixed(0)).join("/")})`);
}
if (failures > 0) {
  console.error(`\n${failures} budget(s) breached — see PERF.md before changing budgets.`);
  process.exit(1);
}
console.log("\nAll budgets OK.");
