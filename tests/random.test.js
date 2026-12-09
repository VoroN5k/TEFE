import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomInt, shuffle } from '../src/random.js';

test('randomInt stays in range', () => {
  for (let i = 0; i < 10000; i++) {
    const r = randomInt(78);
    assert.ok(Number.isInteger(r) && r >= 0 && r < 78, `out of range: ${r}`);
  }
});

test('randomInt rejects biased values', () => {
  const values = [0xffffffff, 5];
  const fake = () => values.shift();
  assert.equal(randomInt(78, fake), 5);
  assert.equal(values.length, 0);
});

test('shuffle is a permutation and leaves input unchanged', () => {
  const input = Array.from({ length: 78 }, (_, i) => i);
  const copy = [...input];
  const out = shuffle(input);
  assert.deepEqual(input, copy);
  assert.deepEqual([...out].sort((a, b) => a - b), copy);
});

test('shuffle covers all orderings evenly', () => {
  const counts = new Map();
  const n = 20000;
  for (let i = 0; i < n; i++) {
    const key = shuffle([0, 1, 2]).join('');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  assert.equal(counts.size, 6);
  for (const [key, c] of counts) {
    const share = c / n;
    assert.ok(share > 0.15 && share < 0.185, `${key}: ${share}`);
  }
});
