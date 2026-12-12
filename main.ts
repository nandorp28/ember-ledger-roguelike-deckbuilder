// Ember Ledger hand-in program.
//
// Copies game/ and screenshots/ from beside this file into the output
// directory (MAKEFUN_OUTPUT_DIR, or /output in the grader) and writes
// dossier.json there with the kit's buildDossier. It writes nowhere else:
// the repository is mounted read-only when this runs for real.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyIntoOutput(name: string): void {
  const from = join(repoDir, name);
  if (!existsSync(from)) {
    throw new Error('missing ' + name + '/ beside main.ts');
  }
  cpSync(from, join(outputDir, name), { recursive: true });
  console.log('copied ' + name + '/ -> ' + join(outputDir, name));
}

function checkEntryShape(): void {
  const indexHtml = join(repoDir, 'game', 'index.html');
  if (!existsSync(indexHtml)) {
    throw new Error('game/index.html is missing — the game has no front door');
  }
  const shots = readdirSync(join(repoDir, 'screenshots'))
    .filter((name) => /\.(png|jpe?g)$/i.test(name))
    .sort();
  if (shots.length < 3 || shots.length > 4) {
    throw new Error('screenshots/ must hold 3 or 4 images, found ' + shots.length);
  }
  console.log('cover screenshot: ' + shots[0] + ' (' + shots.length + ' total)');
}

mkdirSync(outputDir, { recursive: true });
checkEntryShape();
copyIntoOutput('game');
copyIntoOutput('screenshots');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('wrote dossier.json (' + dossier.length + ' bytes)');
console.log('Ember Ledger: 44 cards, 16 foes, 12 relics, 15 floors, 1 boss.');
