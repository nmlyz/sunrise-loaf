// The Sunrise Loaf — delivery program.
// Copies the playable game and its screenshots into the output
// directory, then writes the dossier that describes them.

import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Walk a directory in sorted order so every run copies the same
// files in the same sequence and produces identical bytes.
function listFiles(root: string, dir: string = root): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...listFiles(root, full));
    else found.push(relative(root, full));
  }
  return found;
}

function copyTree(name: string): number {
  const source = join(repoRoot, name);
  const files = listFiles(source);
  for (const rel of files) {
    const dest = join(outputDir, name, rel);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(source, rel), dest);
    chmodSync(dest, 0o644);
  }
  return files.length;
}

mkdirSync(outputDir, { recursive: true });
chmodSync(outputDir, 0o755);
const gameFiles = copyTree("game");
const shotFiles = copyTree("screenshots");

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
const dossierPath = join(outputDir, "dossier.json");
writeFileSync(dossierPath, dossier);
chmodSync(dossierPath, 0o644);

console.log(
  `sunrise-loaf: copied ${gameFiles} game files and ${shotFiles} screenshots, ` +
    `dossier ${dossier.length} bytes -> ${outputDir}`,
);
