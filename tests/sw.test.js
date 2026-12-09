import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { CARDS } from '../src/cards.js';

const root = new URL('../', import.meta.url);
const sw = existsSync(new URL('sw.js', root)) ? readFileSync(new URL('sw.js', root), 'utf8') : '';

function precacheList() {
  const m = sw.match(/const PRECACHE = \[([\s\S]*?)\];/);
  assert.ok(m, 'sw.js must define const PRECACHE = [...]');
  return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
}

test('service worker precaches every card image', () => {
  const list = precacheList();
  for (const c of CARDS) assert.ok(list.includes(c.image), `missing ${c.image}`);
});

test('service worker precaches the app shell', () => {
  const list = precacheList();
  const jsFiles = readdirSync(new URL('src/', root)).filter((f) => f.endsWith('.js')).map((f) => `src/${f}`);
  for (const f of ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'img/back.svg', 'img/icon-192.png', 'img/icon-512.png', ...jsFiles]) {
    assert.ok(list.includes(f), `missing ${f}`);
  }
});

test('install bypasses the HTTP cache so a CACHE bump gets fresh files', () => {
  assert.match(sw, /addAll\(\s*PRECACHE\.map\(\s*\(?u\)?\s*=>\s*new Request\(u,\s*\{\s*cache:\s*'reload'\s*\}\)\s*\)\s*\)/);
});

test('every precached file exists', () => {
  for (const f of precacheList()) {
    if (f === './') continue;
    assert.ok(existsSync(new URL(f, root)), `not on disk: ${f}`);
  }
});
