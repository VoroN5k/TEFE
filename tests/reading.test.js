import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPREADS } from '../src/spreads.js';
import { drawReading, yesNoVerdict } from '../src/reading.js';

test('seven spreads with the agreed card counts', () => {
  assert.deepEqual(SPREADS.map((s) => s.id), ['day', 'yesno', 'ppf', 'four', 'week', 'love', 'celtic']);
  assert.deepEqual(SPREADS.map((s) => s.positions.length), [1, 1, 3, 4, 4, 4, 10]);
  const week = SPREADS.find((s) => s.id === 'week');
  assert.deepEqual(week.positions, ['Загальна енергія', 'Справи', 'Почуття', 'Порада']);
  const love = SPREADS.find((s) => s.id === 'love');
  assert.deepEqual(love.positions, ['Ти', 'Партнер', 'Що між вами', 'До чого йде']);
});

test('celtic cross draws ten distinct cards in position order', () => {
  for (let i = 0; i < 200; i++) {
    const r = drawReading('celtic');
    assert.equal(r.cards.length, 10);
    assert.equal(new Set(r.cards.map((c) => c.card.id)).size, 10);
    assert.deepEqual(r.cards.map((c) => c.position), r.spread.positions);
  }
});

test('reversals off means no card is reversed', () => {
  for (let i = 0; i < 200; i++) {
    for (const c of drawReading('celtic', { reversals: false }).cards) {
      assert.equal(c.reversed, false);
    }
  }
});

test('reversals on gives about half reversed cards', () => {
  let reversed = 0;
  const n = 2000;
  for (let i = 0; i < n; i++) if (drawReading('day').cards[0].reversed) reversed++;
  assert.ok(reversed / n > 0.45 && reversed / n < 0.55, `${reversed / n}`);
});

test('unknown spread throws', () => {
  assert.throws(() => drawReading('nope'), Error);
});

test('yesNoVerdict: reversed shifts one step toward no', () => {
  const card = (yesNo) => ({ yesNo });
  assert.equal(yesNoVerdict(card('yes'), false), 'yes');
  assert.equal(yesNoVerdict(card('maybe'), false), 'maybe');
  assert.equal(yesNoVerdict(card('no'), false), 'no');
  assert.equal(yesNoVerdict(card('yes'), true), 'maybe');
  assert.equal(yesNoVerdict(card('maybe'), true), 'no');
  assert.equal(yesNoVerdict(card('no'), true), 'no');
});
