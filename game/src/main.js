// TIDELEDGER entry point: wires the engine to mouse, keyboard, sound and
// effects. All rules live in engine.js; this file only routes input.

import {
  createGame, startDuel, playCard, endTurn, redrawCard, chooseRelic, canPlay,
} from './engine.js';
import { renderApp } from './render.js';
import { sfx, isMuted, setMuted, startAmbient, stopAmbient } from './audio.js';
import { floatNumber, laneFx, celebrate } from './fx.js';
import { shotState } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || (Date.now() % 1000000000);

let state = shot ? shotState(shot) : createGame(seed);
const ui = { codexOpen: false, muted: isMuted(), message: '', shake: false, showResults: Boolean(shot) };

const app = document.getElementById('app');
const status = document.getElementById('status');

function render() {
  app.innerHTML = renderApp(state, ui);
  status.textContent = state.screen === 'battle'
    ? `Trick ${state.round} of 9. You ${state.player.score}, Undertow ${state.enemy.score}. `
      + `Your life ${state.player.hp}, its life ${state.enemy.hp}. ${ui.message || state.message}`
    : state.screen === 'title'
      ? 'Tideledger title screen. Press Enter to start the duel.'
      : `${state.screen === 'win' ? 'You win.' : 'Defeat.'} ${state.endReason}`;
}

function say(message) {
  ui.message = message;
}

function playEvents(events) {
  for (const ev of events || []) {
    switch (ev.type) {
      case 'play': sfx.play(); break;
      case 'combo': sfx.combo(ev.combo); floatNumber(`COMBO ×${ev.combo}`, '#facc15', 0.82, 0.52); break;
      case 'shield': sfx.shield(); floatNumber(`🛡 +${ev.amount}`, '#93c5fd', 0.14, 0.78); break;
      case 'heal': if (ev.amount) { sfx.heal(); floatNumber(`♥ +${ev.amount}`, '#4ade80', 0.14, 0.78); } break;
      case 'draw': sfx.draw(); break;
      case 'ink': floatNumber('INK +1', '#22d3ee', 0.14, 0.84); break;
      case 'hex': sfx.hex(); laneFx(ev.laneId, 'HEX −2', '#c4b5fd'); break;
      case 'pierce': sfx.pierce(); floatNumber(`PIERCE −${ev.amount}♥`, '#fb923c', 0.14, 0.3); break;
      case 'anchor': laneFx(ev.laneId, 'TIDE +1', '#22d3ee'); break;
      case 'relic': sfx.relic(); break;
      case 'enemyPlay': sfx.enemyPlay(); break;
      case 'laneWin': sfx.laneWin(); laneFx(ev.laneId, `+${ev.diff} · −${ev.dmg}♥ foe`, '#4ade80'); break;
      case 'laneLoss':
        sfx.laneLoss(); laneFx(ev.laneId, `−${ev.dmg}♥ you`, '#fb7185');
        ui.shake = true; setTimeout(() => { ui.shake = false; render(); }, 460);
        break;
      case 'laneTie': sfx.laneTie(); laneFx(ev.laneId, 'TIED', '#e2e8f0'); break;
      case 'perfect': sfx.perfect(); floatNumber('PERFECT TRICK +5', '#facc15', 0.5, 0.34); celebrate(); break;
      case 'draft': sfx.draft(); break;
      default: break;
    }
  }
}

function afterAction(events) {
  playEvents(events);
  if (state.screen === 'win') { sfx.win(); celebrate(); stopAmbient(); }
  if (state.screen === 'loss') { sfx.loss(); sfx.bell(); stopAmbient(); }
  render();
}

function start() {
  const difficulty = state.difficulty;
  state = createGame((Date.now() % 1000000000) + 1);
  startDuel(state, difficulty);
  ui.message = '';
  ui.showResults = false;
  sfx.bell();
  startAmbient();
  render();
}

function tryPlay(handIndex, laneId) {
  const problem = canPlay(state, handIndex, laneId);
  if (problem) {
    sfx.error();
    say(problem);
    render();
    return;
  }
  const result = playCard(state, handIndex, laneId);
  say(result.ok ? 'Card played. Play another, redraw, or end the trick (SPACE).' : result.problem);
  afterAction(result.events);
}

function doEndTurn() {
  if (state.screen !== 'battle' || state.pendingDraft) return;
  ui.showResults = true;
  const result = endTurn(state);
  say(state.pendingDraft
    ? 'The lanes settle. Claim a relic to continue.'
    : state.screen === 'battle'
      ? `Trick ${state.round} — read the new intent before you spend ink.`
      : '');
  afterAction(result.events);
  setTimeout(() => { ui.showResults = false; if (state.screen === 'battle') render(); }, 2600);
}

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'start') start();
  else if (action === 'title') { state = createGame(seed); ui.message = ''; render(); }
  else if (action === 'difficulty') { state.difficulty = el.dataset.diff; sfx.select(); render(); }
  else if (action === 'open-codex') { ui.codexOpen = true; sfx.select(); render(); }
  else if (action === 'close-codex') {
    if (event.target === el || el.tagName === 'BUTTON') { ui.codexOpen = false; render(); }
  } else if (action === 'mute') {
    ui.muted = setMuted(!ui.muted);
    if (!ui.muted && state.screen === 'battle') startAmbient();
    render();
  } else if (action === 'card') {
    const index = Number(el.dataset.index);
    state.selected = state.selected === index ? null : index;
    sfx.select();
    const card = state.player.hand[index];
    say(state.selected == null
      ? 'Card deselected.'
      : `${card.name} selected — click a lane, or press Q / W / E.`);
    render();
  } else if (action === 'lane') {
    if (state.selected == null) {
      say('Select a hand card first (click it, or press 1–6), then choose its lane.');
      sfx.error();
      render();
    } else {
      tryPlay(state.selected, el.dataset.lane);
    }
  } else if (action === 'end-turn') doEndTurn();
  else if (action === 'redraw') {
    if (state.selected == null) { say('Select the card to redraw first.'); render(); return; }
    const result = redrawCard(state, state.selected);
    say(result.ok ? 'Redrawn. The new card might be the counter you needed.' : result.problem);
    afterAction(result.events);
  } else if (action === 'draft') {
    const result = chooseRelic(state, el.dataset.relic);
    say(`Relic claimed. Trick ${state.round} — read the intent.`);
    afterAction(result.events);
  }
});

app.addEventListener('contextmenu', (event) => {
  const el = event.target.closest('[data-action="card"]');
  if (!el || state.screen !== 'battle') return;
  event.preventDefault();
  const result = redrawCard(state, Number(el.dataset.index));
  say(result.ok ? 'Redrawn by right-click.' : result.problem);
  if (!result.ok) sfx.error();
  afterAction(result.events);
});

const LANE_KEYS = { q: 'harbour', w: 'reef', e: 'lighthouse' };

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { ui.codexOpen = !ui.codexOpen; render(); return; }
  if (key === 'm') {
    ui.muted = setMuted(!ui.muted);
    if (!ui.muted && state.screen === 'battle') startAmbient();
    render();
    return;
  }
  if (ui.codexOpen) {
    if (key === 'escape' || key === 'enter') { ui.codexOpen = false; render(); }
    return;
  }
  if (state.screen === 'title' || state.screen === 'win' || state.screen === 'loss') {
    if (key === 'enter' || key === ' ') { event.preventDefault(); start(); }
    return;
  }
  if (state.pendingDraft) {
    const n = Number(key);
    if (n >= 1 && n <= 3) {
      const result = chooseRelic(state, state.pendingDraft[n - 1]);
      say(`Relic claimed. Trick ${state.round}.`);
      afterAction(result.events);
    }
    return;
  }
  if (key === ' ') { event.preventDefault(); doEndTurn(); return; }
  if (LANE_KEYS[key]) {
    if (state.selected == null) { say('Select a card first (1–6).'); sfx.error(); render(); return; }
    tryPlay(state.selected, LANE_KEYS[key]);
    return;
  }
  const n = Number(key);
  if (n >= 1 && n <= state.player.hand.length) {
    state.selected = state.selected === n - 1 ? null : n - 1;
    sfx.select();
    render();
  }
});

render();
