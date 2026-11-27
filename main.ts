// Lari, Kalkun, Lari! — make.fun entry program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json for the entry. Node standard library only; no network.
// Every path is resolved from this file's own location, never from the
// working directory, because the grader runs `node /bot/main.ts` from an
// unknown directory.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');

// Fail loudly, before copying anything, when a source directory is missing.
for (const dir of [gameDir, shotsDir]) {
  if (!existsSync(dir)) {
    throw new Error(`missing source directory: ${dir}`);
  }
}
if (!existsSync(join(gameDir, 'index.html'))) {
  throw new Error(`missing game entry point: ${join(gameDir, 'index.html')}`);
}

// Start from a clean output directory, without removing the directory
// itself: the grader mounts it, so deleting it fails. Empty its contents
// instead, then make sure it exists.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

// Hand in the game and its screenshots.
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// The dossier must equal what the scorer computes from the same files.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

const gameFiles = readdirSync(join(outDir, 'game'), { recursive: true }).length;
const shotFiles = readdirSync(join(outDir, 'screenshots')).length;
console.log(`copied ${gameFiles} game entries and ${shotFiles} screenshots`);
console.log(`wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
