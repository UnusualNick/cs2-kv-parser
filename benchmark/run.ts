import { readFileSync } from "fs";
import { join } from "path";
import { deserialize } from "../lib/main.ts";

const RUNS = 200;

async function measure(subject: () => void | Promise<void>): Promise<number> {
  const start = performance.now();
  await subject();
  return performance.now() - start;
}

async function collectSamples(
  n: number,
  subject: () => void | Promise<void>,
): Promise<number[]> {
  await measure(subject); // warm-up, not counted

  const samples: number[] = [];
  for (let i = 1; i <= n; i++) {
    const ms = await measure(subject);
    samples.push(ms);
    // console.log(`Run ${i}: ${fmt(ms)}`); // Uncomment to see individual runs
  }
  return samples;
}

interface Stats {
  median: number;
  mean: number;
  min: number;
  max: number;
}

function stats(samples: number[]): Stats {
  const sorted = [...samples].sort((a, b) => a - b);
  const n = sorted.length;
  const median =
    n % 2 === 0
      ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
      : sorted[Math.floor(n / 2)];
  const mean = samples.reduce((a, b) => a + b, 0) / n;
  return { median, mean, min: sorted[0], max: sorted[n - 1] };
}

function fmt(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(4)} s`;
  if (ms >= 1) return `${ms.toFixed(4)} ms`;
  return `${(ms * 1000).toFixed(2)} μs`;
}

function printStats({ median, mean, min, max }: Stats): void {
  console.log(
    `Median: ${fmt(median)} | Mean: ${fmt(mean)} | Min: ${fmt(min)} | Max: ${fmt(max)}`,
  );
}

async function runBenchmark(
  name: string,
  subject: () => void | Promise<void>,
  runs: number = RUNS,
) {
  console.log(`\n--- Benchmark: ${name} (${runs} runs) ---`);
  const samples = await collectSamples(runs, subject);
  printStats(stats(samples));
}

const csgo = readFileSync(join(__dirname, "csgo_english.txt"), "utf8");
const items = readFileSync(join(__dirname, "items_game.txt"), "utf8");

export async function runBenchmarks() {
  await runBenchmark("deserialize csgo_english.txt", () => {
    deserialize(csgo);
  });

  await runBenchmark("deserialize items_game.txt", () => {
    deserialize(items);
  });

  // Example of extension for options:
  // await runBenchmark("deserialize items_game.txt (with example options)", () => {
  //     deserialize(items, { someFutureOption: true } as any);
  // });
}

runBenchmarks().catch(console.error);
