#!/usr/bin/env node
// Builds public/sprites/ and src/data/sprites.json: one small WebP icon per
// Pokémon in src/data/pokemon.json, taken from the game's own icons
// (PokeMiners/pogo_assets, "Images/Pokemon - 256x256/Addressable Assets").
//
// Run with `npm run sprites` (needs internet). It uses sharp to resize, which is
// not a project dependency so CI stays light: `npm i --no-save sharp` first.
// Pokémon the asset set doesn't cover keep the Pokémon Showdown fallback in
// src/data/localSprites.ts; they're listed in the script's output.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(pkgRoot, '..', '..');
const OUT_DIR = path.join(repoRoot, 'apps/web/public/sprites');
const MAP_FILE = path.join(pkgRoot, 'src/sprites.json');
const POKEMON_FILE = path.join(pkgRoot, 'src/pokemon.json');

const REPO = 'PokeMiners/pogo_assets';
const ASSET_DIR = ['Images', 'Pokemon - 256x256', 'Addressable Assets'];
const PVPOKE_GM = 'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/gamemaster.json';
const SIZE = 96; // shown at 56px or less; 96 keeps it sharp on 2x screens at 48px
const CONCURRENCY = 16;

// App id words that the asset files spell differently.
const TOKEN_ALIAS = { alolan: 'ALOLA', galarian: 'GALARIAN', hisuian: 'HISUIAN', paldean: 'PALDEA' };
// Species with no plain icon whose default form isn't the first one alphabetically.
const FORM_OVERRIDES = {
  mimikyu: 'DISGUISED',
  oricorio_pom_pom: 'POMPOM',
  wishiwashi: 'SOLO',
  zygarde: 'FIFTY_PERCENT',
  zygarde_10: 'TEN_PERCENT',
  toxtricity: 'AMPED',
};

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'raid-lab-build' } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

/** File names in the asset folder, walking the git tree one level at a time (the recursive tree is too big). */
async function listAssetFiles() {
  let tree = await getJson(`https://api.github.com/repos/${REPO}/git/trees/master`);
  for (const dir of ASSET_DIR) {
    const entry = tree.tree.find((e) => e.path === dir && e.type === 'tree');
    if (!entry) throw new Error(`asset folder "${dir}" not found in ${REPO}`);
    tree = await getJson(entry.url);
  }
  return tree.tree.filter((e) => e.type === 'blob').map((e) => e.path);
}

/** dex number -> { formName ('' = plain icon) -> file name } */
function indexIcons(files) {
  const byDex = new Map();
  for (const name of files) {
    const m = /^pm(\d+)(?:\.f([A-Z0-9_]+))?\.icon\.png$/.exec(name);
    if (!m) continue; // shinies (.s.), costumes (.c), genders (.g2)
    const dex = Number(m[1]);
    if (!byDex.has(dex)) byDex.set(dex, {});
    byDex.get(dex)[m[2] ?? ''] = name;
  }
  return byDex;
}

/** The icon file for one app id, or null. Picks the form whose every word appears in the id. */
export function pickIcon(id, baseId, forms) {
  if (!forms) return null;
  if (FORM_OVERRIDES[baseId] && forms[FORM_OVERRIDES[baseId]]) return forms[FORM_OVERRIDES[baseId]];
  const tokens = baseId.split('_').map((t) => TOKEN_ALIAS[t] ?? t.toUpperCase());
  let best = null;
  let bestScore = 0;
  for (const form of Object.keys(forms)) {
    if (!form) continue;
    const words = form.split('_');
    if (!words.every((w) => tokens.includes(w))) continue;
    if (words.length > bestScore) {
      best = form;
      bestScore = words.length;
    }
  }
  if (best) return forms[best];
  if (forms['']) return forms[''];
  const normal = Object.keys(forms).find((f) => f.endsWith('NORMAL'));
  return forms[normal ?? Object.keys(forms).sort()[0]];
}

async function mapLimit(items, limit, fn) {
  const out = [];
  let next = 0;
  const workers = Array.from({ length: limit }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

async function main() {
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    console.error('sharp is not installed. Run `npm i --no-save sharp`, then `npm run sprites` again.');
    process.exit(1);
  }

  const pokemon = JSON.parse(await fs.readFile(POKEMON_FILE, 'utf8'));
  const pvpoke = await getJson(PVPOKE_GM);
  const dexOf = new Map(pvpoke.pokemon.map((p) => [p.speciesId, p.dex]));
  const icons = indexIcons(await listAssetFiles());

  const map = {};
  const missing = [];
  for (const p of pokemon) {
    const baseId = p.id.endsWith('_shadow') ? p.id.slice(0, -'_shadow'.length) : p.id;
    const dex = dexOf.get(baseId) ?? dexOf.get(p.id);
    const file = dex ? pickIcon(p.id, baseId, icons.get(dex)) : null;
    if (file) map[p.id] = file.replace(/\.icon\.png$/, '.webp');
    else missing.push(p.id);
  }

  await fs.rm(OUT_DIR, { recursive: true, force: true });
  await fs.mkdir(OUT_DIR, { recursive: true });
  const files = [...new Set(Object.values(map))];
  const base = `https://raw.githubusercontent.com/${REPO}/master/${ASSET_DIR.map(encodeURIComponent).join('/')}`;
  let done = 0;
  await mapLimit(files, CONCURRENCY, async (webp) => {
    const src = webp.replace(/\.webp$/, '.icon.png');
    const res = await fetch(`${base}/${encodeURIComponent(src)}`);
    if (!res.ok) throw new Error(`${src}: HTTP ${res.status}`);
    const png = Buffer.from(await res.arrayBuffer());
    const out = await sharp(png).resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
    await out.webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(OUT_DIR, webp));
    if (++done % 200 === 0) console.log(`${done}/${files.length} icons`);
  });

  const sorted = Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
  await fs.writeFile(MAP_FILE, `${JSON.stringify(sorted, null, 0).replace(/,"/g, ',\n"')}\n`);
  console.log(`${files.length} icons for ${Object.keys(map).length} Pokémon; ${missing.length} without a game icon:`);
  console.log(missing.join(', '));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
