import { bsToAd, convertBs } from "../src/package.ts";

const count = 300_000;
function measure(name: string, run: (year: number, month: number, day: number) => number) {
  const trials: number[] = [];
  let checksum = 0;
  for (let trial = 0; trial < 5; trial++) {
    const start = performance.now();
    for (let i = 0; i < count; i++) checksum += run(1970 + i % 121, 1 + i % 12, 1 + i % 28);
    trials.push(performance.now() - start);
  }
  console.log(name, count, "calls, median", trials.sort((a, b) => a - b)[2]!.toFixed(1), "ms, checksum", checksum);
}

measure("bsToAd", (y, m, d) => bsToAd(y, m, d).day);
measure("convertBs", (y, m, d) => convertBs(y, m, d).formattedNe.length);
