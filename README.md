# SEALED LEDGER — two bots bid blind for 30 delivery orders: win cheap and starve your capacity, or pass and watch your rival eat · 8 bots · 30 orders · 56 league duels · 2 seat-swapped legs

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/xiaoxiao87ns/makefun-sealed-ledger/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/xiaoxiao87ns/makefun-sealed-ledger/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

A replayable duel arena for autonomous bots. Two bots bid blind — sealed
envelopes, opened together — for 30 delivery orders. Win cheap and you burn
the capacity you needed later; pass and your rival eats. Every duel is a pure
function of its seed: same seed, same bots, same 60 reveals, same log hash.

**8 bots · 30 orders · 56 league duels · 2 seat-swapped legs**

## How to open

No build, no server, no network. Open `game/index.html` in desktop Chrome
(`file://` works — classic scripts only), or serve the folder statically:

```sh
npx serve game        # or any static server
node test-drive.mjs   # full rules/determinism/league test suite
node main.ts          # writes dossier.json + copies game/ and screenshots/ to ./output
                      # (or $MAKEFUN_OUTPUT_DIR when set)
```

## The rules (exactly as implemented)

- A duel is **30 delivery orders** generated deterministically from the seed.
  Each order has **size 1–5** capacity units and a **price ceiling of 8–28**
  points. Cost is **3 points per unit**.
- Each bot starts each leg with **24 capacity**. Per order, both bots see the
  order size, ceiling, their own remaining capacity and the public history,
  then submit a hidden integer bid or pass.
- A bid is valid iff **bid > cost**, **bid ≤ ceiling**, and
  **capacity ≥ size**. The **lowest valid bid wins**; the winner spends `size`
  capacity and earns **bid − cost** points. No valid bid → the order is
  unfilled and nobody spends anything.
- **Tie priority is fixed by leg: seat A wins ties in leg 1, seat B in leg 2.**
  It is shown in the UI wherever it matters.
- The **same 30 orders are played twice with seats swapped**; capacity resets
  to 24 for leg 2. Higher total across both legs wins; equal totals draw.
  (Because seats swap and the tie seat flips, the first-named bot holds tie
  priority in both legs of one duel — the league plays both seat orders of
  every pair to balance exactly that.)

## The 8 reference bots

| Bot | Personality |
| --- | --- |
| PENNYHAWK | Low-bid volume; eats everything thin and starves by order twenty |
| MARGIN MOTH | Only fat margins near the ceiling; loses nine, feasts on one |
| ADAPTIVE ADA | Tracks the rival's revealed margins, bids one under the average |
| SEEDED SPECTRE | Pseudo-random from a seeded stream — chaotic, yet replayable to the digit |
| HOARDER | Sleeps through early orders, spends a full 24 against empty rivals |
| SNIPER | Ignores small fry; one lean shot at size-3+ orders |
| COPYCAT | Your last margin, minus one |
| ORACLE-EV | Expected-value maths with capacity priced per unit |

Every bot has **v1 / v2 / v3** parameter versions (v2 is the league build),
used by the comparison screen. All eight are deterministic given seed +
history; even the Spectre draws from `state.rand()`, a stream seeded by
(duel seed, bot, leg, order).

## Screens

1. **ARENA** — pick bot P, bot Q and a seed; play / pause / step forward /
   step back at 0.5×–4× through 60 sealed-envelope reveals. Big portraits,
   capacity bars with 24 pips, an intent read on each bot before the reveal
   ("ADA has undercut 4 of the last 5"), the arithmetic line
   (`bid 14 − cost 9 = +5 profit · capacity 18 → 15`), the numbered
   **1 UNDERCUT / 2 PASS** choice card with live numbers, and a 30-stamp
   timeline rail per leg.
2. **REPLAY** — rebuild any finished duel from seed + bots and step through
   every order. Seed and the 12-char log hash are displayed huge; each order
   explains why it was won, lost or unfilled (validity, tie priority, margin).
3. **LEADERBOARD** — round-robin of all 8 bots, each pair in both seat
   orders = **56 duels**, W/D/L, 3/1/0 league points, average score, podium.
   Click any row to load that bot into the arena.
4. **COMPARE** — build X vs build Y (any bot + version) against the same
   3 opponents on the same seeds: score diff per opponent, total diff, and
   the list of orders whose result changed between builds.
5. **DEVELOPER** — the bot interface documented, an example bot, a
   paste-your-bot sandbox (validated in-page, then runnable in the arena),
   and full duel-log JSON export/import with hash verification on import.

Keyboard: space = play/pause, ←/→ = step, 1–5 = screens.

## Bot interface — add your own bot

A bot is one pure function of visible state:

```js
function bid(state) {
  // state: { seed, leg, orderIndex, ordersRemaining,
  //          order: { size, ceiling, cost }, seat, tieSeat,
  //          ownCapacity, rivalCapacity, ownScore, rivalScore,
  //          history: [{ index, size, ceiling, cost, ownBid, rivalBid,
  //                      winner, ownProfit, rivalProfit }],
  //          rand() }  // seeded — use this, never Math.random()
  if (state.ownCapacity < state.order.size) return null; // pass
  var margin = 3;
  if (margin > state.order.ceiling - state.order.cost) return null;
  return state.order.cost + margin; // integer bid, or null to pass
}
```

Paste it into the Developer sandbox to validate and run it, or add it
permanently: add a card to `game/src/bots-data.js` (name, shape, colour,
blurb, v1/v2/v3 params) and register its strategy in a `bots-*.js` file as
`SL.strategies['your-id'] = function (state, params) { ... }`.

## Determinism and the log hash

`runDuel(seed, botP, botQ)` is pure: orders, bids, capacities, scores and the
12-hex-char log hash (dual FNV over canonical JSON) are identical on every
run, in the browser and in Node. Exported logs carry the hash; imports are
refused if a single bid was tampered with. `test-drive.mjs` proves it over
100 seeds plus every bot's self-duel.

## Tech notes

- Static, offline, zero dependencies, no external fonts/scripts/images.
  Classic scripts under `game/src/` (32 single-job files: rng, orders, rules,
  bots, duel engine, league, compare, replay, portraits, envelopes, timeline,
  sandbox, screens…), so `file://` just works.
- Portraits and envelopes are procedural SVG/CSS — nothing to download.
- Screenshots are deterministic renders: `?shot=live|replay|leaderboard|compare`.
- `main.ts` (Node, stdlib only) copies `game/` + `screenshots/` to
  `$MAKEFUN_OUTPUT_DIR` or `./output` and writes `dossier.json` via the
  vendored make.fun library in `vendor/makefun-game.ts`.

MIT licensed. Built for the make.fun BotArena bounty by @xiaoxiao87ns.
