// Deterministic screenshot states (?shot=cover|title|win|loss). Each one is
// a real engine state rendered by the real renderer — the cover is a dense
// mid-duel table, never a title screen.

import { createGame, startDuel, pushLog } from './engine.js';
import { makeCard, WEATHERS } from './cards.js';

function placed(defId, bonus = 0, weakened = 0) {
  const card = makeCard(defId);
  card.bonus = bonus;
  card.weakened = weakened;
  return card;
}

export function shotState(kind) {
  const state = createGame(20261218);
  if (kind === 'title') return state;

  startDuel(state, 'storm');

  if (kind === 'win' || kind === 'loss') {
    const won = kind === 'win';
    state.screen = won ? 'win' : 'loss';
    state.round = won ? 8 : 9;
    state.player.hp = won ? 11 : 0;
    state.enemy.hp = won ? 0 : 9;
    state.player.score = won ? 74 : 41;
    state.enemy.score = won ? 52 : 68;
    state.relics = ['compass', 'seal', 'emberheart'];
    state.bestCombo = 4;
    state.stats = {
      played: won ? 26 : 24, lanesWon: won ? 15 : 8, lanesLost: won ? 6 : 14,
      lanesTied: 3, damageDealt: won ? 31 : 15, damageTaken: won ? 13 : 24,
      counters: won ? 7 : 3, perfectTricks: won ? 2 : 0,
    };
    state.endReason = won
      ? 'The Undertow\u2019s ledger slams shut. Every drowned debt is paid.'
      : 'Nine tricks done: 41–68. The Undertow keeps the difference.';
    return state;
  }

  // Cover: trick 5 of 9, mid-decision. Every system is on the table —
  // opponent and life, telegraphed intent, three contested lanes with
  // power breakdowns, weather, tide, relics, combo, deck, log, ink, hand.
  state.round = 5;
  state.weather = WEATHERS[0]; // Flood Tide: Tide cards +2
  state.player.hp = 17;
  state.player.shield = 4;
  state.player.score = 31;
  state.player.ink = 3;
  state.player.maxInk = 5;
  state.enemy.hp = 13;
  state.enemy.shield = 2;
  state.enemy.score = 24;
  state.enemy.handCount = 5;
  state.relics = ['compass', 'seal', 'saltcharm'];
  state.combo = 3;
  state.bestCombo = 4;
  state.streak = 2;
  state.stats = {
    played: 14, lanesWon: 8, lanesLost: 4, lanesTied: 1,
    damageDealt: 16, damageTaken: 9, counters: 4, perfectTricks: 1,
  };
  state.lanes[0].player = [placed('t04', 2), placed('s03')]; // Undertow Hand + Breakwater
  state.lanes[0].enemy = [placed('e04')]; // Furnace Saint
  state.lanes[0].tide = 2;
  state.lanes[1].player = [placed('t08')]; // Brine Serpent
  state.lanes[1].enemy = [placed('e08'), placed('g07', 0, 2)]; // Burning Manifest, hexed Whistling Reef
  state.lanes[1].tide = -1;
  state.lanes[2].player = [placed('g06', 3), placed('g01')]; // Tempest Clause (echo) + Gull Parliament
  state.lanes[2].enemy = [placed('s07')]; // Granite Auditor
  state.lanes[2].tide = 1;
  state.player.hand = [
    placed('t06'), // Ninth Wave — counters the intent
    placed('e03'), // Powder Keg
    placed('s04'), // Anchor of Names
    placed('g04'), // Crosswind Cut
    placed('t05'), // Salt Confession
  ];
  state.player.deck = state.player.deck.slice(0, 18);
  state.player.discard = [placed('e01'), placed('s01'), placed('g02'), placed('t02'), placed('e05'), placed('s05'), placed('g03'), placed('t01'), placed('e07')];
  state.selected = 0;
  state.intent = { card: placed('e06'), laneId: 'reef', shadow: true };
  state.log = [
    'Trick 4: HARBOUR 14–9. You take it, +8 pts, 5 damage.',
    'A perfect trick is one lane away — the Reef is the problem.',
    'You claim a relic: Ledger Seal.',
    'Flood Tide rises. Tide cards +2 this trick.',
    'Intent read: Ashen Verdict to THE REEF. Counter with Tide.',
  ];
  state.message = 'Trick 5 — FLOOD TIDE. Ninth Wave counters the intent. Where does it land?';
  pushLog(state, 'Your move, auditor.');
  return state;
}
