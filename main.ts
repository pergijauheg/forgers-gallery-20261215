// The Forger's Gallery — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus ES modules,
// no network, no build step). This program stages the entry for the grader:
// it copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, $MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json with the vendored make.fun library, which is the summary the
// AI judge reads: a contact sheet of the screenshots and an outline of the
// source. Two runs write byte-identical output because nothing here reads
// the clock, the network, or anything outside this repository.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The competition's caps: at most 4 screenshots of 256 KiB, game/ within
// 993 entries and 48 MiB, paths within 1000 bytes, dossier text 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
  }
}

stageEntry();
try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log('dossier.json written: game/, screenshots/ and the judge summary are staged.');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
