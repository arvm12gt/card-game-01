// Hand-drawn inline SVG art: card emblems, the Undertow's portrait, lane
// scenery and suit pips. Everything is vector shapes in the suit colour,
// so cards stay legible at thumbnail size and no image files are loaded.

const EMBLEMS = {
  bell: '<path d="M32 8a14 14 0 0 1 14 14c0 10 4 14 7 17H11c3-3 7-7 7-17A14 14 0 0 1 32 8Z"/><circle cx="32" cy="47" r="5"/>',
  wave: '<path d="M4 26c8-10 16-10 24 0s16 10 24 0 8-8 12-4" fill="none" stroke-width="6"/><path d="M4 42c8-10 16-10 24 0s16 10 24 0 8-8 12-4" fill="none" stroke-width="6" opacity=".55"/>',
  book: '<path d="M14 10h36v44H14z"/><path d="M20 20h24M20 29h24M20 38h16" stroke="#0b1226" stroke-width="4" fill="none"/>',
  hand: '<path d="M22 54V28a5 5 0 0 1 10 0V16a5 5 0 0 1 10 0v10a5 5 0 0 1 10 0v14c0 10-8 16-16 16S22 50 22 54Z"/>',
  drop: '<path d="M32 6c10 14 18 24 18 34a18 18 0 1 1-36 0c0-10 8-20 18-34Z"/>',
  crest: '<path d="M6 50c4-22 18-38 38-40-6 6-8 12-6 18 8-2 14 2 20 8-12 2-20 8-24 14Z"/>',
  fog: '<path d="M10 22h44M16 34h38M8 46h42" stroke-width="7" fill="none" stroke-linecap="round"/>',
  serpent: '<path d="M14 50c14 4 30-2 30-14S30 22 22 26c-7 3-4 12 4 12" fill="none" stroke-width="7" stroke-linecap="round"/><circle cx="48" cy="16" r="7"/><circle cx="50" cy="14" r="2" fill="#0b1226"/>',
  moon: '<path d="M44 8a26 26 0 1 0 12 34A30 30 0 0 1 44 8Z"/>',
  lamp: '<path d="M24 8h16l6 14H18Z"/><path d="M32 22v18M20 54h24M32 40v14" stroke-width="6" fill="none"/><circle cx="32" cy="30" r="6"/>',
  feather: '<path d="M50 8C30 12 16 28 12 52c22-4 38-20 42-40Z"/><path d="M14 50C24 36 36 24 48 14" stroke="#0b1226" stroke-width="4" fill="none"/>',
  keg: '<path d="M18 12h28l4 20-4 20H18l-4-20Z"/><path d="M15 24h34M15 40h34" stroke="#0b1226" stroke-width="4" fill="none"/>',
  saint: '<circle cx="32" cy="18" r="9"/><path d="M14 56c2-14 10-22 18-22s16 8 18 22Z"/><path d="M32 2v6M18 6l4 5M46 6l-4 5" stroke-width="4" fill="none"/>',
  flare: '<path d="M32 4l5 16 16 2-12 11 4 17-13-9-13 9 4-17L11 22l16-2Z"/>',
  gavel: '<path d="M18 14l20 20M12 22l14-14 10 10-14 14Z"/><path d="M8 52h34" stroke-width="7" fill="none" stroke-linecap="round"/>',
  imp: '<circle cx="32" cy="34" r="17"/><path d="M20 22 12 8l14 6M44 22l8-14-14 6"/><circle cx="26" cy="32" r="3" fill="#0b1226"/><circle cx="38" cy="32" r="3" fill="#0b1226"/><path d="M24 43c5 4 11 4 16 0" stroke="#0b1226" stroke-width="4" fill="none"/>',
  scroll: '<path d="M16 10h30a6 6 0 0 1 0 12H22v22h24a6 6 0 0 1 0 12H16Z"/><path d="M24 28h16M24 37h12" stroke="#0b1226" stroke-width="4" fill="none"/>',
  lantern: '<path d="M24 6h16M20 14h24l4 30H16Z"/><path d="M32 22c6 6 6 12 0 18-6-6-6-12 0-18Z" fill="#fff7d6"/><path d="M18 52h28" stroke-width="6" fill="none"/>',
  gull: '<path d="M4 30c10-12 22-12 28-2 6-10 18-10 28 2-10-2-18 2-24 8H28c-6-6-14-10-24-8Z"/><circle cx="32" cy="42" r="6"/>',
  rope: '<circle cx="32" cy="32" r="18" fill="none" stroke-width="7"/><circle cx="32" cy="32" r="7" fill="none" stroke-width="5" opacity=".6"/>',
  petrel: '<path d="M8 40c14-18 34-24 50-20-8 4-12 10-13 18l10 6-16 2-4 10-6-9c-8 1-15-2-21-7Z"/>',
  blade: '<path d="M12 52 44 12l8-6-2 10L22 52Z"/><path d="M10 44l10 10" stroke-width="7" fill="none" stroke-linecap="round"/>',
  ghost: '<path d="M16 54V28a16 16 0 0 1 32 0v26l-8-7-8 7-8-7Z"/><circle cx="26" cy="28" r="3.5" fill="#0b1226"/><circle cx="38" cy="28" r="3.5" fill="#0b1226"/>',
  clause: '<path d="M18 6h22l10 12v40H18Z"/><path d="M24 26h18M24 35h18M24 44h11" stroke="#0b1226" stroke-width="4" fill="none"/>',
  reef: '<path d="M8 54 22 26l10 16 10-24 14 36Z"/><path d="M4 58c8-5 16-5 24 0s16 5 24 0" fill="none" stroke-width="5"/>',
  kite: '<path d="M32 4 52 28 32 56 12 28Z"/><path d="M32 4v52M12 28h40" stroke="#0b1226" stroke-width="3.5" fill="none"/>',
  sail: '<path d="M34 6v40M34 8c12 6 18 16 20 30H34M30 16c-9 6-13 14-14 24h14"/><path d="M10 52h44l-6 8H18Z"/>',
  quay: '<path d="M8 44h48M14 44V30h36v14M22 30V18h20v12" fill="none" stroke-width="7"/>',
  toll: '<circle cx="32" cy="32" r="24"/><circle cx="32" cy="32" r="15" fill="none" stroke="#0b1226" stroke-width="4"/><path d="M32 24v16M26 28c2-3 10-3 12 0M26 37c2 3 10 3 12 0" stroke="#0b1226" stroke-width="3.5" fill="none"/>',
  wall: '<path d="M6 24h52v30H6Z"/><path d="M6 39h52M20 24v15M38 24v15M29 39v15M47 39v15" stroke="#0b1226" stroke-width="4" fill="none"/>',
  anchor: '<circle cx="32" cy="12" r="6" fill="none" stroke-width="6"/><path d="M32 18v34M16 28h32M12 40c2 10 10 16 20 16s18-6 20-16M12 40l-3-10M12 40l10-3M52 40l3-10M52 40l-10-3" fill="none" stroke-width="6" stroke-linecap="round"/>',
  chapel: '<path d="M32 4v10M26 9h12" stroke-width="5" fill="none"/><path d="M14 56V30L32 16l18 14v26Z"/><path d="M27 56V42a5 5 0 0 1 10 0v14" fill="#0b1226"/>',
  pier: '<path d="M6 26h52M14 26v26M28 26v26M42 26v26M52 26v20" stroke-width="7" fill="none"/><circle cx="52" cy="16" r="7"/>',
  auditor: '<path d="M20 56V24a12 12 0 0 1 24 0v32Z"/><circle cx="32" cy="20" r="8"/><path d="M24 40h16M24 48h16" stroke="#0b1226" stroke-width="4" fill="none"/>',
  heart: '<path d="M32 56S8 40 8 22a13 13 0 0 1 24-6 13 13 0 0 1 24 6c0 18-24 34-24 34Z"/>',
  oath: '<path d="M26 56 30 18h8l4 38Z"/><path d="M24 18h20M28 10h12" stroke-width="6" fill="none"/><path d="M38 12l16-6M38 18l16 4" stroke-width="4" fill="none" opacity=".7"/>',
};

export function emblemSvg(art, colour) {
  const body = EMBLEMS[art] || EMBLEMS.wave;
  return `<svg class="emblem" viewBox="0 0 64 64" aria-hidden="true" fill="${colour}" stroke="${colour}">${body}</svg>`;
}

/** Suit pip row: `count` small glyphs, so power reads as shape, not just text. */
export function pips(glyph, count, colour) {
  const n = Math.max(1, Math.min(5, Math.ceil(count / 2)));
  return `<span class="pips" style="color:${colour}">${glyph.repeat(n)}</span>`;
}

/** The Undertow: a hooded auditor with a ledger, tentacle ink and a bell. */
export function undertowPortrait(mood = 'calm') {
  const eye = mood === 'hurt' ? '#fda4af' : mood === 'win' ? '#facc15' : '#67e8f9';
  return `
  <svg class="portrait-svg" viewBox="0 0 200 190" role="img" aria-label="The Undertow, auditor of drowned debts">
    <defs>
      <radialGradient id="ut-glow" cx="50%" cy="38%" r="65%">
        <stop offset="0%" stop-color="#164e63"/><stop offset="70%" stop-color="#0b1226"/>
      </radialGradient>
      <linearGradient id="ut-cloak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#155e75"/><stop offset="100%" stop-color="#082f3f"/>
      </linearGradient>
    </defs>
    <rect width="200" height="190" fill="url(#ut-glow)"/>
    <circle cx="158" cy="34" r="15" fill="#e2e8f0" opacity=".85"/>
    <path d="M0 158c22-12 40-12 62 0s40 12 62 0 40-12 76-2v34H0Z" fill="#0e7490" opacity=".55"/>
    <path d="M0 172c26-10 46-10 70 0s44 10 68 0 42-9 62-2v20H0Z" fill="#155e75" opacity=".8"/>
    <path d="M100 22c30 0 48 24 50 58l8 84H42l8-84c2-34 20-58 50-58Z" fill="url(#ut-cloak)"/>
    <path d="M100 34c20 0 34 17 35 42 1 26-14 46-35 46S65 102 65 76c0-25 15-42 35-42Z" fill="#071426"/>
    <ellipse cx="84" cy="78" rx="7" ry="9" fill="${eye}"/>
    <ellipse cx="116" cy="78" rx="7" ry="9" fill="${eye}"/>
    <path d="M84 104c10 7 22 7 32 0" stroke="${eye}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M58 150c-14 4-24 14-26 30M142 150c14 4 24 14 26 30" stroke="#0e7490" stroke-width="11" fill="none" stroke-linecap="round"/>
    <g transform="rotate(-7 100 148)">
      <rect x="68" y="128" width="64" height="44" rx="4" fill="#f5e6c4"/>
      <rect x="68" y="128" width="64" height="44" rx="4" fill="none" stroke="#b45309" stroke-width="3"/>
      <path d="M76 140h48M76 150h48M76 160h30" stroke="#92400e" stroke-width="3.5"/>
      <path d="M100 128v44" stroke="#b45309" stroke-width="2.5"/>
    </g>
    <circle cx="100" cy="52" r="6" fill="#facc15"/>
    <path d="M72 40c8-8 18-12 28-12s20 4 28 12" stroke="#22d3ee" stroke-width="4" fill="none" opacity=".65"/>
  </svg>`;
}

/** A small harbour scene strip used behind the lanes and on the title. */
export function harbourStrip() {
  return `
  <svg class="harbour-strip" viewBox="0 0 900 120" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 92h900v28H0Z" fill="#082f3f"/>
    <path d="M40 92V48l10-16 10 16v44M120 92V58h34v34M210 92l16-34 16 34M330 92V42h12v50M430 92l22-26 22 26M560 92V52h30v40M680 92l14-40 14 40M790 92V46l12-18 12 18v46" fill="#0b1e33"/>
    <g fill="#facc15">
      <circle cx="50" cy="62" r="3"/><circle cx="137" cy="70" r="3"/><circle cx="226" cy="76" r="3"/>
      <circle cx="336" cy="54" r="3"/><circle cx="452" cy="80" r="3"/><circle cx="575" cy="66" r="3"/>
      <circle cx="694" cy="68" r="3"/><circle cx="802" cy="58" r="3"/>
    </g>
    <path d="M0 100c60-9 120-9 180 0s120 9 180 0 120-9 180 0 120 9 180 0 120-9 180 0" stroke="#22d3ee" stroke-width="3" fill="none" opacity=".5"/>
  </svg>`;
}

/** Trophy / drowned-ledger emblem for the end screens. */
export function endEmblem(won) {
  if (won) {
    return `
    <svg class="end-emblem" viewBox="0 0 160 160" aria-hidden="true">
      <path d="M45 18h70v34a35 35 0 0 1-70 0Z" fill="#facc15"/>
      <path d="M45 28H22a23 23 0 0 0 27 26M115 28h23a23 23 0 0 1-27 26" fill="none" stroke="#facc15" stroke-width="9"/>
      <path d="M80 86v22M54 132h52M66 108h28l6 24H60Z" fill="#eab308"/>
      <path d="M80 30l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z" fill="#fff7d6"/>
      <path d="M18 146c16-8 30-8 46 0s30 8 46 0 30-8 46 0" stroke="#22d3ee" stroke-width="5" fill="none"/>
    </svg>`;
  }
  return `
  <svg class="end-emblem" viewBox="0 0 160 160" aria-hidden="true">
    <g transform="rotate(9 80 80)">
      <rect x="38" y="30" width="84" height="104" rx="6" fill="#d6c69a"/>
      <rect x="38" y="30" width="84" height="104" rx="6" fill="none" stroke="#78716c" stroke-width="4"/>
      <path d="M50 54h60M50 72h60M50 90h42" stroke="#57534e" stroke-width="5"/>
      <path d="M80 30v104" stroke="#78716c" stroke-width="3"/>
    </g>
    <path d="M6 128c20-11 38-11 58 0s38 11 58 0 30-9 44-3v35H6Z" fill="#0e7490" opacity=".85"/>
    <path d="M6 142c22-9 40-9 62 0s40 9 62 0 26-7 36-2v20H6Z" fill="#155e75"/>
    <circle cx="52" cy="112" r="4" fill="#a5f3fc"/><circle cx="104" cy="104" r="3" fill="#a5f3fc"/>
    <circle cx="82" cy="118" r="2.5" fill="#a5f3fc"/>
  </svg>`;
}
