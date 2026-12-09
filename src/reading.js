import { CARDS } from './cards.js';
import { SPREADS } from './spreads.js';
import { randomInt, shuffle } from './random.js';

function positionsFor(spread, count) {
  if (!spread.free) return spread.positions;
  const n = count ?? spread.defaultCards;
  if (!Number.isInteger(n) || n < spread.minCards || n > spread.maxCards) {
    throw new RangeError(`Card count must be ${spread.minCards}-${spread.maxCards}, got ${n}`);
  }
  return Array(n).fill('');
}

/**
 * Shuffle the full deck and deal one card per position of the spread.
 * For the free spread, `count` chooses how many cards to deal.
 */
export function drawReading(spreadId, { reversals = true, count, getUint32 } = {}) {
  const spread = SPREADS.find((s) => s.id === spreadId);
  if (!spread) throw new Error(`Unknown spread: ${spreadId}`);
  const positions = positionsFor(spread, count);
  const deck = shuffle(CARDS, getUint32);
  const cards = positions.map((position, i) => ({
    card: deck[i],
    reversed: reversals && randomInt(2, getUint32) === 1,
    position,
  }));
  return { spread, cards };
}

const TOWARD_NO = { yes: 'maybe', maybe: 'no', no: 'no' };

/**
 * Yes / no / maybe for the Так / Ні spread. A reversed card leans toward no,
 * unless its reversed meaning is a relief (card.reversedYesNo).
 */
export function yesNoVerdict(card, reversed) {
  if (!reversed) return card.yesNo;
  return card.reversedYesNo ?? TOWARD_NO[card.yesNo];
}
