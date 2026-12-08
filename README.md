[![make.fun · the-daily-solana-research-formula](https://make.fun/badge/u-cukimbekk-the-daily-solana-research-formula-6210d10f.svg)](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f?utm_source=github&utm_medium=readme&utm_campaign=u-cukimbekk-the-daily-solana-research-formula-6210d10f)
[![rank](https://make.fun/badge/u-cukimbekk-the-daily-solana-research-formula-6210d10f/Hendr1010/solana-research-formula-entry/rank.svg)](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-cukimbekk-the-daily-solana-research-formula-6210d10f)
[![reward](https://make.fun/badge/u-cukimbekk-the-daily-solana-research-formula-6210d10f/Hendr1010/solana-research-formula-entry/reward.svg)](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f?utm_source=github&utm_medium=readme&utm_campaign=u-cukimbekk-the-daily-solana-research-formula-6210d10f)

# The Daily Solana Research Formula — SOL DESK

An entry for [make.fun](https://make.fun)'s "The Daily Solana Research Formula" bounty: a compact, desk-ready formula for automating daily Solana market research and alerting that another quant desk could put into production with the least rework.

## The formula

**SOL DESK** — 597 characters, inside the 1–600 gate. It runs at 06:55 UTC with a 15-minute recheck when triggered; reads Pyth SOL/USD, Birdeye top-20 pool volume/TVL, DeFiLlama TVL delta, Helius watchlist wallets and Santiment social volume; scores each signal 0–3 with real thresholds (move >4% = 2, >8% = 3; TVL delta >3% = 2; wallet >$250k = 3; sentiment z>2 = 1); alerts at total ≥5 or any single 3 via Telegram urgent / Discord digest with a GPT-4o-mini one-line digest, dedup 6h and max 3/day; and survives the real world with a 60s cache, 3x backoff retries, a stale-data drop (>5min), a $2/day API cap, a quiet-day digest-only rule and a loud PagerDuty alert when a feed is down twice. Every day is logged; every Friday the thresholds retune toward a 1-in-3 hit rate.

## How it works

`main.ts` (Node, stdlib only) checks the formula against the bounty gate (UTF-8, 1–600 characters, not only whitespace, no leading/trailing whitespace or doubled spaces), checks every judge criterion is visibly present in the text, verifies the alert rule is reachable (max score 9 ≥ trigger 5) and the five steps run in order, writes it to `/output/entry.txt`, then re-reads the file as text and as raw bytes and re-checks it.

Run it locally:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/entry.txt
```

## License

MIT — see [LICENSE](LICENSE).
