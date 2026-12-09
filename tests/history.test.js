import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawReading } from '../src/reading.js';
import { loadHistory, addToHistory, clearHistory, restoreReading, HISTORY_KEY, HISTORY_LIMIT } from '../src/history.js';

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

test('empty storage gives empty history', () => {
  assert.deepEqual(loadHistory(memoryStorage()), []);
});

test('a saved reading round-trips with question, spread and cards', () => {
  const storage = memoryStorage();
  const reading = drawReading('love');
  const now = new Date('2026-12-09T21:40:00Z');
  addToHistory(storage, reading, 'Чи буде близькість?', now);
  const [entry] = loadHistory(storage);
  assert.equal(entry.at, now.toISOString());
  assert.equal(entry.spreadId, 'love');
  assert.equal(entry.question, 'Чи буде близькість?');
  const restored = restoreReading(entry);
  assert.equal(restored.spread.id, 'love');
  assert.deepEqual(
    restored.cards.map((c) => [c.card.id, c.reversed, c.position]),
    reading.cards.map((c) => [c.card.id, c.reversed, c.position]),
  );
});

test('free readings keep their card count', () => {
  const storage = memoryStorage();
  addToHistory(storage, drawReading('free', { count: 5 }), '', new Date());
  const restored = restoreReading(loadHistory(storage)[0]);
  assert.equal(restored.spread.id, 'free');
  assert.equal(restored.cards.length, 5);
});

test('newest first and capped at the limit', () => {
  assert.equal(HISTORY_LIMIT, 30);
  const storage = memoryStorage();
  for (let i = 0; i < 35; i++) {
    addToHistory(storage, drawReading('day'), `q${i}`, new Date(2026, 0, 1, 0, i));
  }
  const list = loadHistory(storage);
  assert.equal(list.length, 30);
  assert.equal(list[0].question, 'q34');
  assert.equal(list[29].question, 'q5');
});

test('clearHistory empties it', () => {
  const storage = memoryStorage();
  addToHistory(storage, drawReading('day'), '', new Date());
  clearHistory(storage);
  assert.deepEqual(loadHistory(storage), []);
});

test('corrupt storage is ignored, not trusted', () => {
  assert.deepEqual(loadHistory(memoryStorage({ [HISTORY_KEY]: '{not json' })), []);
  assert.deepEqual(loadHistory(memoryStorage({ [HISTORY_KEY]: '{"a":1}' })), []);
  const bad = [
    { at: 'x', spreadId: 'nope', question: '', cards: [{ id: 'major-00', reversed: false }] },
    { at: '2026-01-01T00:00:00.000Z', spreadId: 'day', question: '', cards: [{ id: 'major-99', reversed: false }] },
    { at: '2026-01-01T00:00:00.000Z', spreadId: 'day', question: 42, cards: [{ id: 'major-00', reversed: false }] },
    { at: '2026-01-01T00:00:00.000Z', spreadId: 'day', question: '', cards: [{ id: 'major-00', reversed: 'yes' }] },
    { at: '2026-01-01T00:00:00.000Z', spreadId: 'ppf', question: '', cards: [{ id: 'major-00', reversed: false }] },
    null,
  ];
  const good = { at: '2026-01-01T00:00:00.000Z', spreadId: 'day', question: '<b>hi</b>', cards: [{ id: 'major-00', reversed: true }] };
  const list = loadHistory(memoryStorage({ [HISTORY_KEY]: JSON.stringify([...bad, good]) }));
  assert.equal(list.length, 1);
  assert.equal(list[0].question, '<b>hi</b>');
});

test('storage that throws (private mode, full) does not break saving or loading', () => {
  const broken = {
    getItem: () => { throw new Error('denied'); },
    setItem: () => { throw new Error('quota'); },
    removeItem: () => { throw new Error('denied'); },
  };
  assert.doesNotThrow(() => addToHistory(broken, drawReading('day'), '', new Date()));
  assert.deepEqual(loadHistory(broken), []);
  assert.doesNotThrow(() => clearHistory(broken));
});
