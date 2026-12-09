import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPREADS } from '../src/spreads.js';
import { drawReading, yesNoVerdict } from '../src/reading.js';

test('free spread first, then seven fixed spreads with the agreed card counts', () => {
  assert.deepEqual(SPREADS.map((s) => s.id), ['free', 'day', 'yesno', 'ppf', 'four', 'week', 'love', 'celtic']);
  assert.deepEqual(SPREADS.slice(1).map((s) => s.positions.length), [1, 1, 3, 4, 4, 4, 10]);
  const free = SPREADS[0];
  assert.equal(free.name, 'Вільний розклад');
  assert.deepEqual([free.free, free.minCards, free.maxCards, free.defaultCards], [true, 1, 5, 3]);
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

test('free spread deals the requested number of distinct cards without positions', () => {
  for (const count of [1, 2, 3, 4, 5]) {
    const r = drawReading('free', { count });
    assert.equal(r.cards.length, count);
    assert.equal(new Set(r.cards.map((c) => c.card.id)).size, count);
    assert.ok(r.cards.every((c) => c.position === ''));
  }
  assert.equal(drawReading('free').cards.length, 3);
});

test('free spread rejects counts outside 1-5', () => {
  for (const count of [0, 6, 2.5, -1, '3', NaN]) {
    assert.throws(() => drawReading('free', { count }), RangeError, String(count));
  }
});

test('reversed cards with a positive reversed meaning soften to maybe', () => {
  assert.equal(yesNoVerdict({ yesNo: 'no', reversedYesNo: 'maybe' }, true), 'maybe');
  assert.equal(yesNoVerdict({ yesNo: 'no', reversedYesNo: 'maybe' }, false), 'no');
});
