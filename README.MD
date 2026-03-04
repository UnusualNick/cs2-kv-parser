# cs2-kv-parser

A blazingly-fast KeyValues parser for CS2 game files (e.g. `items_game.txt`, `csgo_english.txt`).

(And before you ask, no, it's not written in Rust. 🦀 It's TypeScript and it's plenty fast, thanks!)

## Goal

Parse large KV files quickly. The format is straightforward but the files are big, so the focus is on keeping allocations and unnecessary work to a minimum.

## Supported Formats

We provide support for kv/kv2/kv3/kv4 formats, but with the restrictions described below.

## Trade-offs

Speed is the priority, so a few things are intentionally left out:

- **Duplicate keys** — not handled. If a key appears more than once, only the last value is kept.
- **Key filtering** — you can tell the parser which keys you care about. Anything else gets skipped and never stored, which keeps memory usage low and parsing fast.

These trade-offs are fine for the typical use case of reading CS2 game data, where you usually only need a subset of the file.

## Structure

```
lib/           parser source code
benchmark/
  run.ts       benchmark entry point
  items_game.txt
  csgo_english.txt
main.ts        entry point
```

## Running

```bash
bun run main.ts
```

## Benchmarking

```bash
bun run benchmark/run.ts
```

Runs the parser 20 times (plus one warm-up) using `performance.now()` and prints each run and the average. Output unit adjusts automatically (s / ms / μs).
