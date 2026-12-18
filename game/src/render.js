// TIDELEDGER renderer: builds each screen as HTML from engine state.
// The cover frame is a mid-duel table — opponent, intent, three lanes,
// hand, ink, relics, combo, log and score all visible at once.

import { SUITS, SUIT_ORDER, KEYWORDS, DIFFICULTIES, relicDef, counterSuit } from './cards.js';
import { lanePower, intentText, scoreLine, handSize } from './engine.js';
import { emblemSvg, pips, undertowPortrait, harbourStrip, endEmblem } from './art.js';
import { CODEX_SECTIONS, TITLE_FEATURES, AUDITOR_QUOTES, WIN_LINES, LOSS_LINES } from './codex.js';

export const GAME_TITLE = 'TIDELEDGER';
export const GAME_SUBTITLE =
  'Counter the Undertow across 3 lanes — 36 cards · 4 suits · 9 tricks · 6 relics · 24 life';

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

export function renderApp(state, ui) {
  if (state.screen === 'title') return renderTitle(state, ui) + maybeCodex(ui);
  if (state.screen === 'win' || state.screen === 'loss') return renderEnd(state, ui) + maybeCodex(ui);
  return renderBattle(state, ui) + maybeCodex(ui) + maybeDraft(state);
}

function maybeCodex(ui) {
  if (!ui.codexOpen) return '';
  const sections = CODEX_SECTIONS.map((s) => `
    <section class="codex-section"><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></section>`).join('');
  return `
  <div class="overlay" data-action="close-codex">
    <div class="codex" role="dialog" aria-label="Harbour codex">
      <div class="codex-head"><h2>⚓ THE HARBOUR CODEX</h2>
      <button class="btn small" data-action="close-codex">CLOSE ✕</button></div>
      <div class="codex-grid">${sections}</div>
    </div>
  </div>`;
}

function maybeDraft(state) {
  if (!state.pendingDraft) return '';
  const picks = state.pendingDraft.map((id) => {
    const r = relicDef(id);
    return `
    <button class="draft-card" data-action="draft" data-relic="${id}">
      <span class="draft-icon">${r.icon}</span>
      <span class="draft-name">${esc(r.name)}</span>
      <span class="draft-text">${esc(r.text)}</span>
      <span class="draft-flavour">${esc(r.flavour)}</span>
    </button>`;
  }).join('');
  return `
  <div class="overlay draft-overlay">
    <div class="draft" role="dialog" aria-label="Choose a relic">
      <h2>✧ CLAIM A RELIC ✧</h2>
      <p class="draft-sub">Trick ${state.round - 1} settled. Choose 1 of 3 — it stays for the rest of the duel.</p>
      <div class="draft-row">${picks}</div>
    </div>
  </div>`;
}

// ---------------------------------------------------------------- title ---
export function renderTitle(state, ui) {
  const features = TITLE_FEATURES.map((f) => `
    <div class="feature"><span class="feature-icon">${f.icon}</span>
      <h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('');
  const diffs = Object.values(DIFFICULTIES).map((d) => `
    <button class="diff ${state.difficulty === d.id ? 'on' : ''}" data-action="difficulty" data-diff="${d.id}">
      <strong>${d.name}</strong><span>${d.enemyHp} life · cap ${d.damageCap}</span>
    </button>`).join('');
  const fan = ['t06', 'e06', 'g06', 's06'].map((id, i) => {
    const card = { t06: ['Ninth Wave', 'tide', 8, 3], e06: ['Ashen Verdict', 'ember', 9, 3], g06: ['Tempest Clause', 'gale', 8, 3], s06: ['The Long Pier', 'stone', 8, 3] }[id];
    const suit = SUITS[card[1]];
    return `<div class="fan-card" style="--rot:${(i - 1.5) * 9}deg;--suit:${suit.colour};--deep:${suit.deep}">
      <span class="fan-cost">${card[3]}</span><span class="fan-glyph">${suit.glyph}</span>
      <span class="fan-power">${card[2]}</span><span class="fan-name">${card[0]}</span></div>`;
  }).join('');
  return `
  <main class="screen title-screen">
    <div class="title-left">
      <p class="kicker">A CARD DUEL IN NINE TRICKS · FOR ONE AUDITOR</p>
      <h1 class="game-title">TIDE<span>LEDGER</span></h1>
      <p class="subtitle">${esc(GAME_SUBTITLE)}</p>
      <p class="title-story">The Undertow audits the drowned: every lost ship, every unpaid
      name. Tonight it opens <em>your</em> page. Read its telegraphed card, counter its
      suit, take the three lanes — and balance the ledger before the ninth trick.</p>
      <div class="feature-row">${features}</div>
      <div class="title-actions">
        <button class="btn primary big" data-action="start">⚓ START THE DUEL</button>
        <button class="btn big" data-action="open-codex">CODEX (H)</button>
        <button class="btn big" data-action="mute">${ui.muted ? 'SOUND OFF' : 'SOUND ON'}</button>
      </div>
      <div class="diff-row"><span class="diff-label">DIFFICULTY</span>${diffs}</div>
      <p class="keys-hint">Mouse or keys: 1–6 select · Q/W/E play to a lane · SPACE end trick · H codex</p>
    </div>
    <div class="title-right">
      <div class="title-portrait">${undertowPortrait('calm')}
        <p class="portrait-name">THE UNDERTOW</p>
        <p class="portrait-title">Auditor of Drowned Debts</p>
        <p class="portrait-quote">${esc(AUDITOR_QUOTES[0])}</p>
      </div>
      <div class="card-fan">${fan}</div>
      <div class="cycle-strip">${cycleHtml()}</div>
    </div>
    ${harbourStrip()}
  </main>`;
}

function cycleHtml() {
  const parts = SUIT_ORDER.map((id) => {
    const s = SUITS[id];
    return `<span class="cycle-suit" style="--suit:${s.colour}"><b>${s.glyph}</b> ${s.name}</span>`;
  });
  return `<span class="cycle-label">COUNTERS</span> ${parts.join('<span class="cycle-arrow">▸</span>')} <span class="cycle-arrow">▸</span> <span class="cycle-suit" style="--suit:${SUITS.tide.colour}"><b>${SUITS.tide.glyph}</b> Tide</span>`;
}

// --------------------------------------------------------------- battle ---
export function renderBattle(state, ui) {
  return `
  <main class="screen battle-screen ${ui.shake ? 'shake' : ''}">
    ${topBar(state, ui)}
    <div class="table">
      <aside class="col col-left">
        ${enemyPanel(state)}
        ${intentPanel(state)}
        <div class="panel cycle-panel">${cycleHtml()}
          <p class="cycle-note">Strongest card counters theirs = <b>+3</b> lane power.</p></div>
      </aside>
      <section class="col col-centre">
        ${enemyHand(state)}
        <div class="lanes">${state.lanes.map((lane) => laneHtml(state, lane, ui)).join('')}</div>
        <p class="message-line">${esc(ui.message || state.message)}</p>
      </section>
      <aside class="col col-right">
        ${relicPanel(state)}
        ${comboPanel(state)}
        ${deckPanel(state)}
        ${logPanel(state)}
      </aside>
    </div>
    ${playerBar(state, ui)}
  </main>`;
}

function topBar(state, ui) {
  const pipsHtml = Array.from({ length: 9 }, (_, i) => {
    const n = i + 1;
    const cls = n < state.round ? 'done' : n === state.round ? 'now' : '';
    const draft = n === 3 || n === 6 ? ' draft-mark' : '';
    return `<span class="trick-pip ${cls}${draft}" title="Trick ${n}${draft ? ' — relic draft after' : ''}">${n}</span>`;
  }).join('');
  const w = state.weather;
  const wColour = w.suit ? SUITS[w.suit].colour : '#e2e8f0';
  return `
  <header class="topbar">
    <div class="brand"><span class="brand-anchor">⚓</span> TIDELEDGER
      <span class="brand-sub">3 lanes · 36 cards · 9 tricks</span></div>
    <div class="trick-track"><span class="track-label">TRICK</span>${pipsHtml}
      <span class="track-note">✧ = relic draft</span></div>
    <div class="weather-chip" style="--suit:${wColour}">
      <span class="weather-icon">${w.icon}</span>
      <span><b>${w.name}</b><small>${esc(w.text)}</small></span>
    </div>
    <div class="score-chip"><span class="score-you">YOU ${state.player.score}</span>
      <span class="score-vs">—</span><span class="score-foe">${state.enemy.score} UNDERTOW</span></div>
    <div class="top-actions">
      <button class="btn small" data-action="open-codex">CODEX</button>
      <button class="btn small" data-action="mute">${ui.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

function hpBar(side, cls) {
  const pct = Math.max(0, Math.min(100, (side.hp / side.maxHp) * 100));
  return `<div class="hpbar ${cls}"><span class="hp-fill" style="width:${pct}%"></span>
    <span class="hp-text">♥ ${side.hp} / ${side.maxHp}${side.shield ? ` &nbsp;🛡 ${side.shield}` : ''}</span></div>`;
}

function enemyPanel(state) {
  const e = state.enemy;
  const mood = e.hp <= e.maxHp / 3 ? 'hurt' : 'calm';
  return `
  <div class="panel enemy-panel">
    <div class="enemy-portrait">${undertowPortrait(mood)}</div>
    <div class="enemy-meta">
      <h2>${e.name}</h2><p>${esc(e.title)}</p>
      ${hpBar(e, 'foe')}
      <p class="enemy-score">SCORE <b>${e.score}</b> · SHIELD <b>${e.shield}</b></p>
    </div>
  </div>`;
}

function intentPanel(state) {
  if (!state.intent) return '<div class="panel intent-panel"></div>';
  const card = state.intent.card;
  const lane = state.lanes.find((l) => l.id === state.intent.laneId);
  const counter = SUITS[counterSuit(card.suit)];
  return `
  <div class="panel intent-panel">
    <h3>◎ INTENT — IT WILL PLAY</h3>
    <div class="intent-row">
      ${miniCard(card, 'foe intent-card')}
      <div class="intent-meta">
        <p class="intent-lane">to <b>${lane.name}</b>${state.intent.shadow ? ' <span class="shadow-tag">+ SHADOW CARD</span>' : ''}</p>
        <p class="intent-counter">Counter with <b style="color:${counter.colour}">${counter.glyph} ${counter.name}</b> for +3</p>
      </div>
    </div>
  </div>`;
}

function enemyHand(state) {
  const backs = Array.from({ length: state.enemy.handCount }, (_, i) =>
    `<span class="card-back" style="--i:${i}">⚓</span>`).join('');
  return `<div class="enemy-hand"><span class="hand-label">UNDERTOW'S HAND</span>${backs}
    <span class="hand-label dim">intent shown left ◎</span></div>`;
}

function laneHtml(state, lane, ui) {
  const p = lanePower(state, lane, 'player');
  const e = lanePower(state, lane, 'enemy');
  const home = SUITS[lane.homeSuit];
  const selectedCard = state.selected != null ? state.player.hand[state.selected] : null;
  const canDrop = selectedCard && selectedCard.cost <= state.player.ink && lane.player.length < 3;
  const winning = p.total > e.total ? 'winning' : p.total < e.total ? 'losing' : 'level';
  const tideMarks = [-3, -2, -1, 0, 1, 2, 3].map((n) => {
    const on = n === lane.tide;
    const cls = n > 0 ? 'tide-you' : n < 0 ? 'tide-foe' : 'tide-zero';
    return `<span class="tide-mark ${cls} ${on ? 'on' : ''}">${n === 0 ? '0' : Math.abs(n)}</span>`;
  }).join('');
  const breakdown = (b, side) => {
    const bits = [`${b.base}`];
    if (b.weatherBonus) bits.push(`wx${b.weatherBonus}`);
    if (b.homeBonus) bits.push(`home${b.homeBonus}`);
    if (b.counterBonus) bits.push(`CTR+${b.counterBonus}`);
    if (b.tideBonus) bits.push(`tide${b.tideBonus}`);
    return `<span class="breakdown ${side}">${bits.join('+')}</span>`;
  };
  const result = lane.lastResult && ui.showResults
    ? `<span class="lane-result ${lane.lastResult.winner}">${
        lane.lastResult.winner === 'player' ? `WON +${lane.lastResult.scored}`
        : lane.lastResult.winner === 'enemy' ? `LOST −${lane.lastResult.dmg}♥` : 'TIED'}</span>`
    : '';
  return `
  <article class="lane ${winning} ${canDrop ? 'droppable' : ''}" data-action="lane" data-lane="${lane.id}"
    title="${esc(lane.flavour)}">
    <header class="lane-head">
      <span class="lane-icon">${lane.icon}</span>
      <span class="lane-name">${lane.name}</span>
      <span class="lane-stake">STAKE ${lane.stake}</span>
      <span class="lane-home" style="color:${home.colour}" title="${home.name} cards are at home here (+1)">${home.glyph} home</span>
      ${result}
    </header>
    <div class="lane-side foe-side">
      ${lane.enemy.length ? lane.enemy.map((c) => miniCard(c, 'foe')).join('') : '<span class="empty-slot">— no card yet —</span>'}
    </div>
    <div class="lane-vs">
      <span class="power foe-power">${e.total}</span>${breakdown(e, 'foe')}
      <span class="vs-badge">${p.total === e.total ? '=' : p.total > e.total ? '▲' : '▼'}</span>
      ${breakdown(p, 'you')}<span class="power you-power">${p.total}</span>
    </div>
    <div class="power-bar"><span class="power-fill-foe" style="width:${powerPct(e.total, p.total)}%"></span>
      <span class="power-fill-you" style="width:${powerPct(p.total, e.total)}%"></span></div>
    <div class="lane-side you-side">
      ${lane.player.length ? lane.player.map((c) => miniCard(c, 'you')).join('')
        : `<span class="empty-slot">${canDrop ? '▶ play here (click / key)' : '— your cards land here —'}</span>`}
    </div>
    <footer class="lane-foot"><span class="tide-label">TIDE</span>${tideMarks}
      <span class="tide-note">${lane.tide > 0 ? `+${lane.tide} you` : lane.tide < 0 ? `+${-lane.tide} foe` : 'level'}</span></footer>
  </article>`;
}

function powerPct(mine, theirs) {
  const total = mine + theirs;
  if (total === 0) return 50;
  return Math.round((mine / total) * 100);
}

export function miniCard(card, cls = '') {
  const suit = SUITS[card.suit];
  const shown = Math.max(0, card.power + (card.bonus || 0) - (card.weakened || 0));
  const bonusTag = card.bonus ? `<span class="bonus-tag">+${card.bonus}</span>` : '';
  const weakTag = card.weakened ? `<span class="weak-tag">−${card.weakened} HEX</span>` : '';
  return `
  <div class="mini-card ${cls}" style="--suit:${suit.colour};--deep:${suit.deep}" title="${esc(card.name)} — ${esc(card.flavour)}">
    <span class="mini-top"><b class="mini-power">${shown}</b><span class="mini-glyph">${suit.glyph}</span></span>
    ${emblemSvg(card.art, suit.colour)}
    <span class="mini-name">${esc(card.name)}</span>
    <span class="mini-suit">${suit.name.toUpperCase()} · ${KEYWORDS[card.keyword].name}</span>
    ${bonusTag}${weakTag}
  </div>`;
}

function relicPanel(state) {
  const slots = [0, 1, 2].map((i) => {
    const id = state.relics[i];
    if (!id) return `<div class="relic-slot empty"><span class="relic-icon">✧</span>
      <span class="relic-name">Relic draft</span><span class="relic-text">after trick ${i === 1 ? 3 : 6}</span></div>`;
    const r = relicDef(id);
    return `<div class="relic-slot" title="${esc(r.flavour)}"><span class="relic-icon">${r.icon}</span>
      <span class="relic-name">${esc(r.name)}</span><span class="relic-text">${esc(r.text)}</span></div>`;
  }).join('');
  return `<div class="panel relic-panel"><h3>✧ RELICS ${state.relics.length}/3</h3>${slots}</div>`;
}

function comboPanel(state) {
  const flames = '🔥'.repeat(Math.min(5, state.combo)) || '·';
  return `
  <div class="panel combo-panel">
    <h3>COMBO <span class="combo-x">×${state.combo}</span></h3>
    <p class="combo-flames">${flames}</p>
    <p class="combo-note">Chain matching or countering suits. Best ×${state.bestCombo} ·
    streak ${state.streak} · counters landed ${state.stats.counters}</p>
  </div>`;
}

function deckPanel(state) {
  const p = state.player;
  return `
  <div class="panel deck-panel">
    <div class="deck-counts">
      <span class="deck-pile">🂠 DECK <b>${p.deck.length}</b></span>
      <span class="deck-pile">♻ DISCARD <b>${p.discard.length}</b></span>
      <span class="deck-pile">✋ HAND <b>${p.hand.length}/${handSize(state)}</b></span>
    </div>
    <p class="deck-note">Lanes won ${state.stats.lanesWon} · lost ${state.stats.lanesLost} ·
    tied ${state.stats.lanesTied} · perfect tricks ${state.stats.perfectTricks}</p>
  </div>`;
}

function logPanel(state) {
  const lines = state.log.slice(-3).map((l) => `<li>${esc(l)}</li>`).join('');
  return `<div class="panel log-panel"><h3>📖 LEDGER LOG</h3><ul>${lines}</ul></div>`;
}

function playerBar(state, ui) {
  const p = state.player;
  const orbs = Array.from({ length: Math.max(p.maxInk, p.ink) }, (_, i) =>
    `<span class="ink-orb ${i < p.ink ? 'full' : 'spent'}">●</span>`).join('');
  const hand = p.hand.map((card, i) => handCard(state, card, i)).join('');
  const selected = state.selected != null ? p.hand[state.selected] : null;
  return `
  <footer class="player-bar">
    <div class="player-hud">
      <h2>YOU <span class="hud-title">Auditor of the Living</span></h2>
      ${hpBar(p, 'you')}
      <p class="hud-score">SCORE <b>${p.score}</b> · SHIELD <b>${p.shield}</b></p>
      <p class="ink-row"><span class="ink-label">INK</span>${orbs}<b>${p.ink}/${p.maxInk}</b></p>
      <p class="hud-hint">${selected
        ? `Selected <b>${esc(selected.name)}</b> — click a lane or press Q / W / E.`
        : 'Click a card (or 1–6), then a lane. Right-click redraws.'}</p>
    </div>
    <div class="hand">${hand || '<p class="empty-hand">Hand empty — end the trick.</p>'}</div>
    <div class="player-actions">
      <button class="btn primary end-turn" data-action="end-turn">END TRICK ▶<small>SPACE · lanes resolve</small></button>
      <button class="btn" data-action="redraw" ${state.redrawUsed || state.selected == null ? 'disabled' : ''}>
        REDRAW<small>${state.redrawUsed ? 'used this trick' : 'selected card · 1/trick'}</small></button>
      <p class="score-line">${esc(scoreLine(state))}</p>
    </div>
  </footer>`;
}

export function handCard(state, card, index) {
  const suit = SUITS[card.suit];
  const kw = KEYWORDS[card.keyword];
  const affordable = card.cost <= state.player.ink;
  const selected = state.selected === index;
  const countering = state.intent && SUITS[card.suit].beats === state.intent.card.suit;
  return `
  <button class="hand-card ${selected ? 'selected' : ''} ${affordable ? '' : 'unaffordable'} ${countering ? 'countering' : ''}"
    style="--suit:${suit.colour};--deep:${suit.deep};--i:${index}"
    data-action="card" data-index="${index}"
    aria-label="${esc(card.name)}, ${suit.name}, power ${card.power}, cost ${card.cost} ink, ${kw.name}">
    <span class="card-top"><span class="card-cost" title="Ink cost">${card.cost}</span>
      <span class="card-name">${esc(card.name)}</span>
      <span class="card-key">${index + 1}</span></span>
    <span class="card-art">${emblemSvg(card.art, suit.colour)}
      <span class="card-power">${card.power}</span></span>
    <span class="card-suit">${suit.glyph} ${suit.name.toUpperCase()} ${pips(suit.glyph, card.power, suit.colour)}</span>
    <span class="card-keyword"><b>${kw.name}${card.value ? ` ${card.value}` : ''}</b> — ${esc(kw.text)}</span>
    <span class="card-flavour">${esc(card.flavour)}</span>
    ${countering ? '<span class="counter-tag">COUNTERS INTENT +3</span>' : ''}
    ${affordable ? '' : '<span class="cost-tag">NEEDS INK</span>'}
  </button>`;
}

// ------------------------------------------------------------------ end ---
export function renderEnd(state, ui) {
  const won = state.screen === 'win';
  const s = state.stats;
  const line = won ? WIN_LINES[state.round % WIN_LINES.length] : LOSS_LINES[state.round % LOSS_LINES.length];
  const rows = [
    ['Final score', `${state.player.score} — ${state.enemy.score}`],
    ['Life remaining', `♥ ${Math.max(0, state.player.hp)} vs ♥ ${Math.max(0, state.enemy.hp)}`],
    ['Tricks played', `${Math.min(state.round, 9)} / 9 · ${DIFFICULTIES[state.difficulty].name}`],
    ['Lanes won / lost / tied', `${s.lanesWon} / ${s.lanesLost} / ${s.lanesTied}`],
    ['Damage dealt / taken', `${s.damageDealt} / ${s.damageTaken}`],
    ['Counters landed', `${s.counters}`],
    ['Best combo', `×${state.bestCombo}`],
    ['Perfect tricks', `${s.perfectTricks}`],
    ['Cards played', `${s.played}`],
    ['Relics claimed', state.relics.map((id) => relicDef(id).name).join(', ')],
  ].map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('');
  return `
  <main class="screen end-screen ${won ? 'won' : 'lost'}">
    <div class="end-card">
      ${endEmblem(won)}
      <p class="kicker">${won ? 'THE LEDGER BALANCES' : 'THE UNDERTOW COLLECTS'}</p>
      <h1 class="end-title">${won ? 'YOU WIN' : 'DEFEAT'}</h1>
      <p class="end-reason">${esc(state.endReason)}</p>
      <p class="end-line">${esc(line)}</p>
      <table class="end-stats">${rows}</table>
      <div class="title-actions centred">
        <button class="btn primary big" data-action="start">⚓ DUEL AGAIN (ENTER)</button>
        <button class="btn big" data-action="title">TITLE</button>
        <button class="btn big" data-action="open-codex">CODEX</button>
      </div>
      <p class="keys-hint">${esc(GAME_SUBTITLE)}</p>
    </div>
    ${harbourStrip()}
  </main>`;
}
