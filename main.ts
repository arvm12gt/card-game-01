// TIDELEDGER — make.fun entry program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html, style.css and
// ES modules under game/src/, no build step and no network request). This
// program hands it in: it copies game/ and screenshots/ beside this file
// into the output directory and writes dossier.json there with the vendored
// make.fun library, exactly as the competition gate rebuilds it.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

for (const required of ['game/index.html', 'screenshots']) {
  if (!existsSync(join(here, required))) {
    console.error(`main.ts: ${required} is missing beside main.ts — nothing handed in.`);
    process.exit(1);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's caps for this competition: at most 4 screenshots of 256 KiB,
// game/ within 993 entries and 48 MiB, paths within 1,000 bytes, and the
// dossier text capped so the judge's outline stays readable.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`TIDELEDGER handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: buildDossier refused this entry: ${err.message}`);
    console.error('Fix the named file, then run again locally before submitting.');
    process.exit(1);
  }
  throw err;
}
