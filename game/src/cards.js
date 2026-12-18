// TIDELEDGER card catalogue: four suits in a counter cycle, three lanes,
// rotating weather and six draftable relics. Every card is an original
// harbour-ledger invention; no commercial game's names or art are used.

export const SUITS = {
  tide: {
    id: 'tide', name: 'Tide', glyph: '≈', beats: 'ember', beatenBy: 'stone',
    colour: '#22d3ee', deep: '#0e7490', motto: 'Drowns the flame',
    blurb: 'Tide cards flood a lane. They counter Ember and feed on Flood weather.',
  },
  ember: {
    id: 'ember', name: 'Ember', glyph: '▲', beats: 'gale', beatenBy: 'tide',
    colour: '#fb923c', deep: '#c2410c', motto: 'Burns the wind',
    blurb: 'Ember cards hit hard and early. They counter Gale and love Emberwind.',
  },
  gale: {
    id: 'gale', name: 'Gale', glyph: '≋', beats: 'stone', beatenBy: 'ember',
    colour: '#a78bfa', deep: '#6d28d9', motto: 'Splits the stone',
    blurb: 'Gale cards are cheap, slippery and combo-friendly. They counter Stone.',
  },
  stone: {
    id: 'stone', name: 'Stone', glyph: '◆', beats: 'tide', beatenBy: 'gale',
    colour: '#facc15', deep: '#a16207', motto: 'Dams the tide',
    blurb: 'Stone cards guard, mend and hold lanes. They counter Tide.',
  },
};

export const SUIT_ORDER = ['tide', 'ember', 'gale', 'stone'];

export const LANES = [
  {
    id: 'harbour', name: 'HARBOUR', icon: '⚓', homeSuit: 'tide', stake: 3,
    flavour: 'Cranes, rope and black water. Tide cards are at home here (+1).',
  },
  {
    id: 'reef', name: 'THE REEF', icon: '✦', homeSuit: 'ember', stake: 4,
    flavour: 'Wreck-light burns on the rocks. Ember cards are at home here (+1).',
  },
  {
    id: 'lighthouse', name: 'LIGHTHOUSE', icon: '☀', homeSuit: 'gale', stake: 2,
    flavour: 'The lamp turns through sea-mist. Gale cards are at home here (+1).',
  },
];

export const WEATHERS = [
  { id: 'flood', name: 'FLOOD TIDE', suit: 'tide', icon: '≈', text: 'Tide cards +2 power this trick' },
  { id: 'emberwind', name: 'EMBERWIND', suit: 'ember', icon: '▲', text: 'Ember cards +2 power this trick' },
  { id: 'crosswind', name: 'CROSSWIND', suit: 'gale', icon: '≋', text: 'Gale cards +2 power this trick' },
  { id: 'stillstone', name: 'STILL STONE', suit: 'stone', icon: '◆', text: 'Stone cards +2 power this trick' },
  { id: 'glasscalm', name: 'GLASS CALM', suit: null, icon: '○', text: 'No weather bonus — counters decide' },
];

export const KEYWORDS = {
  surge: { name: 'SURGE', text: '+3 power if this lane already holds your card' },
  guard: { name: 'GUARD', text: 'Gain shield equal to the number shown' },
  mend: { name: 'MEND', text: 'Restore life equal to the number shown' },
  draw: { name: 'DRAW', text: 'Draw a card when played' },
  ink: { name: 'INK', text: 'Refund 1 ink when played' },
  hex: { name: 'HEX', text: 'Enemy cards in this lane lose 2 power' },
  echo: { name: 'ECHO', text: '+1 power for each combo step' },
  pierce: { name: 'PIERCE', text: 'Deal 2 damage at once, ignoring shield' },
  anchor: { name: 'ANCHOR', text: 'Shift this lane\u2019s tide 1 toward you' },
  plain: { name: 'STEADY', text: 'No trick — honest power, honestly priced' },
};

// 36 cards: 9 per suit. cost = ink, power = lane strength before bonuses,
// value = the keyword's number where one applies.
export const CARD_DEFS = [
  // ---- TIDE -------------------------------------------------------------
  { id: 't01', suit: 'tide', name: 'Harbour Bell', cost: 0, power: 2, keyword: 'draw', value: 1, art: 'bell', flavour: 'It rings for ships that never came home.' },
  { id: 't02', suit: 'tide', name: 'Slack Water', cost: 1, power: 3, keyword: 'ink', value: 1, art: 'wave', flavour: 'A pause the ledger charges nothing for.' },
  { id: 't03', suit: 'tide', name: 'Drowned Ledger', cost: 1, power: 4, keyword: 'hex', value: 2, art: 'book', flavour: 'Every name in it is owed, and owing.' },
  { id: 't04', suit: 'tide', name: 'Undertow Hand', cost: 2, power: 5, keyword: 'surge', value: 3, art: 'hand', flavour: 'It does not pull you down. It pulls the shore away.' },
  { id: 't05', suit: 'tide', name: 'Salt Confession', cost: 1, power: 3, keyword: 'mend', value: 3, art: 'drop', flavour: 'Say it to the sea and the sea keeps the secret.' },
  { id: 't06', suit: 'tide', name: 'Ninth Wave', cost: 3, power: 8, keyword: 'anchor', value: 1, art: 'crest', flavour: 'Count eight small ones. Then hold on.' },
  { id: 't07', suit: 'tide', name: 'Fog Accountant', cost: 2, power: 4, keyword: 'echo', value: 1, art: 'fog', flavour: 'He audits what the mist has taken.' },
  { id: 't08', suit: 'tide', name: 'Brine Serpent', cost: 2, power: 6, keyword: 'pierce', value: 2, art: 'serpent', flavour: 'Its bite is itemised on your final bill.' },
  { id: 't09', suit: 'tide', name: 'Moonpull', cost: 2, power: 5, keyword: 'guard', value: 4, art: 'moon', flavour: 'The whole harbour leans toward her signature.' },
  // ---- EMBER ------------------------------------------------------------
  { id: 'e01', suit: 'ember', name: 'Wreck-Light', cost: 0, power: 3, keyword: 'plain', value: 0, art: 'lamp', flavour: 'A kind light, in exactly the wrong place.' },
  { id: 'e02', suit: 'ember', name: 'Tar and Feather', cost: 1, power: 4, keyword: 'hex', value: 2, art: 'feather', flavour: 'The harbour\u2019s oldest form of peer review.' },
  { id: 'e03', suit: 'ember', name: 'Powder Keg', cost: 1, power: 5, keyword: 'pierce', value: 2, art: 'keg', flavour: 'Stored under the chapel, for emergencies.' },
  { id: 'e04', suit: 'ember', name: 'Furnace Saint', cost: 2, power: 6, keyword: 'guard', value: 3, art: 'saint', flavour: 'She blesses the boilers and curses the cold.' },
  { id: 'e05', suit: 'ember', name: 'Signal Flare', cost: 1, power: 3, keyword: 'draw', value: 1, art: 'flare', flavour: 'Red means: we saw you. We are coming.' },
  { id: 'e06', suit: 'ember', name: 'Ashen Verdict', cost: 3, power: 9, keyword: 'plain', value: 0, art: 'gavel', flavour: 'The court is a bonfire. The sentence is brief.' },
  { id: 'e07', suit: 'ember', name: 'Cinder Imp', cost: 1, power: 3, keyword: 'ink', value: 1, art: 'imp', flavour: 'It forges receipts and warm mittens.' },
  { id: 'e08', suit: 'ember', name: 'Burning Manifest', cost: 2, power: 5, keyword: 'surge', value: 3, art: 'scroll', flavour: 'Cargo: one secret, declared as ballast.' },
  { id: 'e09', suit: 'ember', name: 'Last Lantern', cost: 2, power: 5, keyword: 'mend', value: 3, art: 'lantern', flavour: 'Kept lit for the last boat, every night.' },
  // ---- GALE -------------------------------------------------------------
  { id: 'g01', suit: 'gale', name: 'Gull Parliament', cost: 0, power: 2, keyword: 'echo', value: 1, art: 'gull', flavour: 'Motion carried: steal the chips.' },
  { id: 'g02', suit: 'gale', name: 'Rope Trick', cost: 1, power: 3, keyword: 'ink', value: 1, art: 'rope', flavour: 'The knot was never tied. The knot was a rumour.' },
  { id: 'g03', suit: 'gale', name: 'Storm Petrel', cost: 1, power: 4, keyword: 'draw', value: 1, art: 'petrel', flavour: 'It walks on the waves it warns you about.' },
  { id: 'g04', suit: 'gale', name: 'Crosswind Cut', cost: 2, power: 5, keyword: 'pierce', value: 2, art: 'blade', flavour: 'The harbourmaster\u2019s signature, at speed.' },
  { id: 'g05', suit: 'gale', name: 'Sailcloth Ghost', cost: 1, power: 4, keyword: 'guard', value: 3, art: 'ghost', flavour: 'It haunts only ships that owe it wages.' },
  { id: 'g06', suit: 'gale', name: 'Tempest Clause', cost: 3, power: 8, keyword: 'echo', value: 1, art: 'clause', flavour: 'Paragraph nine: the weather may collect.' },
  { id: 'g07', suit: 'gale', name: 'Whistling Reef', cost: 1, power: 3, keyword: 'hex', value: 2, art: 'reef', flavour: 'Ships follow the tune onto the rocks.' },
  { id: 'g08', suit: 'gale', name: 'Kite of Debts', cost: 2, power: 5, keyword: 'surge', value: 3, art: 'kite', flavour: 'Every IOU rises. None of them land.' },
  { id: 'g09', suit: 'gale', name: 'Fair Wind', cost: 2, power: 4, keyword: 'mend', value: 4, art: 'sail', flavour: 'It finds the one sail still hoping.' },
  // ---- STONE ------------------------------------------------------------
  { id: 's01', suit: 'stone', name: 'Quay Stone', cost: 0, power: 2, keyword: 'guard', value: 2, art: 'quay', flavour: 'Older than the harbour. Older than the debt.' },
  { id: 's02', suit: 'stone', name: 'Toll Keeper', cost: 1, power: 3, keyword: 'ink', value: 1, art: 'toll', flavour: 'Exact change, or an exact confession.' },
  { id: 's03', suit: 'stone', name: 'Breakwater', cost: 1, power: 4, keyword: 'guard', value: 5, art: 'wall', flavour: 'It takes the wave so the town doesn\u2019t have to.' },
  { id: 's04', suit: 'stone', name: 'Anchor of Names', cost: 2, power: 5, keyword: 'anchor', value: 1, art: 'anchor', flavour: 'Each link is a sailor who came back.' },
  { id: 's05', suit: 'stone', name: 'Chapel Bell', cost: 1, power: 3, keyword: 'mend', value: 3, art: 'chapel', flavour: 'Rung for weddings, wrecks and weather.' },
  { id: 's06', suit: 'stone', name: 'The Long Pier', cost: 3, power: 8, keyword: 'guard', value: 4, art: 'pier', flavour: 'It reaches further than forgiveness.' },
  { id: 's07', suit: 'stone', name: 'Granite Auditor', cost: 2, power: 6, keyword: 'plain', value: 0, art: 'auditor', flavour: 'His pencil is a chisel. His eraser is mercy.' },
  { id: 's08', suit: 'stone', name: 'Ballast Heart', cost: 2, power: 5, keyword: 'surge', value: 3, art: 'heart', flavour: 'Heavy enough to keep any ship honest.' },
  { id: 's09', suit: 'stone', name: 'Lighthouse Oath', cost: 2, power: 5, keyword: 'draw', value: 1, art: 'oath', flavour: 'Sworn at dusk, kept at any cost.' },
];

export const RELICS = [
  {
    id: 'compass', name: 'Brass Compass', icon: '✧',
    text: 'Your first card each trick gains +2 power.',
    flavour: 'It points at whatever you owe most.',
  },
  {
    id: 'saltcharm', name: 'Salt Charm', icon: '✿',
    text: 'Gain 3 shield at the start of every trick.',
    flavour: 'Tied by a grandmother who feared nothing.',
  },
  {
    id: 'seal', name: 'Ledger Seal', icon: '⬣',
    text: 'Winning a lane scores +2 extra points.',
    flavour: 'Stamped in wax the colour of deep water.',
  },
  {
    id: 'lantern', name: 'Storm Lantern', icon: '☼',
    text: 'Draw up to 6 cards each trick instead of 5.',
    flavour: 'Its light makes one more possibility visible.',
  },
  {
    id: 'tideanchor', name: 'Tide Anchor', icon: '⚓',
    text: 'Tied lanes score you 3 points; tide never drifts back.',
    flavour: 'It holds a harbour the way a promise holds a person.',
  },
  {
    id: 'emberheart', name: 'Ember Heart', icon: '♥',
    text: 'PIERCE deals +2 damage; combo steps also grant 1 shield.',
    flavour: 'Still warm from the ship it refused to leave.',
  },
];

export const DIFFICULTIES = {
  calm: {
    id: 'calm', name: 'CALM', enemyHp: 22, damageCap: 4, secondCardFrom: 99,
    text: 'The Undertow at half strength. Learn the lanes.',
  },
  storm: {
    id: 'storm', name: 'STORM', enemyHp: 28, damageCap: 6, secondCardFrom: 4,
    text: 'The intended duel. From trick 4 it plays a shadow card too.',
  },
  tempest: {
    id: 'tempest', name: 'TEMPEST', enemyHp: 32, damageCap: 7, secondCardFrom: 3,
    text: '32 life, shadow cards from trick 3. For ledger veterans.',
  },
};

export function cardDef(id) {
  return CARD_DEFS.find((c) => c.id === id) || CARD_DEFS[0];
}

export function relicDef(id) {
  return RELICS.find((r) => r.id === id) || RELICS[0];
}

export function suitBeats(a, b) {
  return SUITS[a] && SUITS[a].beats === b;
}

/** The suit that counters `suit` — the answer the intent forecast suggests. */
export function counterSuit(suit) {
  return SUIT_ORDER.find((s) => SUITS[s].beats === suit) || 'tide';
}

let uidCounter = 1;
export function makeCard(defId) {
  const def = cardDef(defId);
  return { ...def, uid: uidCounter++, bonus: 0, weakened: 0 };
}

export function buildDeck(rng) {
  const deck = CARD_DEFS.map((d) => makeCard(d.id));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Enemy cards are drawn from the same catalogue, scaled by trick number. */
export function enemyCard(rng, round) {
  const pool = CARD_DEFS.filter((c) => c.power >= 3 && c.power <= 4 + Math.ceil(round / 2));
  const def = pool[Math.floor(rng() * pool.length)] || CARD_DEFS[0];
  const card = makeCard(def.id);
  card.bonus = round >= 7 ? 1 : 0;
  return card;
}
