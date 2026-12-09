import { CARDS } from './cards.js';
import { SPREADS } from './spreads.js';
import { randomInt, shuffle } from './random.js';

/** Shuffle the full deck and deal one card per position of the spread. */
export function drawReading(spreadId, { reversals = true, getUint32 } = {}) {
  const spread = SPREADS.find((s) => s.id === spreadId);
  if (!spread) throw new Error(`Unknown spread: ${spreadId}`);
  const deck = shuffle(CARDS, getUint32);
  const cards = spread.positions.map((position, i) => ({
    card: deck[i],
    reversed: reversals && randomInt(2, getUint32) === 1,
    position,
  }));
  return { spread, cards };
}

const TOWARD_NO = { yes: 'maybe', maybe: 'no', no: 'no' };

/** Yes / no / maybe for the Так / Ні spread. A reversed card leans toward no. */
export function yesNoVerdict(card, reversed) {
  return reversed ? TOWARD_NO[card.yesNo] : card.yesNo;
}
