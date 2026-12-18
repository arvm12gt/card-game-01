# card-game-01

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/arvm12gt/card-game-01/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/arvm12gt/card-game-01/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**TIDELEDGER — Counter the Undertow across 3 lanes: 36 cards · 4 suits · 9 tricks · 6 relics · 24 life.**

An original card duel against the Undertow, auditor of drowned debts. Each
trick it posts a face-up defender in every lane — HARBOUR, THE REEF and
LIGHTHOUSE — then telegraphs one extra **intent** card and the lane it will
strike. Read the intent, counter its suit (Tide ▸ Ember ▸ Gale ▸ Stone ▸ Tide)
for +3 lane power, ride the rotating weather, shift each lane's tide, chain
suit combos, and draft a relic after tricks 3 and 6. Win lanes to deal damage
and score the stake; win all three for a perfect trick. Reduce the Undertow
to 0 life, or finish trick 9 ahead on points, and the ledger balances.

- 36 original cards with readable cost, power, suit and keyword
  (SURGE, GUARD, MEND, DRAW, INK, HEX, ECHO, PIERCE, ANCHOR)
- 3 lanes with stakes, home suits, tide meters and power breakdowns
- Telegraphed enemy intent plus a shadow card on higher difficulties
- 3 difficulties, relic drafts, once-per-trick redraw, full in-game codex
- Mouse and keyboard (1–6 select, Q/W/E play, SPACE end trick, H codex)
- Synthesised WebAudio sound, no audio files, no network requests

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

The game is static files under `game/` and plays offline in a desktop
browser. `main.ts` (Node 22) hands the entry in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
