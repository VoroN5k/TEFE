// Downloads the public-domain 1909 Rider–Waite–Smith scans from Wikimedia Commons
// into img/cards/<id>.jpg. Run once: node scripts/fetch-images.mjs
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { CARDS } from '../src/cards.js';

const MAJOR_FILES = [
  '00 Fool', '01 Magician', '02 High Priestess', '03 Empress', '04 Emperor',
  '05 Hierophant', '06 Lovers', '07 Chariot', '08 Strength', '09 Hermit',
  '10 Wheel of Fortune', '11 Justice', '12 Hanged Man', '13 Death',
  '14 Temperance', '15 Devil', '16 Tower', '17 Star', '18 Moon', '19 Sun',
  '20 Judgement', '21 World',
].map((n) => `RWS Tarot ${n}.jpg`);

const SUIT_PREFIX = { wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pents' };

export function commonsFileName(card) {
  if (card.arcana === 'major') return MAJOR_FILES[card.rank];
  return `${SUIT_PREFIX[card.suit]}${String(card.rank).padStart(2, '0')}.jpg`;
}

const WIDTH = 330;
const HEADERS = { 'User-Agent': 'tarot-app-image-fetch/1.0' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { headers: HEADERS });
    if (res.status !== 429 && res.status !== 503) return res;
    const wait = Number(res.headers.get('retry-after')) * 1000 || 5000 * (attempt + 1);
    console.log(`  rate limited, waiting ${wait / 1000}s`);
    await sleep(wait);
  }
  throw new Error(`gave up after retries: ${url}`);
}

/** Map Commons file name -> URL of a WIDTH-px thumbnail, via the imageinfo API. */
async function thumbUrls(names) {
  const map = new Map();
  for (let i = 0; i < names.length; i += 40) {
    const titles = names.slice(i, i + 40).map((n) => `File:${n}`).join('|');
    const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url&iiurlwidth=${WIDTH}&titles=${encodeURIComponent(titles)}`;
    const data = await (await fetchWithRetry(api)).json();
    const normalized = new Map((data.query.normalized ?? []).map((n) => [n.to, n.from]));
    for (const page of Object.values(data.query.pages)) {
      const info = page.imageinfo?.[0];
      if (!info?.thumburl) throw new Error(`no thumbnail for ${page.title}`);
      map.set((normalized.get(page.title) ?? page.title).replace(/^File:/, ''), info.thumburl);
    }
  }
  return map;
}

const outDir = new URL('../img/cards/', import.meta.url);
mkdirSync(outDir, { recursive: true });

const todo = CARDS.filter((c) => !existsSync(new URL(`${c.id}.jpg`, outDir)));
const urls = await thumbUrls(todo.map(commonsFileName));

for (const card of todo) {
  const target = new URL(`${card.id}.jpg`, outDir);
  const name = commonsFileName(card);
  const url = urls.get(name);
  if (!url) throw new Error(`${card.id}: no URL resolved for ${name}`);
  const res = await fetchWithRetry(url);
  if (!res.ok) throw new Error(`${card.id}: HTTP ${res.status} for ${name}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (!(bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)) {
    throw new Error(`${card.id}: not a JPEG (${name})`);
  }
  writeFileSync(target, bytes);
  console.log(`${card.id} <- ${name} (${bytes.length} B)`);
  await new Promise((r) => setTimeout(r, 1000));
}
