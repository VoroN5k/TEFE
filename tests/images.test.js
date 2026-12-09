import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARDS } from '../src/cards.js';

test('every card image exists and is a JPEG', () => {
  for (const c of CARDS) {
    const bytes = readFileSync(new URL(`../${c.image}`, import.meta.url));
    assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff], c.image);
  }
});
