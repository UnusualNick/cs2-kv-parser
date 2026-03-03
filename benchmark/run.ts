const RUNS = 200;

async function subject(): Promise<void> {
  // TODO: run the actual parser here
}

async function measure(): Promise<number> {
  const start = performance.now();
  await subject();
  return performance.now() - start;
}

async function collectSamples(n: number): Promise<number[]> {
  await measure(); // warm-up, not counted

  const samples: number[] = [];
  for (let i = 1; i <= n; i++) {
    const ms = await measure();
    samples.push(ms);
    console.log(`Run ${i}: ${fmt(ms)}`);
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
  console.log("-----------------------------------");
  console.log(`Median: ${fmt(median)}`);
  console.log(`Mean:   ${fmt(mean)}`);
  console.log(`Min:    ${fmt(min)}`);
  console.log(`Max:    ${fmt(max)}`);
}

printStats(stats(await collectSamples(RUNS)));
export {};
