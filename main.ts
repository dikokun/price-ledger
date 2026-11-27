// PriceLedger hand-in program (Node 22, standard library only).
// The site itself is the static app/ folder beside this file: plain HTML,
// CSS and ES modules, no build step, and no network loads — its deals are
// data modules inside app/. This program copies app/ and screenshots/ to
// the output directory and writes dossier.json there with the vendored
// make.fun library, byte for byte as the scorer rebuilds it.
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });

const shotsIn = join(repoRoot, "screenshots");
const shotsOut = join(outputDir, "screenshots");
mkdirSync(shotsOut, { recursive: true });
if (existsSync(shotsIn)) {
  cpSync(shotsIn, shotsOut, { recursive: true });
}

// Caps mirror the scorer's gate: 160 KiB of source text in the dossier,
// at most 4 screenshots of at most 256 KiB each, at most 993 app entries
// and 16 MiB of app files.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`PriceLedger handed in to ${outputDir}: app/, screenshots/, dossier.json (${dossier.length} bytes)`);
