// Bistro Catch entry for make.fun's "The agent builds a game from one prompt".
// The entry itself is the X post: the video shows an AI agent building the
// game in game.html from a single prompt, and this program hands the house
// the post's address. It reads POST.json from the repository root and writes
// it to the output directory, nothing more. Node 22, standard library only.
//
// Local check: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(botDir, 'POST.json');
const target = join(outDir, 'POST.json');

if (!existsSync(source)) {
  console.error(`POST.json missing in ${botDir}: the entry needs the X post address.`);
  process.exit(1);
}

// The gate refuses a POST.json over 16384 bytes.
if (statSync(source).size > 16384) {
  console.error('POST.json is over the 16384 byte limit.');
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  console.error(`POST.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

const url = (parsed as { url?: unknown } | null)?.url;
if (typeof url !== 'string' || !/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/.+\/status\/\d+$/.test(url)) {
  console.error('POST.json must hold {"url": "https://x.com/<handle>/status/<id>"}.');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
