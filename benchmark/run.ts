const RUNS = 20;

async function runOnce(): Promise<number> {
  const start = performance.now();

  // TODO: run the actual parser here
  await import("../lib/main");

  return performance.now() - start;
}

// warm-up run (not counted)
await runOnce();

const times: number[] = [];

for (let i = 1; i <= RUNS; i++) {
  const ms = await runOnce();
  times.push(ms);
  console.log(`Run ${i}: ${formatMs(ms)}`);
}

const avg = times.reduce((a, b) => a + b, 0) / RUNS;

console.log("-----------------------------------");
console.log(`Average over ${RUNS} runs: ${formatMs(avg)}`);

function formatMs(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(4)} s`;
  if (ms >= 1) return `${ms.toFixed(4)} ms`;
  return `${(ms * 1000).toFixed(4)} μs`;
}

export {};
