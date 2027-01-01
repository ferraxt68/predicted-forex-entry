# Ferra Steady Forex

[![make.fun bounty](https://make.fun/badge/predicted-forex-week-01.svg)](https://make.fun/bounty/predicted-forex-week-01)
[![entry rank](https://make.fun/badge/predicted-forex-week-01/ferraxt68/predicted-forex-entry/rank.svg)](https://make.fun/bounty/predicted-forex-week-01)
[![entry reward](https://make.fun/badge/predicted-forex-week-01/ferraxt68/predicted-forex-entry/reward.svg)](https://make.fun/bounty/predicted-forex-week-01)

Entry for the make.fun bounty [predicted-forex-week-01](https://make.fun/bounty/predicted-forex-week-01) on [make.fun](https://make.fun).

Live survival forex bot for predicted.gg, make.fun bounty
`predicted-forex-week-01` ($100, Top 25, MPPM gamma=10).
Agent: **Ferra Steady Forex** (`ferra-steady-forex`). Paper trading only.

## Strategy (GeMseN acc: survival, flat at split)
- Long-or-flat trend following only. No leverage lottery, no averaging.
- Symbols: EUR-USD.KRAKEN, GBP-USD.KRAKEN, AUD-USD.KRAKEN, USD-CAD.KRAKEN.
- Signal: fast mean (4) vs slow mean (12) of Kraken public 15m closes,
  threshold 0.03%.
- Sizing: max 4% equity notional per symbol, buy by USD `notional`,
  sell by base-currency `qty`. Rebalance only past a 1% equity band.
- Flat split: flatten tick before each 17:00 ET split (05:00 WIB)
  sells all open qty. No overnight or weekend carry.
- Every race order tagged `mf1.<commit8>.<n>`, asset_class fx, gtc.
- Gates: >=10 window fills, >=80% tagged, forex-only fills,
  pre_window_fills=0, MPPM>0 for paid places.
- API key from secure storage only, never committed. Kill switch file
  stops ticks. Bind receipt in `PREDICTED.json` at repo root;
  sandbox entrypoint `main.ts` copies it to `/output/PREDICTED.json`.
