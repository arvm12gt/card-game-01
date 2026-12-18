// The harbour codex: every rule a new auditor needs, shown in the in-game
// help overlay and on the title screen's rule cards.

export const CODEX_SECTIONS = [
  {
    title: 'THE DUEL',
    body: 'You and the Undertow each hold a life total (24 for you) and a score. '
      + 'A duel lasts at most 9 tricks. Reduce the Undertow to 0 life, or finish '
      + 'trick 9 ahead on points, and the ledger balances in your favour. '
      + 'Fall to 0 life, or finish behind on points, and it collects.',
  },
  {
    title: 'THREE LANES',
    body: 'Cards are played into three lanes: HARBOUR (stake 3, Tide at home), '
      + 'THE REEF (stake 4, Ember at home) and LIGHTHOUSE (stake 2, Gale at home). '
      + 'Each lane holds up to 3 of your cards. When you end the trick, every lane '
      + 'compares total power. The winner deals damage equal to the margin '
      + '(capped by difficulty) and scores the margin plus the lane\u2019s stake.',
  },
  {
    title: 'INK',
    body: 'Ink pays for cards. You start each trick with 3 ink, rising to 4, 5 '
      + 'and finally 6 as the duel deepens. Unspent ink does not carry over, '
      + 'so a cheap card now often beats a perfect card never played. '
      + 'INK-keyword cards refund 1 ink when played.',
  },
  {
    title: 'THE COUNTER CYCLE',
    body: 'Tide counters Ember, Ember counters Gale, Gale counters Stone, and '
      + 'Stone counters Tide. If your strongest card in a lane counters the '
      + 'Undertow\u2019s strongest card there, your lane gains +3 COUNTER power. '
      + 'Suit is told by colour and shape, never by text alone: cyan waves, '
      + 'orange peaks, violet gusts, gold diamonds.',
  },
  {
    title: 'READ THE INTENT',
    body: 'Each trick the Undertow posts one face-up defender in every lane, then is honest about exactly one more thing: its next card. The '
      + 'INTENT panel shows the card it will play and the lane it will strike, '
      + 'and names the suit that counters it. From trick 4 on STORM (trick 3 on '
      + 'TEMPEST) it also plays a weaker shadow card into its weakest lane. '
      + 'HEX cards weaken the intent card before it lands.',
  },
  {
    title: 'WEATHER',
    body: 'Weather rotates every trick: Flood Tide, Emberwind, Crosswind, '
      + 'Still Stone, then Glass Calm. Cards of the weather\u2019s suit gain +2 '
      + 'power in every lane. Plan a trick ahead: a Tide-heavy hand wants to '
      + 'spend its big cards under Flood, not under Glass Calm.',
  },
  {
    title: 'TIDE',
    body: 'Winning a lane shifts that lane\u2019s tide 1 toward you, worth +1 power '
      + 'there next trick (up to 3). Losing shifts it toward the Undertow. '
      + 'Every second trick the tide drifts back toward level, unless you hold '
      + 'the Tide Anchor. ANCHOR cards shift tide immediately.',
  },
  {
    title: 'COMBO',
    body: 'Play a card whose suit matches your previous card, or counters it, '
      + 'and your combo rises. ECHO cards gain +1 power per combo step, and '
      + 'with the Ember Heart each combo step also grants shield. Playing an '
      + 'unrelated suit breaks the chain.',
  },
  {
    title: 'KEYWORDS',
    body: 'SURGE +3 if the lane already holds your card. GUARD gains shield. '
      + 'MEND restores life. DRAW draws a card. INK refunds ink. HEX weakens '
      + 'enemy cards in the lane by 2. ECHO scales with combo. PIERCE deals '
      + '2 damage at once through shield. ANCHOR shifts tide. STEADY cards '
      + 'have no trick — just honest power for the price.',
  },
  {
    title: 'RELICS',
    body: 'You begin with the Brass Compass. After tricks 3 and 6 you draft '
      + 'one relic from three: Salt Charm (shield each trick), Ledger Seal '
      + '(+2 score per lane won), Storm Lantern (hand of 6), Tide Anchor '
      + '(ties pay 3, tide never drifts) or Ember Heart (stronger PIERCE, '
      + 'combo shield). Draft for the duel you are actually in.',
  },
  {
    title: 'REDRAW',
    body: 'Once per trick you may discard a hand card and draw a replacement '
      + '(the REDRAW button, or right-click a card). Use it to hunt for the '
      + 'counter suit the intent forecast is asking for.',
  },
  {
    title: 'KEYBOARD',
    body: '1–6 select a hand card. Q / W / E play the selected card to '
      + 'HARBOUR / REEF / LIGHTHOUSE. SPACE ends the trick. H opens this '
      + 'codex. M mutes. ENTER starts, restarts, or confirms a draft pick.',
  },
];

export const TITLE_FEATURES = [
  {
    icon: '◎', title: 'READ ITS MIND',
    text: 'The Undertow telegraphs its next card and lane. Counter it with the right suit for +3.',
  },
  {
    icon: '⚖', title: 'THREE LANES, ONE LEDGER',
    text: 'Win lanes to deal damage and score the stake. Win all three for a perfect trick, +5.',
  },
  {
    icon: '✧', title: 'DRAFT YOUR RELICS',
    text: 'After tricks 3 and 6, choose 1 of 3 relics and bend the duel\u2019s rules your way.',
  },
];

export const AUDITOR_QUOTES = [
  '\u201cEvery debt comes due. Yours is itemised.\u201d',
  '\u201cThe sea keeps perfect books. I merely read them aloud.\u201d',
  '\u201cNine tricks, auditor. Then we see what the water says.\u201d',
  '\u201cYou cannot outrun a tide that knows your name.\u201d',
];

export const WIN_LINES = [
  'The harbour bells ring a name back into the world: yours.',
  'Salt, ink and lamplight — the account is settled, in full.',
  'Somewhere below, a ledger closes with a sound like a wave.',
];

export const LOSS_LINES = [
  'The last lantern gutters. The page turns itself.',
  'Your name joins the drowned column, in beautiful handwriting.',
  'The tide takes the pier, the ledger, and the light.',
];
