// Emberlight Attic — entrypoint for make.fun's best point and click game bounty.
//
// The game is plain static files under game/ plus 3 screenshots. This program
// hands them in: it copies game/ and screenshots/ beside this file into the
// output directory and writes /output/dossier.json with the kit's vendored
// buildDossier library. Standard library only; runs twice, same bytes both times.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cp, lstat, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the competition's RULES.txt (game_files + screenshots rows).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

type Entry = { rel: string; bytes: number; isDir: boolean };

async function walk(dir: string, base: string): Promise<Entry[]> {
  const found: Entry[] = [];
  const names = await readdir(dir, { withFileTypes: true });
  for (const n of names.sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(dir, n.name);
    const rel = relative(base, full);
    if (n.isDirectory()) {
      found.push({ rel, bytes: 0, isDir: true });
      found.push(...(await walk(full, base)));
    } else if (n.isSymbolicLink()) {
      throw new Error(`symlink not allowed in game/: ${rel}`);
    } else if (n.isFile()) {
      const s = await stat(full);
      found.push({ rel, bytes: s.size, isDir: false });
    }
  }
  return found;
}

async function main(): Promise<void> {
  const gameDir = join(here, 'game');
  const shotsDir = join(here, 'screenshots');

  // Own pre-checks, so a broken hand-in fails here with a plain message.
  const indexStat = await stat(join(gameDir, 'index.html')).catch(() => null);
  if (!indexStat || !indexStat.isFile()) throw new Error('game/index.html is missing');
  if (indexStat.size > 1048576) throw new Error('game/index.html is over 1 MiB');
  const listing = await walk(gameDir, gameDir);
  const files = listing.filter((e) => !e.isDir);
  if (listing.length > 993) throw new Error(`game/ holds ${listing.length} entries, over 993`);
  const totalBytes = files.reduce((sum, e) => sum + e.bytes, 0);
  if (totalBytes > 50331648) throw new Error(`game/ is ${totalBytes} bytes, over 48 MiB`);
  for (const e of files) {
    if (Buffer.byteLength(e.rel, 'utf8') > 1000) throw new Error(`path over 1000 bytes: ${e.rel}`);
  }
  const shotNames = (await readdir(shotsDir)).filter((n) => !n.startsWith('.')).sort();
  if (shotNames.length < 3 || shotNames.length > 4) {
    throw new Error(`screenshots/ holds ${shotNames.length} images, need 3 or 4`);
  }
  for (const n of shotNames) {
    const s = await stat(join(shotsDir, n));
    if (s.size > 262144) throw new Error(`screenshot ${n} is over 256 KiB`);
  }

  // Copy, then let the kit library write the dossier from the copy.
  await mkdir(outDir, { recursive: true });
  await cp(gameDir, join(outDir, 'game'), { recursive: true });
  await mkdir(join(outDir, 'screenshots'), { recursive: true });
  await cp(shotsDir, join(outDir, 'screenshots'), { recursive: true });

  try {
    await writeFile(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
    return;
  }

  const dossier = JSON.parse(await readFile(join(outDir, 'dossier.json'), 'utf8')) as {
    game?: { totals?: unknown };
  };
  console.log(
    `handed in: ${files.length} game files (${totalBytes} bytes), ` +
      `${shotNames.length} screenshots, dossier ${JSON.stringify(dossier.game?.totals ?? '')}`,
  );
}

await main();
