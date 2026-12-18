// TIDELEDGER engine: pure duel logic with no DOM access, so the whole game
// can be simulated headlessly. The renderer only reads this state.

import {
  LANES, WEATHERS, RELICS, DIFFICULTIES, SUITS,
  buildDeck, enemyCard, makeCard, counterSuit, suitBeats,
} from './cards.js';

export const MAX_ROUNDS = 9;
export const PLAYER_HP = 24;
export const LANE_SLOTS = 3;

/** Deterministic RNG (mulberry32) so screenshot states and tests repeat. */
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGame(seed = 7) {
  return {
    screen: 'title', // title | battle | win | loss
    difficulty: 'storm',
    seed,
    rng: makeRng(seed),
    round: 1,
    maxRounds: MAX_ROUNDS,
    weather: WEATHERS[0],
    player: freshSide(PLAYER_HP),
    enemy: { ...freshSide(24), name: 'THE UNDERTOW', title: 'Auditor of Drowned Debts', handCount: 5 },
    lanes: LANES.map((l) => ({ ...l, player: [], enemy: [], tide: 0, lastResult: null })),
    intent: null, // { card, laneId, shadow:boolean }
    combo: 0,
    bestCombo: 0,
    streak: 0,
    relics: ['compass'],
    pendingDraft: null,
    selected: null,
    redrawUsed: false,
    playedThisRound: 0,
    lastSuit: null,
    log: [],
    message: '',
    stats: {
      played: 0, lanesWon: 0, lanesLost: 0, lanesTied: 0,
      damageDealt: 0, damageTaken: 0, counters: 0, perfectTricks: 0,
    },
    endReason: '',
  };
}

function freshSide(hp) {
  return {
    hp, maxHp: hp, shield: 0, score: 0,
    ink: 0, maxInk: 0, hand: [], deck: [], discard: [],
  };
}

export function hasRelic(state, id) {
  return state.relics.includes(id);
}

export function handSize(state) {
  return hasRelic(state, 'lantern') ? 6 : 5;
}

export function inkForRound(round) {
  return Math.min(3 + Math.floor((round - 1) / 2), 6);
}

export function startDuel(state, difficulty = state.difficulty) {
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.storm;
  state.difficulty = diff.id;
  state.screen = 'battle';
  state.round = 1;
  state.combo = 0;
  state.bestCombo = 0;
  state.streak = 0;
  state.relics = ['compass'];
  state.pendingDraft = null;
  state.selected = null;
  state.log = [];
  state.stats = {
    played: 0, lanesWon: 0, lanesLost: 0, lanesTied: 0,
    damageDealt: 0, damageTaken: 0, counters: 0, perfectTricks: 0,
  };
  state.player = freshSide(PLAYER_HP);
  state.player.deck = buildDeck(state.rng);
  state.enemy = { ...freshSide(diff.enemyHp), name: 'THE UNDERTOW', title: 'Auditor of Drowned Debts', handCount: 5 };
  state.lanes = LANES.map((l) => ({ ...l, player: [], enemy: [], tide: 0, lastResult: null }));
  pushLog(state, 'The Undertow opens its ledger. Nine tricks to balance it.');
  beginRound(state);
  return state;
}

export function beginRound(state) {
  state.weather = WEATHERS[(state.round - 1) % WEATHERS.length];
  state.player.maxInk = inkForRound(state.round);
  state.player.ink = state.player.maxInk;
  state.playedThisRound = 0;
  state.lastSuit = null;
  state.redrawUsed = false;
  state.selected = null;
  if (hasRelic(state, 'saltcharm')) state.player.shield += 3;
  drawUpTo(state, handSize(state));
  // The Undertow posts one face-up defender in every lane before you act,
  // then telegraphs one extra intent card. You choose where to concentrate,
  // where to counter, and which lane to concede.
  for (const lane of state.lanes) {
    if (lane.enemy.length === 0) {
      const defender = enemyCard(state.rng, state.round);
      defender.bonus -= state.round <= 4 ? 1 : 0;
      lane.enemy.push(defender);
    }
  }
  state.intent = planIntent(state);
  state.message = `Trick ${state.round} — ${state.weather.name}. ${state.weather.text}.`;
}

export function drawUpTo(state, target) {
  while (state.player.hand.length < target) {
    if (state.player.deck.length === 0) {
      if (state.player.discard.length === 0) break;
      state.player.deck = shuffle(state, state.player.discard);
      state.player.discard = [];
      pushLog(state, 'The discard is reshuffled into the deck.');
    }
    state.player.hand.push(state.player.deck.pop());
  }
}

function shuffle(state, cards) {
  const out = [...cards];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The Undertow telegraphs its move: one face-up intent card and the lane it
 * will strike. Reading and countering that card is the core decision.
 */
export function planIntent(state) {
  const card = enemyCard(state.rng, state.round);
  // Strike where the player is weakest, with some noise so it stays readable
  // but not perfectly predictable.
  let bestLane = state.lanes[0];
  let bestScore = -Infinity;
  for (const lane of state.lanes) {
    const score = -lanePower(state, lane, 'player').total + lane.tide * -1.5 + state.rng() * 4;
    if (score > bestScore) { bestScore = score; bestLane = lane; }
  }
  const diff = DIFFICULTIES[state.difficulty];
  return {
    card,
    laneId: bestLane.id,
    shadow: state.round >= diff.secondCardFrom,
  };
}

export function intentText(state) {
  if (!state.intent) return '';
  const lane = state.lanes.find((l) => l.id === state.intent.laneId);
  const card = state.intent.card;
  const counter = SUITS[counterSuit(card.suit)].name;
  const shadow = state.intent.shadow ? ' + a shadow card' : '';
  return `Will play ${card.name} (${SUITS[card.suit].name} ${card.power + card.bonus}) to ${lane.name}${shadow}. Counter with ${counter}.`;
}

/**
 * Lane strength with a full breakdown, so the UI can show exactly why a lane
 * is winning: base power, weather, home suit, suit counter and tide.
 */
export function lanePower(state, lane, side) {
  const mine = lane[side];
  const theirs = lane[side === 'player' ? 'enemy' : 'player'];
  let base = 0;
  let weatherBonus = 0;
  let homeBonus = 0;
  for (const card of mine) {
    base += Math.max(0, card.power + (card.bonus || 0) - (card.weakened || 0));
    if (state.weather.suit && card.suit === state.weather.suit) weatherBonus += 2;
    if (card.suit === lane.homeSuit) homeBonus += 1;
  }
  // Counter: +3 if your strongest card's suit beats their strongest card's.
  let counterBonus = 0;
  if (mine.length && theirs.length) {
    const myTop = [...mine].sort((a, b) => b.power - a.power)[0];
    const theirTop = [...theirs].sort((a, b) => b.power - a.power)[0];
    if (suitBeats(myTop.suit, theirTop.suit)) counterBonus = 3;
  }
  const tideBonus = side === 'player' ? Math.max(0, lane.tide) : Math.max(0, -lane.tide);
  return {
    base, weatherBonus, homeBonus, counterBonus, tideBonus,
    total: base + weatherBonus + homeBonus + counterBonus + tideBonus,
  };
}

export function canPlay(state, handIndex, laneId) {
  if (state.screen !== 'battle' || state.pendingDraft) return 'Not now.';
  const card = state.player.hand[handIndex];
  if (!card) return 'No such card.';
  const lane = state.lanes.find((l) => l.id === laneId);
  if (!lane) return 'No such lane.';
  if (card.cost > state.player.ink) return `Needs ${card.cost} ink — you have ${state.player.ink}.`;
  if (lane.player.length >= LANE_SLOTS) return `${lane.name} already holds ${LANE_SLOTS} of your cards.`;
  return null;
}

/** Play a hand card into a lane. Returns an events list for sound/animation. */
export function playCard(state, handIndex, laneId) {
  const problem = canPlay(state, handIndex, laneId);
  if (problem) return { ok: false, problem, events: [] };
  const lane = state.lanes.find((l) => l.id === laneId);
  const [card] = state.player.hand.splice(handIndex, 1);
  const events = [{ type: 'play', card, laneId }];
  state.player.ink -= card.cost;
  state.selected = null;
  state.stats.played += 1;

  // Combo: chaining the same suit, or a suit that counters your last card.
  if (state.lastSuit && (card.suit === state.lastSuit || suitBeats(card.suit, state.lastSuit))) {
    state.combo += 1;
    if (hasRelic(state, 'emberheart')) state.player.shield += 1;
    events.push({ type: 'combo', combo: state.combo });
  } else if (state.playedThisRound > 0) {
    state.combo = 0;
  }
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.lastSuit = card.suit;

  if (state.playedThisRound === 0 && hasRelic(state, 'compass')) {
    card.bonus += 2;
    events.push({ type: 'relic', text: 'Brass Compass +2' });
  }
  if (card.keyword === 'surge' && lane.player.length > 0) card.bonus += card.value;
  if (card.keyword === 'echo') card.bonus += state.combo;

  lane.player.push(card);
  state.playedThisRound += 1;
  applyKeyword(state, card, lane, events);
  pushLog(state, `You play ${card.name} (${SUITS[card.suit].name} ${card.power}) to ${lane.name}.`);
  return { ok: true, events };
}

function applyKeyword(state, card, lane, events) {
  const p = state.player;
  switch (card.keyword) {
    case 'guard':
      p.shield += card.value;
      events.push({ type: 'shield', amount: card.value });
      break;
    case 'mend': {
      const healed = Math.min(card.value, p.maxHp - p.hp);
      p.hp += healed;
      events.push({ type: 'heal', amount: healed });
      break;
    }
    case 'draw':
      drawUpTo(state, p.hand.length + 1);
      events.push({ type: 'draw' });
      break;
    case 'ink':
      p.ink = Math.min(p.maxInk + 1, p.ink + 1);
      events.push({ type: 'ink' });
      break;
    case 'hex':
      for (const foe of lane.enemy) foe.weakened = (foe.weakened || 0) + card.value;
      if (state.intent && state.intent.laneId === lane.id) {
        state.intent.card.weakened = (state.intent.card.weakened || 0) + card.value;
      }
      events.push({ type: 'hex', laneId: lane.id });
      break;
    case 'pierce': {
      const dmg = card.value + (hasRelic(state, 'emberheart') ? 2 : 0);
      state.enemy.hp -= dmg;
      state.stats.damageDealt += dmg;
      events.push({ type: 'pierce', amount: dmg });
      pushLog(state, `${card.name} pierces for ${dmg} — the Undertow reels.`);
      break;
    }
    case 'anchor':
      lane.tide = Math.min(3, lane.tide + 1);
      events.push({ type: 'anchor', laneId: lane.id });
      break;
    default:
      break;
  }
  checkEnd(state);
}

/** Once per trick, throw a hand card away and draw a replacement. */
export function redrawCard(state, handIndex) {
  if (state.screen !== 'battle' || state.redrawUsed || state.pendingDraft) {
    return { ok: false, problem: 'Redraw already used this trick.' };
  }
  const [card] = state.player.hand.splice(handIndex, 1);
  if (!card) return { ok: false, problem: 'No such card.' };
  state.player.discard.push(card);
  state.redrawUsed = true;
  state.selected = null;
  drawUpTo(state, state.player.hand.length + 1);
  pushLog(state, `You discard ${card.name} and draw again.`);
  return { ok: true, events: [{ type: 'draw' }] };
}

/**
 * End the trick: the Undertow plays its telegraphed intent (plus a shadow
 * card on higher difficulties), then every lane resolves.
 */
export function endTurn(state) {
  if (state.screen !== 'battle' || state.pendingDraft) return { ok: false, events: [] };
  const events = [];
  const intentLane = state.lanes.find((l) => l.id === state.intent.laneId);
  if (intentLane.enemy.length < LANE_SLOTS) {
    intentLane.enemy.push(state.intent.card);
    pushLog(state, `The Undertow plays ${state.intent.card.name} to ${intentLane.name}, as foretold.`);
    events.push({ type: 'enemyPlay', laneId: intentLane.id });
  }
  if (state.intent.shadow) {
    const shadow = enemyCard(state.rng, state.round);
    shadow.bonus -= 1;
    const lane = [...state.lanes].sort(
      (a, b) => lanePower(state, a, 'enemy').total - lanePower(state, b, 'enemy').total,
    )[0];
    if (lane.enemy.length < LANE_SLOTS) {
      lane.enemy.push(shadow);
      pushLog(state, `A shadow card lands on ${lane.name}: ${shadow.name}.`);
      events.push({ type: 'enemyPlay', laneId: lane.id });
    }
  }
  state.enemy.handCount = 5;

  let lanesWonThisTrick = 0;
  for (const lane of state.lanes) {
    const p = lanePower(state, lane, 'player');
    const e = lanePower(state, lane, 'enemy');
    const diff = p.total - e.total;
    const cap = DIFFICULTIES[state.difficulty].damageCap;
    if (p.counterBonus > 0 && diff > 0) state.stats.counters += 1;
    if (diff > 0) {
      const dmg = dealDamage(state.enemy, Math.min(diff, cap));
      state.stats.damageDealt += dmg;
      const scored = Math.min(diff, 6) + lane.stake + (hasRelic(state, 'seal') ? 2 : 0);
      state.player.score += scored;
      state.stats.lanesWon += 1;
      lanesWonThisTrick += 1;
      lane.tide = Math.min(3, lane.tide + 1);
      lane.lastResult = { winner: 'player', diff, dmg, scored };
      pushLog(state, `${lane.name}: ${p.total}–${e.total}. You take it, +${scored} pts, ${dmg} damage.`);
      events.push({ type: 'laneWin', laneId: lane.id, diff, dmg });
    } else if (diff < 0) {
      const dmg = dealDamage(state.player, Math.min(-diff, cap));
      state.stats.damageTaken += dmg;
      const scored = Math.min(-diff, 6) + lane.stake;
      state.enemy.score += scored;
      state.stats.lanesLost += 1;
      lane.tide = Math.max(-3, lane.tide - 1);
      lane.lastResult = { winner: 'enemy', diff, dmg, scored };
      pushLog(state, `${lane.name}: ${p.total}–${e.total}. The Undertow takes it, ${dmg} damage to you.`);
      events.push({ type: 'laneLoss', laneId: lane.id, diff, dmg });
    } else {
      state.stats.lanesTied += 1;
      const scored = hasRelic(state, 'tideanchor') ? 3 : 1;
      state.player.score += scored;
      state.enemy.score += 1;
      state.player.shield += 2;
      state.enemy.shield += 2;
      lane.lastResult = { winner: 'tie', diff: 0, dmg: 0, scored };
      pushLog(state, `${lane.name}: ${p.total}–${e.total}. Dead level — both sides brace.`);
      events.push({ type: 'laneTie', laneId: lane.id });
    }
    state.player.discard.push(...lane.player);
    lane.player = [];
    lane.enemy = [];
    if (!hasRelic(state, 'tideanchor') && lane.tide !== 0 && state.round % 2 === 0) {
      lane.tide += lane.tide > 0 ? -1 : 1; // tide drifts back toward level
    }
  }

  if (lanesWonThisTrick === 3) {
    state.stats.perfectTricks += 1;
    state.player.score += 5;
    pushLog(state, 'A perfect trick — all three lanes. +5 pts.');
    events.push({ type: 'perfect' });
  }
  state.streak = lanesWonThisTrick >= 2 ? state.streak + 1 : 0;
  state.combo = 0;

  if (checkEnd(state)) return { ok: true, events };

  if (state.round >= state.maxRounds) {
    finishByScore(state);
    return { ok: true, events };
  }

  // Relic draft after tricks 3 and 6: a real build decision mid-duel.
  if (state.round === 3 || state.round === 6) {
    const pool = RELICS.filter((r) => !state.relics.includes(r.id));
    const picks = shuffle(state, pool).slice(0, 3).map((r) => r.id);
    state.pendingDraft = picks;
    state.round += 1;
    events.push({ type: 'draft' });
    return { ok: true, events };
  }

  state.round += 1;
  beginRound(state);
  return { ok: true, events };
}

function dealDamage(side, amount) {
  const blocked = Math.min(side.shield, amount);
  side.shield -= blocked;
  const dealt = amount - blocked;
  side.hp -= dealt;
  return dealt;
}

export function chooseRelic(state, relicId) {
  if (!state.pendingDraft || !state.pendingDraft.includes(relicId)) {
    return { ok: false };
  }
  state.relics.push(relicId);
  state.pendingDraft = null;
  pushLog(state, `You claim a relic: ${RELICS.find((r) => r.id === relicId).name}.`);
  beginRound(state);
  return { ok: true, events: [{ type: 'relic', text: relicId }] };
}

export function checkEnd(state) {
  if (state.screen !== 'battle') return true;
  if (state.enemy.hp <= 0) {
    state.screen = 'win';
    state.endReason = 'The Undertow\u2019s ledger slams shut. Every drowned debt is paid.';
    return true;
  }
  if (state.player.hp <= 0) {
    state.screen = 'loss';
    state.endReason = 'The water closes over the last page. The Undertow collects.';
    return true;
  }
  return false;
}

export function finishByScore(state) {
  const p = state.player;
  const e = state.enemy;
  if (p.score > e.score || (p.score === e.score && p.hp >= e.hp)) {
    state.screen = 'win';
    state.endReason = `Nine tricks done: ${p.score}–${e.score}. The ledger balances in your favour.`;
  } else {
    state.screen = 'loss';
    state.endReason = `Nine tricks done: ${p.score}–${e.score}. The Undertow keeps the difference.`;
  }
}

export function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

/** A compact one-line summary used by the HUD and the end screens. */
export function scoreLine(state) {
  return `YOU ${state.player.score} — ${state.enemy.score} UNDERTOW · Trick ${Math.min(state.round, 9)}/9`;
}

export { makeCard };
