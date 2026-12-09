// Reading history kept on this device (localStorage). Storage is injected so it can
// be tested, and everything read back is validated: stored data is never trusted.
import { CARDS } from './cards.js';
import { SPREADS } from './spreads.js';

export const HISTORY_KEY = 'tarot.history';
export const HISTORY_LIMIT = 30;
const MAX_QUESTION = 200;

const CARD_BY_ID = new Map(CARDS.map((c) => [c.id, c]));
const SPREAD_BY_ID = new Map(SPREADS.map((s) => [s.id, s]));

function expectedCount(spread, n) {
  return spread.free ? n >= spread.minCards && n <= spread.maxCards : n === spread.positions.length;
}

function isValidEntry(e) {
  if (!e || typeof e !== 'object') return false;
  if (typeof e.at !== 'string' || Number.isNaN(Date.parse(e.at))) return false;
  const spread = SPREAD_BY_ID.get(e.spreadId);
  if (!spread) return false;
  if (typeof e.question !== 'string' || e.question.length > MAX_QUESTION) return false;
  if (!Array.isArray(e.cards) || !expectedCount(spread, e.cards.length)) return false;
  return e.cards.every((c) => c && CARD_BY_ID.has(c.id) && typeof c.reversed === 'boolean');
}

function read(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(HISTORY_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isValidEntry) : [];
  } catch {
    return [];
  }
}

/** Saved readings, newest first. */
export function loadHistory(storage) {
  return read(storage);
}

/** Save a reading as the newest entry; keeps at most HISTORY_LIMIT. Never throws. */
export function addToHistory(storage, reading, question, now = new Date()) {
  const entry = {
    at: now.toISOString(),
    spreadId: reading.spread.id,
    question: String(question ?? '').trim().slice(0, MAX_QUESTION),
    cards: reading.cards.map((c) => ({ id: c.card.id, reversed: c.reversed })),
  };
  try {
    const list = [entry, ...read(storage)].slice(0, HISTORY_LIMIT);
    storage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch { /* storage full or unavailable: the reading still shows, just isn't saved */ }
  return entry;
}

export function clearHistory(storage) {
  try { storage.removeItem(HISTORY_KEY); } catch { /* ignore */ }
}

/** Rebuild a reading ({ spread, cards }) from a validated history entry. */
export function restoreReading(entry) {
  const spread = SPREAD_BY_ID.get(entry.spreadId);
  return {
    spread,
    cards: entry.cards.map((c, i) => ({
      card: CARD_BY_ID.get(c.id),
      reversed: c.reversed,
      position: spread.free ? '' : spread.positions[i],
    })),
  };
}
