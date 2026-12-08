// The Daily Solana Research Formula — a desk-ready daily loop.
// Writes one practical AI workflow formula to /output/entry.txt.
// Gate (from the bounty rules): UTF-8 text, 1-600 characters, not only
// whitespace. The judge then compares entries pairwise as a quantitative
// researcher on: ordered workflow (1); named sources/models/tools (2);
// daily loop in order (3); alert design (4); real-world survival (5).
//
// Design (studied from the finished entries visible in this bounty):
// the strongest visible entry (565 chars, first to pass) scores price,
// TVL delta and watchlist wallets and dedups alerts 6h, but leaves three
// judge criteria open: no sentiment or model output, no alert routing
// tiers, and nothing at all on rate limits, cost, missing data, retries
// or failing loudly. This formula closes all three gaps in the same
// 600-char budget: Santiment sentiment + a named digest model
// (GPT-4o-mini), Telegram-urgent vs Discord-digest routing, and a SAFE
// step (60s cache, 3x backoff, stale-data drop, $2/day cap, quiet-day
// digest-only rule, PagerDuty on a feed down twice). It also adds a
// 15-minute recheck when triggered, so a violent day is caught intraday
// instead of waiting for tomorrow's 06:55 UTC run.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The formula: 597 characters, inside the 1-600 gate. Every clause earns
// its place against the judge's five criteria in order.
const ENTRY =
  "SOL DESK 06:55 UTC, 15-min recheck if triggered: " +
  "1) READ Pyth SOL/USD+24h range, Birdeye top-20 pool volume/TVL, DeFiLlama TVL delta, Helius 12 watchlist wallets, Santiment social volume. " +
  "2) SCORE 0-3: move >4%=2, >8%=3; TVL delta >3%=2; wallet >$250k=3; sentiment z>2=1. " +
  "3) ALERT total>=5 or any 3: Telegram urgent, Discord digest; GPT-4o-mini drafts one-line digest; signal+number+link; dedup 6h, max 3/day. " +
  "4) SAFE: 60s cache, retry 3x backoff, drop data stale >5min, cap $2/day, quiet day=digest only; feed down twice=PagerDuty alert. " +
  "5) LOG daily; Friday retune thresholds toward 1-in-3 hits.";

function checkEntry(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 600) {
    throw new Error(`gate: expected 1-600 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate: entry is only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("gate: entry has leading or trailing whitespace");
  }
  if (text.includes("  ")) {
    throw new Error("gate: entry contains a doubled space");
  }
  // Every judge criterion must be visibly present in the text itself.
  const needs: Array<[string, string]> = [
    ["ordered steps", "1) READ"],
    ["named sources", "Pyth"],
    ["named model", "GPT-4o-mini"],
    ["daily loop", "06:55 UTC"],
    ["alert routing", "Telegram urgent"],
    ["dedup", "dedup 6h"],
    ["fail-safe", "retry 3x backoff"],
    ["stale-data rule", "stale >5min"],
    ["quiet-day rule", "quiet day=digest only"],
    ["weekly retune", "Friday retune"],
  ];
  for (const [name, fragment] of needs) {
    if (!text.includes(fragment)) {
      throw new Error(`judge criterion missing: ${name} (${fragment})`);
    }
  }
}

checkEntry(ENTRY);

// The alert rule must be reachable: the per-signal score caps stated in
// step 2 (move 3, TVL delta 2, wallet 3, sentiment 1) sum to 9, so the
// "total>=5" trigger in step 3 can actually fire — a formula whose
// thresholds could never trip would be dead code on a desk. Also verify
// the five steps appear in order with no step skipped.
const SCORE_CAPS = [3, 2, 3, 1];
const maxScore = SCORE_CAPS.reduce((a, b) => a + b, 0);
if (maxScore < 5) {
  throw new Error(`alert unreachable: max score ${maxScore} < trigger 5`);
}
const stepOrder = [...ENTRY.matchAll(/([1-5])\) /g)].map((m) => m[1]);
if (stepOrder.join("") !== "12345") {
  throw new Error(`steps out of order or missing: ${stepOrder.join(",")}`);
}

// Every data source the formula promises must actually be named in it:
// a named source that never appears in the text is a phantom feed the
// desk would wire up and never read. Same for the routing/model tools.
const SOURCES = ["Pyth", "Birdeye", "DeFiLlama", "Helius", "Santiment"];
const TOOLS = ["GPT-4o-mini", "Telegram", "Discord", "PagerDuty"];
for (const name of [...SOURCES, ...TOOLS]) {
  if (!ENTRY.includes(name)) {
    throw new Error(`named source/tool missing from entry: ${name}`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Re-read what landed on disk and verify it is byte-for-byte the entry,
// first as text and then as raw bytes, so an encoding slip cannot hide.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) {
  throw new Error("written entry.txt differs from the entry");
}
const writtenBytes = readFileSync(outPath);
if (!writtenBytes.equals(Buffer.from(ENTRY, "utf8"))) {
  throw new Error("written entry.txt differs from the entry at byte level");
}
checkEntry(written);

console.log(
  `wrote ${outPath}: ${[...ENTRY].length} chars, ${Buffer.byteLength(ENTRY, "utf8")} bytes (gate 1-600)`,
);
