import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARDS } from '../src/cards.js';

const SUITS = ['wands', 'cups', 'swords', 'pentacles'];

test('deck has 78 cards with unique ids', () => {
  assert.equal(CARDS.length, 78);
  assert.equal(new Set(CARDS.map((c) => c.id)).size, 78);
});

test('deck has 22 majors and 14 cards per suit', () => {
  assert.equal(CARDS.filter((c) => c.arcana === 'major').length, 22);
  for (const suit of SUITS) {
    const ranks = CARDS.filter((c) => c.suit === suit).map((c) => c.rank);
    assert.deepEqual(ranks, Array.from({ length: 14 }, (_, i) => i + 1), suit);
  }
});

test('ids follow the agreed pattern', () => {
  for (const c of CARDS) {
    const expected = c.arcana === 'major'
      ? `major-${String(c.rank).padStart(2, '0')}`
      : `${c.suit}-${String(c.rank).padStart(2, '0')}`;
    assert.equal(c.id, expected);
  }
});

test('every card has a name, meanings, verdict and image path', () => {
  for (const c of CARDS) {
    assert.ok(c.name.trim(), `${c.id} name`);
    for (const key of ['upright', 'reversed']) {
      assert.ok(c[key].trim().length > 0, `${c.id} ${key} empty`);
      assert.ok(c[key].length <= 220, `${c.id} ${key} too long`);
    }
    assert.ok(['yes', 'no', 'maybe'].includes(c.yesNo), `${c.id} yesNo`);
    assert.equal(c.image, `img/cards/${c.id}.jpg`);
  }
});

test('names are Ukrainian', () => {
  const byId = Object.fromEntries(CARDS.map((c) => [c.id, c.name]));
  assert.equal(byId['major-00'], 'Блазень');
  assert.equal(byId['major-21'], 'Світ');
  assert.equal(byId['cups-01'], 'Туз Кубків');
  assert.equal(byId['swords-02'], 'Двійка Мечів');
  assert.equal(byId['wands-13'], 'Королева Жезлів');
  assert.equal(byId['pentacles-14'], 'Король Пентаклів');
});

test('Fool upright meaning reads correctly', () => {
  assert.match(CARDS.find((c) => c.id === 'major-00').upright, /Сміливий крок у невідоме/);
});

test('exactly the agreed cards soften to maybe when reversed', () => {
  const soft = CARDS.filter((c) => c.reversedYesNo).map((c) => c.id).sort();
  assert.deepEqual(soft, [
    'cups-05', 'major-15', 'major-16', 'pentacles-05',
    'swords-03', 'swords-07', 'swords-08', 'swords-09', 'swords-10',
    'wands-05', 'wands-10',
  ]);
  for (const c of CARDS.filter((x) => x.reversedYesNo)) assert.equal(c.reversedYesNo, 'maybe');
  assert.equal(CARDS.find((c) => c.id === 'major-13').reversedYesNo, undefined);
  assert.equal(CARDS.find((c) => c.id === 'cups-08').reversedYesNo, undefined);
});
